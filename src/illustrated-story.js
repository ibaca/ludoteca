import {practiceEligible} from './catalog.js';
import {countWords} from './metrics.js';
import {buttonClass,phaseTrack} from './ui.js';
import {readingRunMeta} from './reading-level.js';
import {questionGateMarkup,bindQuestionGate} from './question-gate.js';
import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {enableWordAudio} from './word-audio.js';
import {effects} from './sounds.js';
import {playCelebration} from './celebration.js';

const fresh=()=>({version:1,index:0,phase:'reading'});
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,variant='primary')=>'<button type="button" class="'+buttonClass(variant,'large','block')+'" id="'+id+'">'+escape(label)+'</button>';
export const illustratedAvailable=(entry,profile)=>entry.chapters.every(chapter=>practiceEligible(chapter,profile.settings));
export function illustratedState(entry,value) {
  if(value?.version!==1||!Number.isInteger(value.index)||value.index<0||value.index>=entry.chapters.length||
    !['reading','question','correct','done'].includes(value.phase)||
    (value.phase==='done'&&value.index!==entry.chapters.length-1))return fresh();
  return {version:1,index:value.index,phase:value.phase};
}
export function illustratedAdvance(entry,state,action,answer) {
  if(action==='reveal'&&state.phase==='reading')return {...state,phase:'question'};
  if(action==='answer'&&state.phase==='question'&&answer===entry.chapters[state.index].correct)return {...state,phase:'correct'};
  if(action==='next'&&state.phase==='correct')return state.index===entry.chapters.length-1?{...state,phase:'done'}:
    {...state,index:state.index+1,phase:'reading'};
  return state;
}
export function illustratedActive(entry,profile){
  const saved=profile[entry.saveKey];
  return saved?.version===1&&illustratedState(entry,saved).phase!=='done'&&illustratedAvailable(entry,profile);
}

export function playIllustratedStory(root,shell,profile,save,log,entry,{map,reopen=false}={}) {
  const saved=profile[entry.saveKey];
  let state=illustratedState(entry,saved);
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=title=>'<h2 id="illustrated-title" class="ui-focus-target" tabindex="-1">'+escape(title)+'</h2>';
  const wrap=content=>'<section class="illustrated-story">'+content+'</section>';
  const focus=id=>find(id)?.focus({preventScroll:true});
  if(Number(saved?.version)>1||!illustratedAvailable(entry,profile)){
    const msg=Number(saved?.version)>1?'Actualiza Ludoteca para continuar.':'No está disponible con los filtros de Familia.';
    shell(wrap(heading(entry.title)+'<p>'+msg+' Tu progreso sigue guardado.</p>'+button('illustrated-map','Ver el mapa de historias','secondary')),null,true);
    bind('illustrated-map',map);focus('illustrated-title');return;
  }
  if(!reopen&&state.phase==='done')state=fresh();
  function keep(next){state=next;profile[entry.saveKey]=next;}
  keep(state);save();

  function render() {
    const chapter=entry.chapters[state.index];
    const done=state.phase==='done';
    const image='<img class="illustrated-art" src="./art/'+entry.id+'/'+chapter.image+'.webp" width="510" height="510" alt="'+escape(chapter.alt)+'">';
    const progress=phaseTrack(entry.chapters.map((_,i)=>String(i+1)),done?-1:state.index,'Escenas');
    if(done){
      shell(wrap(heading('¡Que siga el baile!')+progress+image+
        '<p>Has leído las '+entry.chapters.length+' escenas. ¡Un paso, dos pasos!</p>'+button('illustrated-map','Ver el mapa de historias')),null,true);
      focus('illustrated-title');bind('illustrated-map',map);return;
    }
    const last=state.index===entry.chapters.length-1;
    const isCorrect=state.phase==='correct';
    const controls='<h3 class="reader-question ui-focus-target" id="illustrated-question" tabindex="-1">'+escape(chapter.question)+'</h3>'+
      '<div class="answers" id="illustrated-options"'+(isCorrect?' hidden':'')+'>'+chapter.options.map((option,i)=>
        '<button type="button" class="'+buttonClass('tonal','large','reading','start','raised')+'" data-illustrated-answer="'+i+'">'+escape(option)+'</button>'
      ).join('')+'</div><p id="illustrated-feedback" class="word-status" role="status">'+(isCorrect?'¡Bien! '+escape(chapter.options[chapter.correct])+'.':'')+'</p>'+
      '<div id="illustrated-next-wrap"'+(isCorrect?'':' hidden')+'>'+button('illustrated-next',last?'Terminar el cuento':'Siguiente escena')+'</div>';
    let timer,assisted=false;
    shell(wrap('<p class="eyebrow">'+escape(entry.title)+'</p>'+
      readingRunMeta('<span>Escena '+(state.index+1)+' de '+entry.chapters.length+'</span>',entry.level)+
      progress+heading(chapter.title)+image+'<article class="story" id="illustrated-text"></article>'+
      questionGateMarkup(controls)),entry.id,true,{onLeave:()=>timer?.cancel()});
    const story=find('illustrated-text');
    enableWordAudio(story,chapter.text,()=>{assisted=true;},profile.reading);
    find('illustrated-options').hidden=isCorrect;
    bindQuestionGate(root,{revealed:state.phase!=='reading',onChange:open=>{
      if(!open||state.phase!=='reading')return;
      keep(illustratedAdvance(entry,state,'reveal'));
      logReadingTime(log,timer,entry.id,chapter.text,entry.level,assisted,true);
    }});
    const feedback=find('illustrated-feedback');
    for(const choice of root.querySelectorAll('[data-illustrated-answer]'))choice.addEventListener('click',()=>{
      if(state.phase!=='question')return;
      const next=illustratedAdvance(entry,state,'answer',Number(choice.dataset.illustratedAnswer));
      if(next===state){
        effects.play('retry');
        feedback.textContent='Casi. Vuelve a mirar el texto.';
        return;
      }
      keep(next);save();effects.play('correct');
      feedback.textContent='¡Bien! '+chapter.options[chapter.correct]+'.';
      find('illustrated-options').hidden=true;
      find('illustrated-next-wrap').hidden=false;
      find('illustrated-next').focus();
      playCelebration(feedback);
    });
    bind('illustrated-next',()=>{
      if(state.phase!=='correct')return;
      keep(illustratedAdvance(entry,state,'next'));
      log(entry.id+'.chapter',{chapter:chapter.id,words:countWords(chapter.text)});
      if(state.phase==='done')log(entry.id+'.completed');
      render();window.scrollTo(0,0);
    });
    if(state.phase==='reading'){
      // Begin after decoding or failure so image loading is not mistaken for reading time.
      const art=root.querySelector('.illustrated-art');
      const start=()=>{if(story.isConnected&&state.phase==='reading'&&!timer)timer=visibleReadingClock(root.ownerDocument);};
      if(art.complete)start();
      else{art.addEventListener('load',start,{once:true});art.addEventListener('error',start,{once:true});}
    }
    focus(isCorrect?'illustrated-next':'illustrated-title');
  }
  render();
}
