import {logReadingVolume} from './reading-history.js';
import {buttonClass,phaseTrack,sessionActions,escapeHtml as esc} from './ui.js';
import {renderReading} from './reading-format.js';
import {storyVoice} from './word-audio.js';
import {practiceEligible} from './catalog.js';
import {dictationLevels} from './dictation-content.js';

const rounds=[4,6,8];
const levelBadge=level=>'<span class="reading-level-badge">Nivel '+level+'</span>';
const button=(id,label,variant='secondary',extra='')=>'<button class="'+buttonClass(variant,'large')+'" type="button" id="'+id+'" '+extra+'>'+label+'</button>';
const allowedItems=(pack,settings)=>pack.items.filter(item=>practiceEligible(item,settings));
export const availableDictations=(entry,settings)=>entry.packs.filter(pack=>allowedItems(pack,settings).length>=rounds[0]);
export function startDictation(pack,run,length=8,settings) {
  const available=allowedItems(pack,settings);
  const size=rounds.filter(n=>n<=(rounds.includes(length)?length:8)&&n<=available.length).at(-1);
  if(!size)return null;
  const items=available.slice(0,size).map(item=>item.id);
  return {version:2,pack:pack.id,item:items[0],items,phase:'write',run};
}
export function dictationState(entry,saved) {
  if(![1,2].includes(saved?.version)||typeof saved.run!=='string'||!saved.run||!['write','review','done'].includes(saved.phase))return null;
  const pack=entry.packs.find(pack=>pack.id===saved.pack);
  if(!pack)return null;
  // V1 tandas had exactly four items; a content update must not extend them.
  const items=saved.version===1?pack.items.slice(0,4).map(item=>item.id):saved.items;
  if(!Array.isArray(items)||!rounds.includes(items.length)||new Set(items).size!==items.length||
    items.some(id=>!pack.items.some(item=>item.id===id))||!items.includes(saved.item)||
    (saved.phase==='done'&&items.at(-1)!==saved.item))return null;
  return {version:2,pack:saved.pack,item:saved.item,items:[...items],phase:saved.phase,run:saved.run};
}
export function advanceDictation(entry,saved) {
  const state=dictationState(entry,saved);
  if(!state||state.phase==='done')return state;
  if(state.phase==='write')return {...state,phase:'review'};
  const next=state.items[state.items.indexOf(state.item)+1];
  return next?{...state,phase:'write',item:next}:{...state,phase:'done'};
}
const stateFor=(profile,id)=>profile.dictationRuns?.[id]??(profile.dictationGame?.pack===id?profile.dictationGame:null);
const hasFuture=(profile,id)=>Number(stateFor(profile,id)?.version)>2;
const canShow=(entry,state,settings)=>{
  if(!state)return false;
  const pack=entry.packs.find(pack=>pack.id===state.pack);
  return state.items.every(id=>practiceEligible(pack.items.find(item=>item.id===id),settings));
};
export function dictationRoute(entry,profile,reopen=false) {
  const ids=new Set([profile.dictationLastPack,profile.dictationGame?.pack,...Object.keys(profile.dictationRuns??{})]);
  for(const key of ids){
    const state=dictationState(entry,stateFor(profile,key));
    if(canShow(entry,state,profile.settings)&&(reopen||state.phase!=='done'))return {view:'jugar',key};
  }
  return {view:'series'};
}
export const hasDictationToResume=(entry,profile)=>dictationRoute(entry,profile).view==='jugar';

export function canRestartDictation(entry,profile,id){
  return canShow(entry,dictationState(entry,stateFor(profile,id)),profile.settings);
}
export function resetDictation(entry,profile,id,run=crypto.randomUUID()){
  const state=dictationState(entry,stateFor(profile,id));
  if(!canShow(entry,state,profile.settings))return false;
  profile.dictationRuns={...profile.dictationRuns,[id]:{...state,run,item:state.items[0],phase:'write'}};
  profile.dictationLastPack=id;
  return true;
}

