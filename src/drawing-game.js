import {drawings} from './drawing-content.js';
import {createNaturalRenderer,penPressure,linePath,brushStyle,brushStyleOptions} from './drawing-brush.js';
import {buttonClass,escapeHtml as esc,confirmAction,phaseTrack} from './ui.js';
import {playFreeDrawing} from './free-drawing.js';
import {storyVoice,enableWordAudio,stopReading} from './word-audio.js';
const size={w:420,h:380},coordinateLimit=4096;
const pathsMarkup=steps=>steps.map(({d})=>'<path d="'+d+'"/>').join('');
const preview=steps=>'<svg class="drawing-preview" viewBox="0 0 420 380" aria-hidden="true"><g>'+pathsMarkup(steps)+'</g></svg>';
const btn=(id,label,variant='secondary',mod='large')=>'<button class="'+buttonClass(variant,mod)+'" type="button" id="'+id+'">'+esc(label)+'</button>';
export const guideModes=['none','step','ghost'];
export const paintTools={color:{width:18,opacity:1},shadow:{width:32,opacity:.27}};
const maxInk=100,maxPaint=200,maxPoints=600;
// Keep the lesson's proportions while making the entire available paper drawable.
// Fit existing marks as well, so turning a tablet cannot cut them off.
export function drawingViewBox(width,height,lines=[]){
  let left=0,top=0,right=size.w,bottom=size.h;
  for(const l of lines)for(const [x,y] of l.points){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
  const ratio=width>0&&height>0?width/height:size.w/size.h;
  let w=right-left,h=bottom-top;
  if(w/h<ratio){const extra=h*ratio-w;left-=extra/2;w+=extra;}
  else{const extra=w/ratio-h;top-=extra/2;h+=extra;}
  return [left,top,w,h];
}
export function drawingPoint(svg,event){
  const matrix=svg.getScreenCTM();if(!matrix)return null;
  const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
  const {x,y}=point.matrixTransform(matrix.inverse()),box=svg.viewBox.baseVal;
  const clamp=(n,min,max)=>Math.round(Math.max(-coordinateLimit,Math.min(coordinateLimit,Math.max(min,Math.min(max,n))))*10)/10;
  return [clamp(x,box.x,box.x+box.width),clamp(y,box.y,box.y+box.height),penPressure(event)];
}
export {linePath};
const appendPoint=(points,p)=>{const last=points.at(-1);if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<.7)return;if(points.length>=maxPoints)points.splice(1,points.length-2,...points.slice(1,-1).filter((_,i)=>i%2===0));points.push(p);};
const validPoints=points=>Array.isArray(points)?points.slice(0,maxPoints).filter(p=>Array.isArray(p)&&(p.length===2||p.length===3)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=coordinateLimit&&Math.abs(p[1])<=coordinateLimit).map(p=>p.length===3&&Number.isFinite(p[2])&&p[2]>=0&&p[2]<=1?p:p.slice(0,2)):[];
export function restoreDrawing(saved,count,palette=[]){
  const step=Math.min(count,Math.max(0,Number.isInteger(saved?.step)?saved.step:0));
  const lines=Array.isArray(saved?.lines)?saved.lines.slice(0,maxInk).filter(line=>Number.isInteger(line?.step)&&line.step>=0&&line.step<count).map(line=>({step:line.step,points:validPoints(line.points)})).filter(l=>l.points.length):[];
  const validColor=color=>palette.some(c=>c.hex===color);
  const paint=Array.isArray(saved?.paint)?saved.paint.slice(0,maxPaint).filter(line=>validColor(line?.color)&&Object.hasOwn(paintTools,line?.tool)).map(line=>({color:line.color,tool:line.tool,points:validPoints(line.points)})).filter(l=>l.points.length):[];
  return {step,lines,penOnly:saved?.penOnly===true,guide:guideModes.includes(saved?.guide)?saved.guide:'step',
    paint,color:validColor(saved?.color)?saved.color:palette[0]?.hex??'',tool:Object.hasOwn(paintTools,saved?.tool)?saved.tool:'color',finished:step===count&&saved?.finished===true};
}
const option=(value,label,selected)=>'<option value="'+value+'"'+(selected===value?' selected':'')+'>'+label+'</option>';
export function playDrawing(root,shell,profile,save,{view,key,openView,reopen}){
  const bind=(id,fn)=>root.querySelector('#'+id)?.addEventListener('click',fn);
  const frame=(html,{workshop=false,...options}={})=>shell('<section class="drawing-game'+(workshop?' drawing-workshop':'')+'">'+html+'</section>',null,true,{showRestart:false,...options});
  if(view==='libre')return playFreeDrawing(root,frame,profile,save);
  const lesson=drawings.find(d=>d.id===key);
  if(view!=='taller'||!lesson){
    frame('<h2>Aprendo a dibujar</h2><p>Elige tu dibujo. Primero dibujamos, después lo llenamos de color.</p><button class="'+buttonClass('primary','large','block')+' free-drawing-card" id="drawing-free" type="button">🎨 Dibujo libre · Crea tu mundo</button><div class="drawing-catalog">'+drawings.map(d=>{
      const state=restoreDrawing(profile.drawingLessons?.[d.id],d.steps.length,d.palette);
      return '<button class="'+buttonClass('card','large','block')+' drawing-card" type="button" id="drawing-'+d.id+'">'+preview(d.steps)+'<strong>'+esc(d.title)+'</strong><span>'+ (state.finished?'¡Terminado!':state.step===d.steps.length?'Colorear':state.step||state.lines.length?'Continuar':'Empezar')+'</span></button>';
    }).join('')+'</div>');
    bind('drawing-free',()=>openView('libre'));
    drawings.forEach(d=>bind('drawing-'+d.id,()=>openView('taller',d.id)));
    return;
  }
  const total=lesson.steps.length;
  const state=restoreDrawing(profile.drawingLessons?.[key],total,lesson.palette);
  let stopInk=()=>{},removeInputGuards=()=>{},stopResize=()=>{},stopNatural=()=>{},penSeen=false;
  const persist=()=>{profile.drawingLessons={...profile.drawingLessons,[key]:state};save();};
  function render(speak=false){
    stopInk();stopReading();
    const coloring=state.step===total;
    const finished=coloring&&state.finished;
    const current=lesson.steps[state.step];
    const instruction=coloring?(finished?'¡Qué bonito! Puedes seguir pintando o elegir otro dibujo.':'¡Ya está el dibujo! Elige un color y pinta con el lápiz.'):current.instruction;
    const sketch=!coloring&&state.guide!=='none'&&state.step<lesson.sketch.until;
    const ghost=state.guide==='ghost';
    const guideMarkup='<label class="drawing-help">Ayuda <select id="drawing-guide" aria-label="Modo de ayuda">'+option('none','Sin guía',state.guide)+option('step','Paso a paso',state.guide)+option('ghost','Dibujo suave + guía',state.guide)+'</select></label>';
    const palette=coloring?'<div class="drawing-color-controls" aria-label="Paleta de colores"><div class="drawing-swatches">'+lesson.palette.map(c=>'<button type="button" class="'+buttonClass('secondary','icon')+' drawing-swatch" data-color="'+c.hex+'" title="'+esc(c.name)+'" aria-label="'+esc(c.name)+'" aria-pressed="'+(state.color===c.hex)+'"><span class="drawing-color-dot" style="--swatch:'+c.hex+'" aria-hidden="true"></span></button>').join('')+'</div><div class="drawing-tools" aria-label="Estilo de pintura">'+Object.entries({color:'🖍️ Cera',shadow:'🌗 Sombra suave'}).map(([v,label])=>'<button type="button" class="'+buttonClass(state.tool===v?'tonal':'secondary','compact')+'" data-paint-tool="'+v+'" aria-pressed="'+(state.tool===v)+'">'+label+'</button>').join('')+'</div><p class="drawing-tip">'+esc(lesson.shadeHint)+'</p></div>':'';
    frame('<div class="drawing-title"><h2>'+esc(lesson.title)+'</h2><span class="level-pill">'+(coloring?(finished?'¡Terminado!':'2 · Colorear'):'Paso '+(state.step+1)+' de '+total)+'</span></div>'+
      phaseTrack(['1 · Dibujar','2 · Colorear'],coloring?1:0,'Fases del dibujo')+
      '<div class="drawing-instruction"><p class="story" id="drawing-instruction"></p>'+btn('drawing-listen','🔊 Escuchar paso','tonal','compact')+'</div>'+
      (sketch?'<p class="drawing-tip drawing-sketch-tip">'+esc(lesson.sketch.hint)+'</p>':'')+
      '<div class="drawing-paper"><svg id="drawing-pad" class="drawing-pad" viewBox="0 0 420 380" role="img" aria-label="Papel para dibujar con el Apple Pencil o el dedo">'+
      '<g class="drawing-ghost">'+(ghost?pathsMarkup(lesson.steps):'')+'</g>'+
      '<g class="drawing-sketch">'+(sketch?pathsMarkup(lesson.sketch.paths.map(d=>({d}))):'')+'</g>'+
      '<g class="drawing-guide">'+(!coloring&&state.guide!=='none'?'<path d="'+current.d+'"/><circle cx="'+current.x+'" cy="'+current.y+'" r="5"/>':'')+'</g><g class="drawing-paint"></g><g class="drawing-ink"></g></svg></div>'+
      '<p class="word-status" id="drawing-status" role="status"></p><div class="drawing-bottom">'+
      palette+
      '<div class="drawing-bar"><div class="row drawing-controls">'+btn('drawing-undo','↶ Deshacer','secondary','compact')+guideMarkup+'<label class="drawing-help">Trazo <select id="drawing-brush-style" aria-label="Estilo de trazo">'+brushStyleOptions(profile)+'</select></label>'+
      '<label class="drawing-pencil"><input id="drawing-pen" type="checkbox"'+(state.penOnly?' checked':'')+'> Solo lápiz</label>'+
      btn('drawing-reset','Reiniciar','quiet','compact')+'</div>'+
      '<div class="row drawing-actions">'+(state.step>0?btn('drawing-back',coloring?'Volver al dibujo':'Anterior','secondary','compact'):'')+
      (coloring?(finished?btn('drawing-other','Otro dibujo','primary'):btn('drawing-finish','¡He terminado!','primary')):btn('drawing-next',state.step===total-1?'Ahora, colorear':'Siguiente paso','primary'))+
      '</div></div></div>',
      {workshop:true,onLeave:()=>{stopInk();removeInputGuards();stopResize();stopNatural();stopReading();}});
    const article=root.querySelector('#drawing-instruction');
    enableWordAudio(article,instruction,undefined,profile.reading,new Set(),{showGuide:false});
    const say=()=>storyVoice.speak(instruction,{error:()=>root.querySelector('#drawing-status')?.replaceChildren('No se ha podido reproducir la voz. Puedes leer el paso aquí.')});
    bind('drawing-listen',say);
    if(!storyVoice.supported)root.querySelector('#drawing-listen').disabled=true;
    const svg=root.querySelector('#drawing-pad'),ink=svg.querySelector('.drawing-ink'),paint=svg.querySelector('.drawing-paint');
    const activeLines=coloring?state.paint:state.lines;
    let active=null,line=null,entry=null;
    const blockedPointers=new Set(),doc=svg.ownerDocument;let natural=null;
    const fitPaper=()=>{if(active!==null)return;const rect=svg.getBoundingClientRect();if(rect.width>0&&rect.height>0)svg.setAttribute('viewBox',drawingViewBox(rect.width-4,rect.height-4,[...state.lines,...state.paint]).join(' '));natural?.redraw();};
    fitPaper();
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(fitPaper):null;
    observer?.observe(svg);
    stopResize=()=>observer?.disconnect();
    const add=(l,isPaint=false)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',linePath(l.points));if(isPaint){const tool=paintTools[l.tool];p.setAttribute('stroke',l.color);p.setAttribute('stroke-width',tool.width);p.setAttribute('opacity',tool.opacity);} (isPaint?paint:ink).append(p);return p;};
    state.lines.forEach(l=>add(l));
    if(coloring)state.paint.forEach(l=>add(l,true));
    natural=createNaturalRenderer(svg,{lines:state.lines,paint:state.paint,coloring,activeStroke:()=>entry,enabled:brushStyle(profile)==='natural'});stopNatural=()=>natural.dispose();
    function status(){root.querySelector('#drawing-undo').disabled=!activeLines.length;const next=root.querySelector('#drawing-next');if(next)next.disabled=!state.lines.some(l=>l.step===state.step);}
    function end(event){if(active!==event.pointerId)return;if(event.type==='pointerup'){const p=drawingPoint(svg,event);if(p)appendPoint(entry.points,p);line.setAttribute('d',linePath(entry.points));}natural.commit(entry,coloring);active=null;line=null;entry=null;persist();status();}
    svg.addEventListener('pointerdown',event=>{
      if(event.button!==0||activeLines.length>=(coloring?maxPaint:maxInk))return;
      // The first pointer owns its stroke. A second contact never removes or replaces it.
      if(active!==null||event.pointerType==='touch'&&(state.penOnly||penSeen))return;
      if(event.pointerType==='pen')penSeen=true;
      const p=drawingPoint(svg,event);if(!p)return;
      event.preventDefault();active=event.pointerId;try{svg.setPointerCapture(active);}catch{/* Document listeners also handle uncaptured pointers. */}
      entry=coloring?{color:state.color,tool:state.tool,points:[p]}:{step:state.step,points:[p]};
      activeLines.push(entry);line=add(entry,coloring);natural.preview(entry,coloring);
    });
    const move=event=>{
      if(active!==event.pointerId)return;
      for(const sample of event.getCoalescedEvents?.()?.length?event.getCoalescedEvents():[event]){
        const p=drawingPoint(svg,sample);if(p)appendPoint(entry.points,p);
      }
      line.setAttribute('d',linePath(entry.points));natural.preview(entry,coloring);
    };
    // Capture at document level even if Safari drops SVG capture. Ignore other
    // fingers/pencils over the paper *and* controls until the owning pointer ends.
    const blockDown=event=>{
      if(active!==null&&event.pointerId!==active){
        if(blockedPointers.size>32)blockedPointers.clear();
        blockedPointers.add(event.pointerId);event.preventDefault();event.stopImmediatePropagation();
      }else if(active===null)blockedPointers.delete(event.pointerId);
    };
    const blockEnd=event=>{if(blockedPointers.has(event.pointerId)){event.preventDefault();event.stopImmediatePropagation();return;}end(event);};
    const blockClick=event=>{if(active!==null||blockedPointers.has(event.pointerId)){event.preventDefault();event.stopImmediatePropagation();}};
    const blockTouch=event=>{if(active!==null&&event.cancelable)event.preventDefault();};
    doc.addEventListener('pointerdown',blockDown,true);
    doc.addEventListener('pointermove',move,true);
    doc.addEventListener('pointerup',blockEnd,true);
    doc.addEventListener('pointercancel',blockEnd,true);
    doc.addEventListener('click',blockClick,true);
    doc.addEventListener('touchstart',blockTouch,{capture:true,passive:false});
    doc.addEventListener('touchmove',blockTouch,{capture:true,passive:false});
    removeInputGuards=()=>{
      for(const [type,fn] of [['pointerdown',blockDown],['pointermove',move],['pointerup',blockEnd],['pointercancel',blockEnd],['click',blockClick],['touchstart',blockTouch],['touchmove',blockTouch]])doc.removeEventListener(type,fn,true);
    };
    stopInk=()=>{if(active!==null){const pointer=active;natural.commit(entry,coloring);active=null;entry=null;line=null;if(svg.hasPointerCapture(pointer))svg.releasePointerCapture(pointer);persist();}};
    bind('drawing-undo',()=>{stopInk();activeLines.pop();persist();render();});
    root.querySelector('#drawing-brush-style').addEventListener('change',e=>{profile.drawingBrushStyle=e.target.value;save();render();});
    root.querySelector('#drawing-guide').addEventListener('change',e=>{state.guide=e.target.value;persist();render();});
    root.querySelector('#drawing-pen').addEventListener('change',e=>{state.penOnly=e.target.checked;if(!state.penOnly)penSeen=false;persist();});
    root.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{stopInk();state.color=button.dataset.color;persist();root.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===state.color)));}));
    root.querySelectorAll('[data-paint-tool]').forEach(button=>button.addEventListener('click',()=>{stopInk();state.tool=button.dataset.paintTool;persist();root.querySelectorAll('[data-paint-tool]').forEach(b=>{const selected=b.dataset.paintTool===state.tool;b.setAttribute('aria-pressed',String(selected));b.className=buttonClass(selected?'tonal':'secondary','compact');});}));
    bind('drawing-next',()=>{state.step++;state.finished=false;persist();render(true);});
    bind('drawing-back',()=>{state.step--;state.finished=false;persist();render(true);});
    bind('drawing-finish',()=>{state.finished=true;persist();render(true);});
    bind('drawing-other',()=>openView('catalogo'));
    bind('drawing-reset',()=>confirmAction(root,{id:'drawing-reset-confirm',title:'¿Empezamos de nuevo?',note:'Se borrarán los trazos y colores de este dibujo, no los demás.',label:'Empezar de nuevo',value:'reset'},()=>{stopInk();state.lines=[];state.paint=[];state.step=0;state.finished=false;persist();render(true);}));
    status();if(speak)say();
  }
  render(!reopen);
}
