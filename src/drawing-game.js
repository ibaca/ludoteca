import {drawings} from './drawing-content.js';
import {buttonClass,escapeHtml as esc,confirmAction} from './ui.js';
import {storyVoice,enableWordAudio,stopReading} from './word-audio.js';
const size={w:420,h:380};
const pathsMarkup=steps=>steps.map(({d})=>'<path d="'+d+'"/>').join('');
const preview=steps=>'<svg class="drawing-preview" viewBox="0 0 420 380" aria-hidden="true"><g>'+pathsMarkup(steps)+'</g></svg>';
const btn=(id,label,variant='secondary',mod='large')=>'<button class="'+buttonClass(variant,mod)+'" type="button" id="'+id+'">'+esc(label)+'</button>';
export function drawingPoint(svg,event){
  const matrix=svg.getScreenCTM();if(!matrix)return null;
  const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
  const {x,y}=point.matrixTransform(matrix.inverse());
  const clamp=(n,max)=>Math.round(Math.max(0,Math.min(max,n))*10)/10;
  return [clamp(x,size.w),clamp(y,size.h)];
}
export const linePath=points=>'M'+points.map(p=>p.join(' ')).join(' L')+' l.01 0';
export function restoreDrawing(saved,count){
  const step=Math.min(count,Math.max(0,Number.isInteger(saved?.step)?saved.step:0));
  const lines=Array.isArray(saved?.lines)?saved.lines.slice(0,100).filter(line=>Number.isInteger(line?.step)&&line.step>=0&&line.step<count&&Array.isArray(line.points)).map(line=>({step:line.step,points:line.points.slice(0,600).filter(p=>Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<=size.w&&p[1]>=0&&p[1]<=size.h)})).filter(l=>l.points.length):[];
  return {step,lines,penOnly:saved?.penOnly===true};
}
export function playDrawing(root,shell,profile,save,{view,key,openView,reopen}){
  const bind=(id,fn)=>root.querySelector('#'+id)?.addEventListener('click',fn);
  const frame=(html,options={})=>shell('<section class="drawing-game">'+html+'</section>',null,true,{showRestart:false,...options});
  const lesson=drawings.find(d=>d.id===key);
  if(view!=='taller'||!lesson){
    frame('<h2>Aprendo a dibujar</h2><p>Elige tu dibujo. Vamos paso a paso, sin prisas.</p><div class="drawing-catalog">'+drawings.map(d=>{
      const state=restoreDrawing(profile.drawingLessons?.[d.id],d.steps.length);
      return '<button class="'+buttonClass('card','large','block')+' drawing-card" type="button" id="drawing-'+d.id+'">'+preview(d.steps)+'<strong>'+esc(d.title)+'</strong><span>'+ (state.step===d.steps.length?'¡Terminado!':state.step||state.lines.length?'Continuar':'Empezar')+'</span></button>';
    }).join('')+'</div>');
    drawings.forEach(d=>bind('drawing-'+d.id,()=>openView('taller',d.id)));
    return;
  }
  const total=lesson.steps.length;
  const state=restoreDrawing(profile.drawingLessons?.[key],total);
  let stopInk=()=>{},penSeen=false,guide=true;
  const persist=()=>{profile.drawingLessons={...profile.drawingLessons,[key]:state};save();};
  function render(speak=false){
    stopInk();stopReading();
    const done=state.step===total;
    const current=lesson.steps[state.step];
    const visible=lesson.steps.slice(0,state.step+1);
    const instruction=done?'¡Lo has hecho! Mira tu dibujo. Si quieres, puedes añadir más detalles.':current.instruction;
    frame('<div class="drawing-title"><h2>'+esc(lesson.title)+'</h2><span class="level-pill">'+(done?'¡Terminado!':'Paso '+(state.step+1)+' de '+total)+'</span></div>'+
      '<div class="drawing-instruction"><p class="story" id="drawing-instruction"></p>'+btn('drawing-listen','🔊 Escuchar paso','tonal','compact')+'</div>'+
      '<div class="drawing-workspace"><aside class="drawing-model"><p>Así va quedando</p>'+preview(visible)+'</aside>'+
      '<svg id="drawing-pad" class="drawing-pad" viewBox="0 0 420 380" role="img" aria-label="Papel para dibujar con el Apple Pencil o el dedo">'+
      '<g class="drawing-guide">'+(!done&&guide?'<path d="'+current.d+'"/><circle cx="'+current.x+'" cy="'+current.y+'" r="5"/>':'')+'</g><g class="drawing-ink"></g></svg></div>'+
      '<div class="row drawing-controls">'+btn('drawing-undo','↶ Deshacer','secondary','compact')+btn('drawing-guide',guide?'Ocultar guía':'Ver guía','quiet','compact')+
      '<label class="drawing-pencil"><input id="drawing-pen" type="checkbox"'+(state.penOnly?' checked':'')+'> Solo lápiz</label></div>'+
      '<p class="word-status" id="drawing-status" role="status"></p><div class="row drawing-actions">'+
      (state.step>0?btn('drawing-back','Anterior'):'')+
      (done?btn('drawing-other','Otro dibujo','primary'):btn('drawing-next',state.step===total-1?'Terminar':'Siguiente paso','primary'))+
      '</div><div class="row">'+btn('drawing-reset','Empezar de nuevo','quiet','compact')+'</div>',
      {onLeave:()=>{stopInk();stopReading();}});
    const article=root.querySelector('#drawing-instruction');
    enableWordAudio(article,instruction,undefined,profile.reading,new Set(),{showGuide:false});
    const say=()=>storyVoice.speak(instruction,{error:()=>root.querySelector('#drawing-status')?.replaceChildren('No se ha podido reproducir la voz. Puedes leer el paso aquí.')});
    bind('drawing-listen',say);
    if(!storyVoice.supported)root.querySelector('#drawing-listen').disabled=true;
    const svg=root.querySelector('#drawing-pad'),ink=svg.querySelector('.drawing-ink');
    let active=null,line=null,entry=null;
    const add=points=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',linePath(points));ink.append(p);return p;};
    state.lines.forEach(l=>add(l.points));
    function status(){root.querySelector('#drawing-undo').disabled=!state.lines.length;const next=root.querySelector('#drawing-next');if(next)next.disabled=!state.lines.some(l=>l.step===state.step);}
    function end(event){if(active!==event.pointerId)return;if(event.type==='pointerup'){const p=drawingPoint(svg,event);if(p&&entry.points.length<600)entry.points.push(p);line.setAttribute('d',linePath(entry.points));}active=null;line=null;entry=null;persist();status();}
    svg.addEventListener('pointerdown',event=>{
      if(event.button!==0||state.lines.length>=100)return;
      if(event.pointerType==='pen'){penSeen=true;if(active!==null&&entry){state.lines.pop();line.remove();active=null;line=null;entry=null;}}
      if(active!==null||event.pointerType==='touch'&&(state.penOnly||penSeen))return;
      const p=drawingPoint(svg,event);if(!p)return;
      event.preventDefault();active=event.pointerId;svg.setPointerCapture(active);
      entry={step:Math.min(state.step,total-1),points:[p]};state.lines.push(entry);line=add(entry.points);
    });
    svg.addEventListener('pointermove',event=>{
      if(active!==event.pointerId)return;
      for(const sample of event.getCoalescedEvents?.()?.length?event.getCoalescedEvents():[event]){
        if(entry.points.length>=600)break;const p=drawingPoint(svg,sample);if(p)entry.points.push(p);
      }
      line.setAttribute('d',linePath(entry.points));
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>svg.addEventListener(type,end));
    stopInk=()=>{if(active!==null){const pointer=active;active=null;entry=null;line=null;if(svg.hasPointerCapture(pointer))svg.releasePointerCapture(pointer);persist();}};
    bind('drawing-undo',()=>{stopInk();state.lines.pop();persist();render();});
    bind('drawing-guide',()=>{guide=!guide;render();});
    root.querySelector('#drawing-guide').hidden=done;
    root.querySelector('#drawing-pen').addEventListener('change',e=>{state.penOnly=e.target.checked;if(!state.penOnly)penSeen=false;persist();});
    bind('drawing-next',()=>{state.step++;guide=true;persist();render(true);});
    bind('drawing-back',()=>{state.step--;guide=true;persist();render(true);});
    bind('drawing-other',()=>openView('catalogo'));
    bind('drawing-reset',()=>confirmAction(root,{id:'drawing-reset-confirm',title:'¿Empezamos de nuevo?',note:'Se borrarán los trazos de este dibujo, no los demás.',label:'Empezar de nuevo',value:'reset'},()=>{stopInk();state.lines=[];state.step=0;guide=true;persist();render(true);}));
    status();if(speak)say();
  }
  render(!reopen);
}