export function playDictation(root,shell,profile,save,log,entry,{view,key,openView,restart}) {
  const settings=profile.settings;
  let state=dictationState(entry,stateFor(profile,key));
  const options=profile.dictationOptions??{};
  let selectedLength=rounds.includes(options.length)?options.length:8;
  let mastered=options.masteredWords===true;
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=text=>'<h2 id="dictation-title" class="ui-focus-target" tabindex="-1">'+text+'</h2>';
  function show(content,playing=false,focus='dictation-title',flat=false) {
    shell('<section class="'+(flat?'selection-page':'panel')+' dictation-panel">'+(playing||flat?'':'<p class="eyebrow">📝 Dictado con lápiz</p>')+content+'</section>',playing?entry.id:null,true);
    find(focus)?.focus({preventScroll:true});
  }
  function keep(next) {
    state=next;
    profile.dictationRuns={...profile.dictationRuns,[next.pack]:next};
    profile.dictationLastPack=next.pack;
    if(next.phase==='done')log('dictado.completed',{pack:next.pack,run:next.run});
    else save();
  }
  function menu({focus,openLevel=1}={}) {
    const resume=pack=>dictationState(entry,stateFor(profile,pack.id));
    const option=pack=>{
      const saved=resume(pack);
      const n=allowedItems(pack,settings).length;
      const size=rounds.filter(value=>value<=selectedLength&&value<=n).at(-1);
      const paused=saved&&saved.phase!=='done';
      const supported=!hasFuture(profile,pack.id);
      const playable=supported&&(paused?canShow(entry,saved,settings):Boolean(size));
      const progress=paused?(saved.items.indexOf(saved.item)+1)+' de '+saved.items.length:
        ((size??0)+' '+dictationLevels[pack.level].unit);
      return '<li><strong>'+esc(pack.icon+' '+pack.title)+'</strong><small class="session-progress">'+(!supported?'Guardado en una versión más reciente':paused?(playable?'En curso · '+progress:'En pausa por los filtros de Familia'):
          size?progress+(saved?.phase==='done'?' · Ya revisado':''):'No disponible con estos filtros')+'</small>'+
      sessionActions([{id:'dictation-pack-'+pack.id,label:paused?'Continuar':'Empezar',name:(paused?'Continuar: ':'Empezar: ')+pack.title,variant:'primary',disabled:!playable},
        ...(paused&&playable?[{id:'dictation-reset-'+pack.id,label:'Empezar de nuevo',name:'Empezar de nuevo: '+pack.title}]:[])])+'</li>';
    };
    show(heading('Elige un dictado')+
      '<p>Prepara papel y lápiz. Puedes empezar por el nivel que quieras.</p>'+
      '<label for="dictation-length">Tamaño de las tandas nuevas</label><select id="dictation-length">'+
      rounds.map(n=>'<option value="'+n+'"'+(n===selectedLength?' selected':'')+'>'+n+' palabras o frases</option>').join('')+
      '</select><p class="muted">No cambia los dictados empezados. Con filtros, la tanda puede ser más corta.</p>'+
      '<div class="dictation-levels">'+dictationLevels.map(level=>
        '<details class="dictation-level"'+(openLevel===level.id?' open':'')+' id="dictation-level-'+level.id+'">'+
        '<summary>'+levelBadge(level.id)+' <strong>'+esc(level.title)+'</strong>'+
        (level.id===0&&mastered?' <span class="level-pill">✓ Ya lo domina</span>':'')+'</summary>'+
        '<p>'+esc(level.description)+'</p>'+
        (level.id===0?button('dictation-mastered',mastered?'Quitar marca de dominio':'Marcar nivel 0 como dominado','quiet',
         'aria-pressed="'+mastered+'"')+'<p class="muted">La marca no cuenta como dictado revisado ni bloquea la práctica.</p>':'')+
        '<ul class="dictation-packs">'+entry.packs.filter(pack=>pack.level===level.id).map(option).join('')+'</ul></details>').join('')+'</div>'+
      '<details><summary>Para quien acompaña</summary><p>Deja que compare primero. Si necesita ayuda, usa la pista y elegid solo un detalle para corregir. Puede volver a escribir esa palabra una vez, sin borrar el primer intento.</p></details>',false,focus,true);
    const writeOptions=update=>{profile.dictationOptions={...profile.dictationOptions,...update};save();};
    find('dictation-length').addEventListener('change',event=>{
      const size=Number(event.target.value);
      if(!rounds.includes(size))return;
      selectedLength=size;
      writeOptions({length:size});
      const opened=root.querySelector('.dictation-level[open]')?.id;
      menu({focus:'dictation-length',openLevel:opened?Number(opened.at(-1)):1});
    });
    bind('dictation-mastered',()=>{
      mastered=!mastered;
      writeOptions({masteredWords:mastered});
      menu(mastered?{focus:'dictation-title',openLevel:1}:{focus:'dictation-mastered',openLevel:0});
    });
    for(const pack of entry.packs){
      bind('dictation-reset-'+pack.id,()=>restart('jugar',pack.id));
      bind('dictation-pack-'+pack.id,()=>{
        const saved=resume(pack);
        if(saved&&saved.phase!=='done'){profile.dictationLastPack=pack.id;save();}
        else {
          const next=startDictation(pack,crypto.randomUUID(),selectedLength,settings);
          if(!next)return;
          keep(next);
        }
        openView('jugar',pack.id);
      });
    }
  }
  function advance() {
    keep(advanceDictation(entry,state));
    render();
  }
  function render() {
    const pack=entry.packs.find(pack=>pack.id===state?.pack);
    if(!pack||!canShow(entry,state,settings)){
      show(heading('Este dictado no está disponible')+
        '<p>Vuelve a elegir una tanda. Si hay un dictado en pausa por los filtros de Familia, su progreso se conserva.</p>');
      return;
    }
    const unit=dictationLevels[pack.level].unit;
    if(state.phase==='done'){
      show(heading('¡Dictado terminado!')+
        '<p>Has escrito y revisado '+state.items.length+' '+unit+'.</p>'+
        '<div class="row">'+button('dictation-new','Elegir otro dictado','primary')+'</div>');
      bind('dictation-new',()=>openView('series'));
      return;
    }
    const index=state.items.indexOf(state.item);
    const item=pack.items.find(item=>item.id===state.item);
    const review=state.phase==='review';
    const feedback='<p id="dictation-model" class="story" data-read-case="natural"></p>'+
      '<p>Compara lo que escribiste. Si cambiarías algo, elige un detalle y vuelve a escribir esa parte en el papel.</p>'+
      '<details class="dictation-tip"><summary>💡 Una pista para revisar</summary><p class="reader-hint">'+esc(item.cue)+'</p></details>';
    const writing='<p>Usa papel y lápiz. Puedes repetir el audio.</p>'+
      (storyVoice.supported?button('dictation-listen','🔊 Escuchar','tonal','data-no-tap'):'')+
      '<p id="dictation-audio-status" class="word-status" role="status">'+
      (storyVoice.supported?'':'No hay voz en este navegador. Pide a un adulto que te lo lea.')+'</p>'+
      '<details><summary>Para el adulto: leer en voz alta</summary><p>Lee el texto sin enseñar la pantalla. Repite si te lo piden.</p><p id="dictation-adult-model" class="story story--adult"></p></details>';
    show('<div class="reading-run-meta"><span class="dictation-run-title">'+esc(pack.title)+' · '+(index+1)+' de '+state.items.length+'</span>'+levelBadge(pack.level)+'</div>'+
      phaseTrack(['Dictado','Revisión'],review?1:0,'Pasos del dictado')+
      heading(review?'Compara con tu papel':'Escucha y escribe')+(review?feedback:writing)+
      '<div class="row dictation-actions">'+button('dictation-next',review?(index+1===state.items.length?'Terminar el dictado':'Siguiente'):'Ya lo he escrito','primary')+
      (review?button('dictation-retry','Volver al dictado'):'')+'</div>',true);
    renderReading(find(review?'dictation-model':'dictation-adult-model'),item.text,review?profile.reading:undefined);
    bind('dictation-next',()=>{
      if(review)logReadingVolume(log,'dictation',item.text);
      advance();
    });
    bind('dictation-retry',()=>{keep({...state,phase:'write'});render();});
    bind('dictation-listen',()=>{
      const control=find('dictation-listen'),status=find('dictation-audio-status');
      if(control.dataset.speaking){storyVoice.stop();return;}
      status.textContent='';
      control.dataset.speaking='true';
      control.textContent='■ Parar audio';
      storyVoice.speak(item.text,{
        finish:()=>{delete control.dataset.speaking;control.textContent='🔊 Escuchar otra vez';},
        error:()=>{status.textContent='No se ha podido reproducir. Pide a un adulto que te lo lea.';}
      });
    });
  }
  if(view==='jugar')render();
  else menu();
}
