import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {buttonClass,phaseTrack} from './ui.js';
import {readingRunMeta} from './reading-level.js';
import {enableWordAudio,storyVoice} from './word-audio.js';
import {renderReading} from './reading-format.js';
import {practiceEligible} from './catalog.js';
import {countWords} from './metrics.js';

const fresh=()=>({version:1,index:0,turn:0,phase:'child'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function readAlongAvailable(entry,settings) {
  return entry.chapters.every(c=>c.turns.every(([text])=>practiceEligible({text},settings)));
}
export function readAlongState(entry,saved) {
  if(saved?.version!==1||!Number.isInteger(saved.index)||!Number.isInteger(saved.turn))return fresh();
  const chapter=entry.chapters[saved.index];
  if(!chapter||saved.turn<0||saved.turn>=chapter.turns.length)return fresh();
  const finished=saved.phase==='done'&&saved.index===entry.chapters.length-1&&saved.turn===chapter.turns.length-1;
  if(!finished&&!['child','narration'].includes(saved.phase))return fresh();
  return {version:1,index:saved.index,turn:saved.turn,phase:saved.phase};
}
export function advanceReadAlong(entry,saved) {
  const state=readAlongState(entry,saved);
  if(state.phase==='done')return {state,events:[]};
  if(state.phase==='child')return {state:{...state,phase:'narration'},events:[]};
  const chapter=entry.chapters[state.index];
  if(state.turn+1<chapter.turns.length)return {state:{...state,turn:state.turn+1,phase:'child'},events:[]};
  const chapterEvent={type:'chapter',chapter:chapter.id,words:chapter.turns.reduce((sum,[text])=>sum+countWords(text),0)};
  return state.index+1<entry.chapters.length?
    {state:{...state,index:state.index+1,turn:0,phase:'child'},events:[chapterEvent]}:
    {state:{...state,phase:'done'},events:[chapterEvent,{type:'completed'}]};
}
export const hasReadAlongToResume=(entry,profile)=>{
  if(!profile[entry.saveKey])return false;
  const state=readAlongState(entry,profile[entry.saveKey]);
  return state.phase!=='done'&&(state.index>0||state.turn>0||state.phase!=='child')&&readAlongAvailable(entry,profile.settings);
};

export function playReadAlong(root,shell,home,profile,save,log,entry,{map=home,reopen=false}={}) {
  const key=entry.saveKey;
  let state=readAlongState(entry,profile[key]);
  const bind=(id,fn)=>root.querySelector('#'+id)?.addEventListener('click',fn);
  const focus=()=>root.querySelector('#read-along-title')?.focus({preventScroll:true});
  if(!readAlongAvailable(entry,profile.settings)){
    shell('<section class="panel"><h2 class="ui-focus-target" tabindex="-1" id="read-along-title">'+esc(entry.title)+'</h2>'+
      '<p>No está disponible con los filtros de Familia. Tu progreso está guardado.</p>'+
      '<button class="'+buttonClass('secondary')+'" id="read-along-map" type="button">Volver al mapa</button></section>',null,true);
    bind('read-along-map',map);focus();return;
  }
  if(!reopen&&state.phase==='done')state=fresh();
  const stored=profile[key];
  if(!stored||stored.phase!==state.phase||stored.index!==state.index||stored.turn!==state.turn){profile[key]=state;save();}
  function advance() {
    const {state:next,events}=advanceReadAlong(entry,state);
    state=next;
    profile[key]=state;
    for(const {type,...event} of events)log(entry.id+'.'+type,event);
    if(!events.length)save();
    render(state.phase==='narration');
  }
  function speak(text) {
    const status=root.querySelector('#read-along-status'),button=root.querySelector('#read-along-voice');
    if(!status||!button)return;
    const ready=()=>{button.textContent='🔊 Escuchar otra vez';delete button.dataset.speaking;};
    if(!storyVoice.supported){status.textContent='En este navegador no hay narrador. Puedes leer el texto o pedirle a alguien que lo lea.';return;}
    status.textContent='';
    storyVoice.stop();
    button.dataset.speaking='true';
    button.textContent='■ Parar narración';
    storyVoice.speak(text,{
      finish:ready,
      error:()=>{status.textContent='No se pudo oír la narración. Aquí tienes el texto.';}
    });
  }
  function render(autoSpeak=false) {
    const chapter=entry.chapters[state.index];
    const narration=state.phase==='narration';
    const end=state.phase==='done';
    const [child,voice]=chapter.turns[state.turn];
    let content;
    if(end)content='<p class="eyebrow">📕 Fin del cuento</p><h2 class="ui-focus-target" tabindex="-1" id="read-along-title">¡El bosque vuelve a cantar!</h2><p>Has leído a turnos los '+entry.chapters.length+' capítulos.</p>'+
      '<button class="'+buttonClass('primary','large')+'" id="read-along-map" type="button">Ver el mapa de historias</button>'+
      '<button class="'+buttonClass('secondary','large')+'" id="read-along-restart" type="button">Leer desde el principio</button>';
    else content=readingRunMeta('<span>Capítulo '+(state.index+1)+' de '+entry.chapters.length+' · Turno '+(state.turn+1)+' de '+chapter.turns.length+'</span>',entry.level)+
      '<p class="eyebrow">'+esc(chapter.title)+'</p><h2 class="ui-focus-target" tabindex="-1" id="read-along-title">'+(narration?'Ahora cuenta el móvil':'Ahora lees tú')+'</h2>'+
      '<p id="read-along-text" class="story"></p>'+
      (narration?'<p class="word-status" id="read-along-status" role="status"></p>':'')+
      '<div class="row read-along-actions"><button class="'+buttonClass('primary','large','raised')+'" id="read-along-next" type="button"'+(narration?'':' data-no-tap')+'>'+
      (narration?(state.turn===chapter.turns.length-1?(state.index===entry.chapters.length-1?'Terminar el cuento':'Siguiente capítulo'):'Me toca leer'):'Siguiente · Escuchar')+'</button>'+
      (narration&&storyVoice.supported?'<button class="'+buttonClass('secondary','large')+'" id="read-along-voice" type="button" data-no-tap>🔊 Escuchar</button>':'')+'</div>';
    let readingTimer,assisted=false;
    // Only the art moves; text and controls stay still and always remain usable.
    shell('<section class="read-along"><p class="read-along-book">'+esc(entry.title)+'</p>'+
      '<div class="read-along-scene scene-'+chapter.scene+(autoSpeak||end?' scene-motion':'')+'" aria-hidden="true">'+
      chapter.emoji.map(icon=>'<span>'+icon+'</span>').join('')+'</div>'+
      phaseTrack(entry.chapters.map((_,i)=>String(i+1)),state.index,'Capítulos')+content+'</section>',end?null:entry.id,true,{onLeave:()=>readingTimer?.cancel()});
    if(end){
      bind('read-along-map',map);
      bind('read-along-restart',()=>{profile[key]=state=fresh();save();render();});
    }else{
      const text=root.querySelector('#read-along-text');
      if(narration){
        renderReading(text,voice,profile.reading);
        if(!storyVoice.supported)root.querySelector('#read-along-status').textContent='Puedes leer el texto o pedirle a alguien que lo lea.';
        bind('read-along-voice',()=>{
          if(root.querySelector('#read-along-voice').dataset.speaking)storyVoice.stop();
          else speak(voice);
        });
      }else{
        enableWordAudio(text,child,()=>{assisted=true;},profile.reading);
        readingTimer=visibleReadingClock(root.ownerDocument);
      }
      bind('read-along-next',()=>{logReadingTime(log,readingTimer,'turns',child,entry.level,assisted);advance();});
    }
    focus();
    if(autoSpeak&&narration)speak(voice);
  }
  render();
}
