import {buttonClass,phaseTrack} from './ui.js';
import {readingLevelBadge,readingRunMeta} from './reading-level.js';
import {renderReading} from './reading-format.js';
import {storyVoice} from './word-audio.js';
import {practiceEligible} from './catalog.js';

const key='dictationGame';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const button=(id,label,variant='secondary',extra='')=>'<button class="'+buttonClass(variant,'large')+'" type="button" id="'+id+'" '+extra+'>'+label+'</button>';
export const availableDictations=(entry,settings)=>entry.packs.filter(pack=>pack.items.every(item=>practiceEligible(item,settings)));
export const startDictation=(pack,run)=>({version:1,pack:pack.id,item:pack.items[0].id,phase:'write',run});
export function dictationState(entry,saved) {
  if(saved?.version!==1||typeof saved.run!=='string'||!saved.run||!['write','review','done'].includes(saved.phase))return null;
  const pack=entry.packs.find(pack=>pack.id===saved.pack);
  if(!pack||!pack.items.some(item=>item.id===saved.item))return null;
  return {version:1,pack:saved.pack,item:saved.item,phase:saved.phase,run:saved.run};
}
export function advanceDictation(entry,saved) {
  const state=dictationState(entry,saved);
  if(!state||state.phase==='done')return state;
  if(state.phase==='write')return {...state,phase:'review'};
  const pack=entry.packs.find(pack=>pack.id===state.pack);
  const next=pack.items[pack.items.findIndex(item=>item.id===state.item)+1];
  return next?{...state,phase:'write',item:next.id}:{...state,phase:'done'};
}
export function hasDictationToResume(entry,profile) {
  const state=dictationState(entry,profile[key]);
  return Boolean(state&&state.phase!=='done'&&availableDictations(entry,profile.settings).some(p=>p.id===state.pack));
}

export function playDictation(root,shell,profile,save,log,entry,reopen=false) {
  const packs=availableDictations(entry,profile.settings);
  let state=dictationState(entry,profile[key]);
  const future=Number(profile[key]?.version)>1;
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=text=>'<h2 id="dictation-title" class="ui-focus-target" tabindex="-1">'+text+'</h2>';
  function show(content,playing=false) {
    shell('<section class="panel dictation-panel"><p class="eyebrow">📝 Dictado con lápiz</p>'+content+'</section>',playing?entry.id:null,true);
    find('dictation-title').focus({preventScroll:true});
  }
  function keep(next) {
    state=next;
    profile[key]=next;
    save();
  }
  function menu() {
    show(heading('Prepara papel y lápiz')+
      '<p>Escucha, escribe una palabra o frase y luego compárala con el modelo. Sin prisa y sin nota.</p>'+
      (future?'<p>Hay un dictado guardado con una versión más reciente. Actualiza Ludoteca para no perder ese progreso.</p>':
       !packs.length?'<p>No hay dictados disponibles con los filtros de Familia. El progreso anterior sigue guardado.</p>':
       '<ul class="dictation-packs">'+packs.map(pack=>'<li>'+
         '<div>'+readingLevelBadge(pack.level)+button('dictation-pack-'+pack.id,esc(pack.icon+' '+pack.title),'tonal')+'</div>'+
         '<small>'+pack.items.length+(pack.level===1?' palabras':' frases')+'</small></li>').join('')+'</ul>')+
      '<details><summary>Para quien acompaña</summary><p>Deja que compare primero. Si necesita ayuda, usa la pista y elegid solo un detalle para corregir. Puede volver a escribir esa palabra una vez, sin borrar el primer intento.</p></details>');
    for(const pack of packs)bind('dictation-pack-'+pack.id,()=>{
      keep(startDictation(pack,crypto.randomUUID()));
      render();
    });
  }
  function advance() {
    const next=advanceDictation(entry,state);
    if(next.phase==='done'){
      state=profile[key]=next;
      log('dictado.completed',{pack:next.pack,run:next.run});
    }else keep(next);
    render();
  }
  function render() {
    const pack=packs.find(pack=>pack.id===state?.pack);
    if(!pack){menu();return;}
    if(state.phase==='done'){
      show(heading('¡Dictado terminado!')+
        '<p>Has escrito y revisado '+pack.items.length+(pack.level===1?' palabras.':' frases.')+'</p>'+
        '<div class="row">'+button('dictation-new','Elegir otro dictado','primary')+'</div>');
      bind('dictation-new',menu);
      return;
    }
    const index=pack.items.findIndex(item=>item.id===state.item);
    const item=pack.items[index];
    const review=state.phase==='review';
    const feedback='<p id="dictation-model" class="story"></p>'+
      '<p>Compara lo que escribiste. Si cambiarías algo, elige un detalle y vuelve a escribir esa parte en el papel.</p>'+
      '<details class="dictation-tip"><summary>💡 Una pista para revisar</summary><p class="reader-hint">'+esc(item.cue)+'</p></details>';
    const writing='<p>Escucha y escribe en el papel. Puedes escuchar tantas veces como quieras.</p>'+
      (storyVoice.supported?button('dictation-listen','🔊 Escuchar','tonal','data-no-tap'):'')+
      '<p id="dictation-audio-status" class="word-status" role="status">'+
      (storyVoice.supported?'':'No hay voz en este navegador. Pide a un adulto que te lo lea.')+'</p>'+
      '<details><summary>Para el adulto: leer en voz alta</summary><p>Lee el texto sin enseñar la pantalla. Repite si te lo piden.</p><p id="dictation-adult-model" class="story"></p></details>';
    show(readingRunMeta('<span>'+esc(pack.title)+' · '+(index+1)+' de '+pack.items.length+'</span>',pack.level)+
      phaseTrack(['Escucha y escribe','Compara'],review?1:0,'Pasos del dictado')+
      heading(review?'Compara con tu papel':'Escucha y escribe')+(review?feedback:writing)+
      '<div class="row dictation-actions">'+button('dictation-next',review?(index+1===pack.items.length?'Terminar el dictado':'Siguiente'):'Ya lo he escrito','primary')+
      (review?button('dictation-retry','Volver al dictado'):'')+'</div>',true);
    renderReading(find(review?'dictation-model':'dictation-adult-model'),item.text,profile.reading);
    bind('dictation-next',advance);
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
  if(!future&&(hasDictationToResume(entry,profile)||(reopen&&state?.phase==='done')))render();
  else menu();
}
