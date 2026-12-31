// The world is stored as vector strokes. No world-sized bitmap is ever allocated.
export const WORLD_LIMIT=1_000_000;
export const TILE=512;
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const worldPoint=(p)=>[Math.round(clamp(p[0],-WORLD_LIMIT,WORLD_LIMIT)*10)/10,Math.round(clamp(p[1],-WORLD_LIMIT,WORLD_LIMIT)*10)/10,clamp(p[2]??.5,0,1)];
export function cameraBox(camera,width,height){
  const w=Math.max(1,width)/camera.zoom,h=Math.max(1,height)/camera.zoom;
  return {x:camera.x-w/2,y:camera.y-h/2,width:w,height:h};
}
export function moveCamera(camera,dx,dy){return {...camera,x:clamp(camera.x-dx/camera.zoom,-WORLD_LIMIT,WORLD_LIMIT),y:clamp(camera.y-dy/camera.zoom,-WORLD_LIMIT,WORLD_LIMIT)};}
export function zoomCamera(camera,factor){return {...camera,zoom:clamp(camera.zoom*factor,.25,4)};}
export function bounds(points,padding=40){
  let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
  for(const p of points){x=Math.min(x,p[0]);y=Math.min(y,p[1]);right=Math.max(right,p[0]);bottom=Math.max(bottom,p[1]);}
  return {x:x-padding,y:y-padding,width:right-x+2*padding,height:bottom-y+2*padding};
}
const intersects=(a,b)=>a.x<=b.x+b.width&&a.x+a.width>=b.x&&a.y<=b.y+b.height&&a.y+a.height>=b.y;
function* cells(box){
  for(let x=Math.floor(box.x/TILE);x<=Math.floor((box.x+box.width)/TILE);x++)
    for(let y=Math.floor(box.y/TILE);y<=Math.floor((box.y+box.height)/TILE);y++)yield x+':'+y;
}
export class StrokeIndex{
  constructor(strokes=[]){this.tiles=new Map();this.entries=new Map();this.large=new Set();strokes.forEach(s=>this.add(s));}
  add(stroke){
    const box=bounds(stroke.points);this.entries.set(stroke,{box,order:this.entries.size});
    // A very long stroke may span many cells; keep it in a separate shortlist.
    if((box.width/TILE+2)*(box.height/TILE+2)>256){this.large.add(stroke);return;}
    for(const key of cells(box)){if(!this.tiles.has(key))this.tiles.set(key,new Set());this.tiles.get(key).add(stroke);}
  }
  remove(stroke){const item=this.entries.get(stroke);if(!item)return;
    if(!this.large.delete(stroke))for(const key of cells(item.box)){const tile=this.tiles.get(key);tile?.delete(stroke);if(!tile?.size)this.tiles.delete(key);}
    this.entries.delete(stroke);
  }
  visible(box){const found=new Set(this.large);for(const key of cells(box))for(const stroke of this.tiles.get(key)??[])found.add(stroke);
    return [...found].filter(s=>intersects(this.entries.get(s).box,box)).sort((a,b)=>this.entries.get(a).order-this.entries.get(b).order);
  }
}
export function appendFreePoint(points,p){
  const last=points.at(-1);if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<.3)return;
  // Bound individual strokes while preserving their full extent and endpoints.
  if(points.length>=1200)points.splice(1,points.length-2,...points.slice(1,-1).filter((_,i)=>i%2===0));
  points.push(p);
}
export function newScene(){return {strokes:[],camera:{x:0,y:0,zoom:1},guide:null,penOnly:false,nextId:1};}
// Keep only the tiny latest scene metadata and not-yet-committed changes
// in a synchronous journal. The actual drawing remains in IndexedDB.
export const journalAppend=(journal,metadata,change,id)=>({
  metadata,pending:[...(journal?.pending??[]),...(change?[{id,change}]:[])]
});
export const journalAcknowledge=(journal,ids)=>({
  metadata:journal.metadata,pending:journal.pending.filter(record=>!ids.includes(record.id))
});
export function sceneStore(profileId){
  let connection;
  const journalKey='ludoteca-free-journal:'+profileId,cameraKey='ludoteca-free-camera:'+profileId;
  const readJournal=()=>{try{const value=JSON.parse(localStorage.getItem(journalKey));return value&&Array.isArray(value.pending)&&value.metadata?value:null;}catch{return null;}};
  const saveJournal=journal=>{try{localStorage.setItem(journalKey,JSON.stringify(journal));}catch{/* IndexedDB remains the fallback. */}};
  const readLegacyCamera=()=>{try{return JSON.parse(localStorage.getItem(cameraKey));}catch{return null;}};
  const acknowledge=ids=>{const current=readJournal();if(current&&ids.length)saveJournal(journalAcknowledge(current,ids));};
  const db=new Promise((resolve,reject)=>{
    if(!globalThis.indexedDB){reject(new Error('IndexedDB unavailable'));return;}
    const req=indexedDB.open('ludoteca-dibujo-libre',1);
    req.onupgradeneeded=()=>{
      req.result.createObjectStore('scenes');
      req.result.createObjectStore('strokes',{keyPath:['profile','id']}).createIndex('profile','profile');
    };
    req.onsuccess=()=>{connection=req.result;resolve(connection);};req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Storage blocked'));
  });
  function transaction(mode,action){
    const run=connection=>new Promise((resolve,reject)=>{
      const tx=connection.transaction(['scenes','strokes'],mode);
      const result=action(tx.objectStore('scenes'),tx.objectStore('strokes'));
      tx.oncomplete=()=>resolve(result());tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });
    return connection?run(connection):db.then(run);
  }
  function apply(strokes,change){
    if(change?.clear)strokes.delete(IDBKeyRange.bound([profileId,0],[profileId,Number.MAX_SAFE_INTEGER]));
    if(change?.add)strokes.put({...change.add,profile:profileId});
    if(change?.remove!=null)strokes.delete([profileId,change.remove]);
  }
  return {
    async get(){
      const journal=readJournal(),ids=journal?.pending.map(r=>r.id)??[];
      const scene=await transaction('readwrite',(scenes,strokes)=>{
        // Interrupted writes are replayed in order. Each op is idempotent:
        // same stroke key, delete same key, or clear a single profile range.
        if(journal){for(const record of journal.pending)apply(strokes,record.change);scenes.put(journal.metadata,profileId);}
        const metadata=scenes.get(profileId),marks=strokes.index('profile').getAll(profileId);
        return ()=>({...metadata.result,camera:journal?.metadata.camera??readLegacyCamera()??metadata.result?.camera,strokes:marks.result.map(({profile:_profile,...stroke})=>stroke)});
      });
      acknowledge(ids);return scene;
    },
    put(metadata,change){
      const id=globalThis.crypto?.randomUUID?.()??String(Date.now())+':'+Math.random();
      // Journal first, then directly enqueue the IDB transaction. Later
      // metadata commits supersede earlier ones; acknowledge only this op.
      const journal=journalAppend(readJournal(),metadata,change,id);
      saveJournal(journal);
      // Replay the short pending prefix as well: if an earlier transaction
      // failed, a later success cannot silently skip or reorder it.
      return transaction('readwrite',(scenes,strokes)=>{
        scenes.put(metadata,profileId);for(const record of journal.pending)apply(strokes,record.change);return ()=>undefined;
      }).then(()=>acknowledge(journal.pending.map(record=>record.id)));
    },
    close:()=>db.then(d=>d.close()).catch(()=>{})
  };
}
