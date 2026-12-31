// MIT p5.brush 3.3.2 standalone, loaded only when entering the drawing workshop.
// One reusable WebGL surface; committed paint and ink are separate layers,
// so an active stroke never re-renders the whole drawing on each pointer move.
const importBrush=()=>import('../vendor/p5-brush-3.3.2.esm.js');
let enginePromise, gpu, sizedWidth=0,sizedHeight=0,disabled=false,tested=false,owner;
export const naturalTools=Object.freeze({
  pencil:{brush:'2B',color:'#354c79',weight:4},
  color:{brush:'crayon',weight:7},
  shadow:{brush:'pastel',weight:4}
});
export const linePath=points=>'M'+points.map(p=>p.slice(0,2).join(' ')).join(' L')+' l.01 0';
export function penPressure(event){
  return event.pointerType==='pen'&&Number.isFinite(event.pressure)?Math.round(Math.max(0,Math.min(1,event.pressure))*100)/100:.5;
}
export function naturalPressure(p){return .35+1.15*(Number.isFinite(p)?Math.min(1,Math.max(0,p)):.5);}
export function brushPoints(points,box,w,h){
  const scale=Math.min(w/box.width,h/box.height),offsetX=(w-box.width*scale)/2,offsetY=(h-box.height*scale)/2;
  const samples=points.map(([x,y,p])=>[(x-box.x)*scale+offsetX,(y-box.y)*scale+offsetY,naturalPressure(p)]);
  if(samples.length===1){const [x,y,p]=samples[0];samples.push([x+.8,y,p]);}
  return {samples,scale};
}
function seedFor(stroke){
  const [x,y]=stroke.points[0];
  return Math.round((x+420)*109+(y+380)*17);
}
async function engine(){
  if(disabled)return null;
  try{
    if(!gpu){
      gpu=document.createElement('canvas');
      gpu.className='drawing-natural-live';gpu.setAttribute('aria-hidden','true');
      gpu.addEventListener('webglcontextlost',event=>{event.preventDefault();disabled=true;owner?.fail();});
    }
    enginePromise??=importBrush();
    return await enginePromise;
  }catch{disabled=true;return null;}
}
function outputCanvas(doc,cls){
  const canvas=doc.createElement('canvas');canvas.className=cls;canvas.setAttribute('aria-hidden','true');return canvas;
}
export function createNaturalRenderer(svg,{lines,paint,coloring,activeStroke=()=>null}){
  const paper=svg.parentElement,doc=svg.ownerDocument,paintCanvas=outputCanvas(doc,'drawing-natural-paint'),inkCanvas=outputCanvas(doc,'drawing-natural-ink');
  paper.append(paintCanvas,inkCanvas);
  const paintCtx=paintCanvas.getContext('2d'),inkCtx=inkCanvas.getContext('2d');
  let brush,disposed=false,ready=false,raf=0,pending=null,lastFrame=0,w=0,h=0,box;
  const clearFrame=()=>{if(raf)cancelAnimationFrame(raf);raf=0;pending=null;};
  const fail=error=>{if(error)console.warn('[Ludoteca pinceles]',String(error.message||error));ready=false;disabled=true;clearFrame();paper.dataset.renderer='svg';if(owner===api){gpu?.remove();owner=null;}};
  const api={fail,redraw,preview,commit,dispose};
  paper.dataset.renderer='svg';
  function measure(){
    const rect=svg.getBoundingClientRect();
    const cw=Math.max(1,rect.width-4),ch=Math.max(1,rect.height-4);
    // Keep GPU and blits bounded on tablets, irrespective of Retina DPR.
    const density=Math.min(1.25,Math.max(1,globalThis.devicePixelRatio||1),1200/cw,900/ch);
    const nw=Math.max(1,Math.round(cw*density)),nh=Math.max(1,Math.round(ch*density));
    if(nw===w&&nh===h&&box?.x===svg.viewBox.baseVal.x&&box?.y===svg.viewBox.baseVal.y&&box?.width===svg.viewBox.baseVal.width&&box?.height===svg.viewBox.baseVal.height)return false;
    w=nw;h=nh;
    const {x,y,width,height}=svg.viewBox.baseVal;box={x,y,width,height};
    if(sizedWidth!==w||sizedHeight!==h){gpu.width=w;gpu.height=h;brush.load(gpu);sizedWidth=w;sizedHeight=h;}
    paintCanvas.width=inkCanvas.width=w;paintCanvas.height=inkCanvas.height=h;
    return true;
  }
  function draw(stroke,isPaint){
    if(!stroke?.points?.length)return;
    const tool=naturalTools[isPaint?stroke.tool:'pencil']||naturalTools.pencil;
    const {samples,scale}=brushPoints(stroke.points,box,w,h);
    brush.seed(seedFor(stroke));brush.noiseSeed(seedFor(stroke));
    brush.set(tool.brush,isPaint?stroke.color:tool.color,Math.max(.35,tool.weight*scale));
    brush.spline(samples,.16);
  }
  function begin(){
    brush.clear();brush.push();brush.translate(-w/2,-h/2);brush.noField();brush.noFill();brush.noHatch();
  }
  function finish(){brush.pop();brush.render();}
  function pass(strokes,isPaint,context,reset=false){
    begin();
    try{for(const stroke of strokes)draw(stroke,isPaint);}finally{finish();}
    if(context){if(reset)context.clearRect(0,0,w,h);context.drawImage(gpu,0,0);}
    brush.clear();
  }
  function redraw(force=false){
    if(!ready||disposed||owner!==api)return;
    try{
      const changed=measure();if(!force&&!changed)return;
      clearFrame();const active=activeStroke();pass(coloring?paint.filter(l=>l!==active):[],true,paintCtx,true);pass(lines.filter(l=>l!==active),false,inkCtx,true);if(active)preview(active,active.tool?active.tool!=='pencil':coloring);
    }catch(error){fail(error);}
  }
  function live(){
    raf=0;if(!ready||disposed||!pending||owner!==api)return;
    // Render just the live stroke, coalescing samples; remaining strokes stay on 2D layers.
    try{lastFrame=performance.now();begin();try{draw(pending.stroke,pending.isPaint);}finally{finish();}}catch(error){fail(error);}
  }
  function preview(stroke,isPaint){
    if(!ready||disposed||owner!==api)return;
    pending={stroke,isPaint};
    if(!raf)raf=requestAnimationFrame(()=>{
      if(performance.now()-lastFrame<27){raf=requestAnimationFrame(live);}else live();
    });
  }
  function commit(stroke,isPaint){
    if(!ready||disposed||owner!==api)return;
    clearFrame();
    try{pass([stroke],isPaint,isPaint?paintCtx:inkCtx);}catch(error){fail(error);}
  }
  function dispose(){
    disposed=true;clearFrame();
    if(owner===api){gpu?.remove();owner=null;}
  }
  if(paintCtx&&inkCtx)engine().then(loaded=>{
    if(!loaded||disposed||disabled||!svg.isConnected)return;
    brush=loaded;owner=api;
    try{
      paper.append(gpu);paper.dataset.coloring=String(coloring);
      ready=true;measure();
      // Verify a real rendered mark, rather than only the presence of WebGL2.
      if(!tested){
        const probe=[box.x+box.width*.3,box.y+box.height*.4,.65];
        pass([{points:[probe,[probe[0]+box.width*.2,probe[1],.65]]}],false,inkCtx,true);
        const pixels=inkCtx.getImageData(0,0,w,h).data;
        let visible=false;for(let i=3;i<pixels.length;i+=4){if(pixels[i]>15){visible=true;break;}}
        if(!visible)throw new Error('Empty brush output');
        tested=true;
      }
      redraw(true);
      if(ready)paper.dataset.renderer='p5';
    }catch(error){fail(error);}
  });
  return api;
}
