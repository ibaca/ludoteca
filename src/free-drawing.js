import {sceneGuides} from './drawing-content.js';
import {createNaturalRenderer,penPressure,linePath,brushStyle,brushStyleOptions} from './drawing-brush.js';
import {buttonClass,escapeHtml as esc,confirmAction} from './ui.js';
import {enableWordAudio,stopReading,storyVoice} from './word-audio.js';
import {WORLD_LIMIT,worldPoint,cameraBox,moveCamera,zoomCamera,StrokeIndex,appendFreePoint,newScene,sceneStore,clamp} from './free-drawing-model.js';

const ns='http://www.w3.org/2000/svg';
const colors=[['Negro','#354C79'],['Rosa','#F6A8D0'],['Rojo','#E15B67'],['Amarillo','#F4CA55'],['Verde','#70B878'],['Azul','#66B6E9'],['Morado','#7760BB'],['Marrón','#A57955'],['Gris','#8694A4']];
const button=(id,label,variant='secondary')=>'<button type="button" class="'+buttonClass(variant,'compact')+'" id="'+id+'">'+label+'</button>';
const guideById=id=>sceneGuides.find(g=>g.id===id);
const markup=steps=>steps.map(s=>'<path d="'+s.d+'"/>').join('');
const knownTool=tool=>['pencil','color','shadow'].includes(tool);
function readScene(saved){
  const scene=newScene();
  if(!saved||!Array.isArray(saved.strokes))return scene;
  scene.strokes=saved.strokes.filter(s=>Number.isSafeInteger(s?.id)&&s.id>0&&knownTool(s?.tool)&&Array.isArray(s.points)&&s.points.length&&s.points.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=WORLD_LIMIT&&Math.abs(p[1])<=WORLD_LIMIT)&&/^#[0-9a-f]{6}$/i.test(s.color));
  if(Number.isFinite(saved.camera?.x)&&Number.isFinite(saved.camera?.y)&&Number.isFinite(saved.camera?.zoom))scene.camera={x:clamp(saved.camera.x,-WORLD_LIMIT,WORLD_LIMIT),y:clamp(saved.camera.y,-WORLD_LIMIT,WORLD_LIMIT),zoom:clamp(saved.camera.zoom,.25,4)};
  const g=saved.guide,template=guideById(g?.id);
  if(template&&[g.x,g.y,g.scale].every(Number.isFinite)&&g.scale>=.05&&g.scale<=20&&Number.isInteger(g.step)&&g.step>=0&&g.step<template.steps.length)scene.guide={...g,placing:Boolean(g.placing)};
  scene.penOnly=Boolean(saved.penOnly);
  scene.nextId=scene.strokes.reduce((id,s)=>Math.max(id,s.id+1),Number.isSafeInteger(saved.nextId)&&saved.nextId>0?saved.nextId:1);
  return scene;
}
export function playFreeDrawing(root,frame,profile,save){
  let disposed=false,scene=newScene(),index=new StrokeIndex(),natural=null,observer=null,raf=0,writeQueue=Promise.resolve(),loaded=false;
  const store=sceneStore(profile.id),doc=root.ownerDocument;
  let mode='draw',tool='pencil',color=colors[0][1],penSeen=false,active=null,entry=null,activePath=null,ghost=false;
  const blocked=new Set(),ink=[],paint=[];
  const persist=change=>{
    if(!loaded)return;
    const {strokes:_strokes,...metadata}=scene;
    const snapshot=structuredClone(metadata),delta=change?structuredClone(change):null;
    // Start the transaction now, rather than delaying it behind previous
    // camera writes; IndexedDB already preserves transaction ordering.
    const write=store.put(snapshot,delta);
    writeQueue=write.catch(()=>{if(!disposed)root.querySelector('#free-storage')?.replaceChildren('No se puede guardar este dibujo en este navegador.');});
  };
  const cleanups=[];
  const listen=(target,type,fn,opts)=>{target.addEventListener(type,fn,opts);cleanups.push(()=>target.removeEventListener(type,fn,opts));};
  const dispose=()=>{if(disposed)return;finish();disposed=true;if(raf)cancelAnimationFrame(raf);observer?.disconnect();natural?.dispose();cleanups.forEach(f=>f());stopReading();writeQueue.finally(()=>store.close());};
  frame('<div class="drawing-title free-title"><h2>Mi mundo de dibujos</h2><span id="free-storage" role="status">Abriendo tu papel…</span></div>'+
    '<div class="free-guide-bar"><p id="free-instruction" class="story"></p><div class="free-guide-actions">'+button('free-listen','🔊 Escuchar')+button('free-size-minus','− Tamaño')+button('free-size-plus','+ Tamaño')+button('free-start','Empezar guía','primary')+button('free-ghost-toggle','Ver dibujo suave')+button('free-prev','Anterior')+button('free-next','Siguiente paso','primary')+button('free-cancel','Quitar guía')+'</div></div>'+
    '<div class="drawing-paper free-paper"><svg class="drawing-pad" id="free-pad" role="img" aria-label="Papel infinito para dibujar" viewBox="-200 -200 400 400"><g class="drawing-ghost" id="free-ghost"></g><g class="drawing-sketch" id="free-sketch"></g><g class="drawing-guide" id="free-guide"></g><g class="drawing-paint"></g><g class="drawing-ink"></g></svg></div>'+
    '<div class="drawing-bottom free-bottom"><div class="free-toolbar">'+button('free-draw','✏️ Dibujar','tonal')+button('free-pan','✋ Mover papel')+button('free-zoom-out','−')+button('free-zoom-in','+')+button('free-home','⌂ Centrar')+button('free-undo','↶ Deshacer')+'<label class="drawing-help">Trazo <select id="free-brush-style" aria-label="Estilo de trazo">'+brushStyleOptions(profile)+'</select></label><label class="drawing-pencil"><input type="checkbox" id="free-pen"> Solo lápiz</label>'+button('free-clear','Borrar todo','quiet')+'</div>'+
    '<div class="free-tools"><div class="drawing-swatches">'+colors.map(([name,hex])=>'<button class="'+buttonClass('secondary','icon')+' drawing-swatch" type="button" data-free-color="'+hex+'" title="'+name+'" aria-label="'+name+'"><span class="drawing-color-dot" style="--swatch:'+hex+'"></span></button>').join('')+'</div><div class="drawing-tools">'+Object.entries({pencil:'✏️ Lápiz',color:'🖍️ Cera',shadow:'🌗 Sombra'}).map(([v,label])=>'<button type="button" class="'+buttonClass('secondary','compact')+'" data-free-tool="'+v+'">'+label+'</button>').join('')+'</div></div>'+
    '<div class="free-templates" aria-label="Guías para colocar"><strong>Arrastra una guía al papel:</strong>'+sceneGuides.map(g=>'<button type="button" data-free-guide="'+g.id+'" class="'+buttonClass('secondary','compact')+'">'+g.icon+' '+esc(g.title)+'</button>').join('')+'</div></div>',{workshop:true,onLeave:dispose});
  const $=id=>root.querySelector('#'+id),svg=$('free-pad'),paper=svg.parentElement,inkGroup=svg.querySelector('.drawing-ink'),paintGroup=svg.querySelector('.drawing-paint');
  const template=()=>guideById(scene.guide?.id);
  const brushRenderer=()=>{natural?.dispose();natural=createNaturalRenderer(svg,{lines:ink,paint,coloring:true,activeStroke:()=>entry,enabled:brushStyle(profile)==='natural'});};
  const bind=(id,fn)=>listen($(id),'click',()=>{if(loaded)fn();});
  const rect=()=>svg.getBoundingClientRect();
  const box=()=>cameraBox(scene.camera,Math.max(1,rect().width-4),Math.max(1,rect().height-4));
  function point(event){
    const matrix=svg.getScreenCTM();if(!matrix)return null;
    const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;
    const {x,y}=p.matrixTransform(matrix.inverse());return worldPoint([x,y,penPressure(event)]);
  }
  const inPaper=e=>{const r=rect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;};
  function path(stroke){const p=doc.createElementNS(ns,'path');p.setAttribute('d',linePath(stroke.points));
    if(stroke.tool!=='pencil'){p.setAttribute('stroke',stroke.color);p.setAttribute('stroke-width',stroke.tool==='shadow'?32:18);p.setAttribute('opacity',stroke.tool==='shadow'?.27:1);}
    (stroke.tool==='pencil'?inkGroup:paintGroup).append(p);return p;
  }
  function guidePreview(){
    const g=scene.guide,t=template(),ghostGroup=$('free-ghost'),sketchGroup=$('free-sketch'),guideGroup=$('free-guide');
    for(const group of [ghostGroup,sketchGroup,guideGroup]){group.replaceChildren();if(g)group.setAttribute('transform','translate('+g.x+' '+g.y+') scale('+g.scale+') translate(-210 -190)');}
    if(!g||!t)return;
    ghostGroup.innerHTML=ghost||g.placing?markup(t.steps):'';
    if(!g.placing){const step=t.steps[g.step];guideGroup.innerHTML=markup([step])+'<circle cx="'+step.x+'" cy="'+step.y+'" r="5"/>';
      if(g.step<(t.sketch?.until??0))sketchGroup.innerHTML=markup(t.sketch.paths.map(d=>({d})));
    }
  }
  function updateGuideUI(speak=false){
    const g=scene.guide,t=template(),placing=g?.placing;
    const instruction=!g?'Dibuja lo que quieras, o arrastra una guía al papel.':placing?'Coloca '+t.title.toLowerCase()+' donde quieras. Después pulsa Empezar guía.':t.steps[g.step].instruction;
    enableWordAudio($('free-instruction'),instruction,undefined,profile.reading,new Set(),{showGuide:false});
    $('free-listen').onclick=()=>storyVoice.speak(instruction);
    $('free-listen').hidden=!g||!storyVoice.supported;
    ['free-size-minus','free-size-plus','free-start'].forEach(id=>$(id).hidden=!placing);
    $('free-ghost-toggle').hidden=!g||placing;
    $('free-ghost-toggle').textContent=ghost?'Solo paso':'Ver dibujo suave';
    $('free-prev').hidden=!g||placing||g.step===0;
    $('free-next').hidden=!g||placing;
    $('free-next').textContent=g&&g.step===t.steps.length-1?'¡Terminado!':'Siguiente paso';
    $('free-next').setAttribute('aria-label',g&&!placing&&g.step!==t.steps.length-1?'Siguiente paso ('+(g.step+1)+' de '+t.steps.length+')':$('free-next').textContent);
    $('free-cancel').hidden=!g;
    if(g&&!placing)$('free-next').disabled=!scene.strokes.some(s=>s.guide===g.token&&s.step===g.step);
    guidePreview();if(speak&&g&&!placing)storyVoice.speak(instruction);
  }
  function updateTools(){
    $('free-draw').setAttribute('aria-pressed',String(mode==='draw'));$('free-pan').setAttribute('aria-pressed',String(mode==='pan'));
    $('free-draw').className=buttonClass(mode==='draw'?'tonal':'secondary','compact');$('free-pan').className=buttonClass(mode==='pan'?'tonal':'secondary','compact');
    svg.style.cursor=mode==='pan'?'grab':'crosshair';
    $('free-undo').disabled=!scene.strokes.length;
    $('free-pen').checked=scene.penOnly;
    root.querySelectorAll('[data-free-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.freeTool===tool)));
    root.querySelectorAll('[data-free-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.freeColor===color)));
  }
  function redraw(raster=true){
    if(disposed)return;const b=box();svg.setAttribute('viewBox',[b.x,b.y,b.width,b.height].join(' '));
    ink.length=paint.length=0;inkGroup.replaceChildren();paintGroup.replaceChildren();
    for(const stroke of index.visible(b)){(stroke.tool==='pencil'?ink:paint).push(stroke);path(stroke);}
    if(entry){(entry.tool==='pencil'?ink:paint).push(entry);activePath=path(entry);}
    guidePreview();
    if(raster){paper.classList.remove('free-moving');natural?.redraw(true);}
  }
  function queueView(){
    paper.classList.add('free-moving');
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;redraw(false);});
  }
  function settle(){if(raf){cancelAnimationFrame(raf);raf=0;}redraw(true);persist();}
  function makeGuide(id,p){
    if(!guideById(id))return;
    if(scene.guide&&!scene.guide.placing){$('free-storage').textContent='Termina o quita la guía actual primero.';return;}
    scene.guide={id,x:p[0],y:p[1],scale:clamp(Math.min(box().width,box().height)*.62/380,.05,20),placing:true,step:0,token:globalThis.crypto?.randomUUID?.()??String(Date.now())};
    mode='draw';updateGuideUI();updateTools();persist();
  }
  function finish(event){
    if(active===null||event&&event.pointerId!==active.id)return;
    const action=active;active=null;
    if(action.kind==='ink'&&entry){
      if(event?.type==='pointerup'){const p=point(event);if(p)appendFreePoint(entry.points,p);}
      activePath?.setAttribute('d',linePath(entry.points));natural?.commit(entry,entry.tool!=='pencil');
      scene.strokes.push(entry);index.add(entry);persist({add:entry});entry=null;activePath=null;updateTools();updateGuideUI();
    }else if(action.kind==='pan'){settle();}
    else if(action.kind==='place'){persist();updateGuideUI();}
    else if(action.kind==='template'){
      if(event?.type==='pointerup'&&inPaper(event)){const p=point(event);if(p)makeGuide(action.template,p);}
      else if(!action.moved&&event?.type==='pointerup')makeGuide(action.template,[scene.camera.x,scene.camera.y]);
      guidePreview();paper.classList.remove('free-moving');
    }
    try{if(action.target.hasPointerCapture(action.id))action.target.releasePointerCapture(action.id);}catch{}
  }
  function own(e,kind,extra={}){active={id:e.pointerId,kind,clientX:e.clientX,clientY:e.clientY,target:e.currentTarget,...extra};e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}}
  listen(svg,'pointerdown',e=>{
    if(!loaded||active||e.button!==0)return;
    if(mode==='pan'){own(e,'pan');return;}
    if(scene.guide?.placing){own(e,'place');const p=point(e);if(p){scene.guide.x=p[0];scene.guide.y=p[1];guidePreview();}return;}
    if(e.pointerType==='touch'&&(scene.penOnly||penSeen))return;
    const p=point(e);if(!p)return;if(e.pointerType==='pen')penSeen=true;
    own(e,'ink');entry={id:scene.nextId++,points:[p],tool,color:tool==='pencil'?colors[0][1]:color,guide:scene.guide?.token??null,step:scene.guide?.step??-1};
    (entry.tool==='pencil'?ink:paint).push(entry);activePath=path(entry);natural?.preview(entry,entry.tool!=='pencil');
  });
  listen(doc,'pointerdown',e=>{
    if(active&&e.pointerId!==active.id){if(blocked.size>32)blocked.clear();blocked.add(e.pointerId);e.preventDefault();e.stopImmediatePropagation();}
    else if(!active)blocked.delete(e.pointerId);
  },true);
  listen(doc,'pointermove',e=>{
    if(!active||active.id!==e.pointerId)return;
    if(active.kind==='ink'){for(const sample of e.getCoalescedEvents?.()?.length?e.getCoalescedEvents():[e]){const p=point(sample);if(p)appendFreePoint(entry.points,p);}activePath?.setAttribute('d',linePath(entry.points));natural?.preview(entry,entry.tool!=='pencil');}
    else if(active.kind==='pan'){scene.camera=moveCamera(scene.camera,e.clientX-active.clientX,e.clientY-active.clientY);queueView();}
    else if(active.kind==='place'){const p=point(e);if(p){scene.guide.x=p[0];scene.guide.y=p[1];guidePreview();}}
    else if(active.kind==='template'){if(Math.hypot(e.clientX-active.clientX,e.clientY-active.clientY)>3)active.moved=true;
      // Only a preview; it never becomes a mark or a stored guide until drop.
      if(inPaper(e)&&(!scene.guide||scene.guide.placing)){const p=point(e),t=guideById(active.template),scale=clamp(Math.min(box().width,box().height)*.62/380,.05,20);if(p){$('free-ghost').setAttribute('transform','translate('+p[0]+' '+p[1]+') scale('+scale+') translate(-210 -190)');$('free-ghost').innerHTML=markup(t.steps);}}
      else guidePreview();
    }
    active.clientX=e.clientX;active.clientY=e.clientY;
  },true);
  for(const type of ['pointerup','pointercancel'])listen(doc,type,e=>{if(blocked.has(e.pointerId)){e.preventDefault();e.stopImmediatePropagation();return;}finish(e);},true);
  listen(doc,'click',e=>{if(active||blocked.has(e.pointerId)){e.preventDefault();e.stopImmediatePropagation();}},true);
  for(const type of ['touchstart','touchmove'])listen(doc,type,e=>{if(active&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
  root.querySelectorAll('[data-free-guide]').forEach(b=>{
    // Pointer drag works on touch and Pencil, unlike HTML drag-and-drop on iPad.
    listen(b,'pointerdown',e=>{if(loaded&&!active&&e.button===0)own(e,'template',{template:b.dataset.freeGuide,moved:false});});
    listen(b,'click',e=>{if(e.detail===0&&loaded)makeGuide(b.dataset.freeGuide,[scene.camera.x,scene.camera.y]);});
  });
  bind('free-ghost-toggle',()=>{ghost=!ghost;updateGuideUI();});
  bind('free-start',()=>{if(!scene.guide?.placing)return;scene.guide.placing=false;persist();updateGuideUI(true);});
  bind('free-size-minus',()=>{if(scene.guide?.placing){scene.guide.scale=clamp(scene.guide.scale/1.25,.05,20);guidePreview();persist();}});
  bind('free-size-plus',()=>{if(scene.guide?.placing){scene.guide.scale=clamp(scene.guide.scale*1.25,.05,20);guidePreview();persist();}});
  bind('free-cancel',()=>{scene.guide=null;updateGuideUI();persist();stopReading();});
  bind('free-prev',()=>{if(scene.guide?.step>0){scene.guide.step--;updateGuideUI(true);persist();}});
  bind('free-next',()=>{if(!scene.guide||scene.guide.placing)return;if(!scene.strokes.some(s=>s.guide===scene.guide.token&&s.step===scene.guide.step))return;
    if(++scene.guide.step>=template().steps.length)scene.guide=null;updateGuideUI(true);persist();});
  bind('free-draw',()=>{mode='draw';updateTools();});bind('free-pan',()=>{mode='pan';updateTools();});
  bind('free-zoom-in',()=>{scene.camera=zoomCamera(scene.camera,1.3);settle();});
  bind('free-zoom-out',()=>{scene.camera=zoomCamera(scene.camera,1/1.3);settle();});
  bind('free-home',()=>{scene.camera={x:0,y:0,zoom:1};settle();});
  bind('free-undo',()=>{const s=scene.strokes.pop();if(s){index.remove(s);redraw();persist({remove:s.id});updateGuideUI();updateTools();}});
  bind('free-clear',()=>confirmAction(root,{id:'free-clear-confirm',title:'¿Borrar todo tu mundo?',note:'Se borran solo tus trazos de dibujo libre.',label:'Borrar dibujo',value:'clear'},()=>{scene=newScene();index=new StrokeIndex();redraw();persist({clear:true});updateGuideUI();updateTools();}));
  listen($('free-brush-style'),'change',e=>{profile.drawingBrushStyle=e.target.value;save();brushRenderer();});
  listen($('free-pen'),'change',e=>{scene.penOnly=e.target.checked;if(!scene.penOnly)penSeen=false;persist();});
  root.querySelectorAll('[data-free-tool]').forEach(b=>listen(b,'click',()=>{tool=b.dataset.freeTool;mode='draw';updateTools();}));
  root.querySelectorAll('[data-free-color]').forEach(b=>listen(b,'click',()=>{color=b.dataset.freeColor;if(tool==='pencil')tool='color';mode='draw';updateTools();}));
  observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(!active)redraw();}):null;
  observer?.observe(svg);
  store.get().then(saved=>{if(disposed)return;scene=readScene(saved);index=new StrokeIndex(scene.strokes);loaded=true;$('free-storage').textContent='Guardado en este dispositivo';redraw();brushRenderer();updateGuideUI();updateTools();}).catch(()=>{if(disposed)return;loaded=true;$('free-storage').textContent='No hay almacenamiento disponible';redraw();updateGuideUI();updateTools();});
  updateGuideUI();updateTools();
}
