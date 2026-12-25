import {illustratedAdvance,illustratedJump,illustratedState,illustratedSeenPages,illustratedReadPages,
  illustratedStoryVersion,freshIllustratedStory,hasDeferredQuestions,canDeferQuestions,canOpenIllustratedPage} from './illustrated-state.js';
import {readingRunHeader} from './reading-level.js';
import {practiceEligible} from './catalog.js';
import {countWords} from './metrics.js';
import {buttonClass,escapeHtml as escape} from './ui.js';
import {questionGateMarkup,bindQuestionGate} from './question-gate.js';
import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {enableWordAudio,stopReading} from './word-audio.js';
import {effects} from './sounds.js';
import {answerDialog} from './answer-ui.js';
import {openStoryPages,storyArt,storyArtStyle,storyImage,storyPagesBar} from './story-pages.js';

const button=(id,label,variant='primary')=>'<button type="button" class="'+buttonClass(variant,'large','block')+'" id="'+id+'">'+escape(label)+'</button>';
export const illustratedAvailable=(entry,profile)=>entry.chapters.every(chapter=>practiceEligible(chapter,profile.settings));
export {illustratedState,illustratedAdvance,illustratedJump,illustratedSeenPages,illustratedReadPages} from './illustrated-state.js';
export function illustratedActive(entry,profile){
  const saved=profile[entry.saveKey];
  const state=illustratedState(entry,saved);
  return state.phase!=='done'&&(state.index>0||state.phase!=='reading'||hasDeferredQuestions(state))&&illustratedAvailable(entry,profile);
}

export function playIllustratedStory(root,shell,profile,save,log,entry,{map,readAloud,reopen=false,pausePlay=()=>{},independent=null}={}) {
  const saved=profile[entry.saveKey];
  let state=illustratedState(entry,saved);
  let started=false;
  let style=storyArtStyle(entry,profile.storyArtStyles?.[entry.id])?.id;
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=title=>'<h2 id="illustrated-title" class="ui-focus-target" tabindex="-1">'+escape(title)+'</h2>';
  const wrap=content=>'<section class="illustrated-story">'+content+'</section>';
  const focus=id=>find(id)?.focus({preventScroll:true});
  if(Number(saved?.version)>illustratedStoryVersion||!illustratedAvailable(entry,profile)){
    const msg=Number(saved?.version)>illustratedStoryVersion?'Actualiza Ludoteca para continuar.':'No está disponible con los filtros de Familia.';
    shell(wrap(heading(entry.title)+'<p>'+msg+' Tu progreso sigue guardado.</p>'+button('illustrated-map','Ver el mapa de historias','secondary')),null,true);
    bind('illustrated-map',map);focus('illustrated-title');return;
  }
  if(!reopen&&state.phase==='done')state=freshIllustratedStory();
  function keep(next){state=next;profile[entry.saveKey]=next;}
  keep(state);save();

  function render(jumped=false) {
    const chapter=entry.chapters[state.index];
    const done=state.phase==='done';
    const preview=independent?.preview&&state.phase==='reading'&&!started;
    const image=storyImage(entry,chapter,{style});
    const read=illustratedSeenPages(state);
    const progress=independent?readingRunHeader(independent.title,entry.level,{id:'illustrated-book',review:independent.review}):
      storyPagesBar(entry.title,entry.level,entry.chapters.length,state.index,read,done);
    let timer,pendingSample,releaseDialog,releasePages,audioPlays=0,pagesOpen=false;
    const lifecycle={showRestart:false,onLeave:()=>{timer?.cancel();releaseDialog?.();releasePages?.();}};
    function bindReview(id,open){
      bind(id,()=>{
        if(pagesOpen)return;
        pagesOpen=true;stopReading();timer?.pause();
        if(!done&&!preview)pausePlay(true);
        releasePages=open(resumeAfterPages);
      });
    }
    function resumeAfterPages(){
      pagesOpen=false;
      if(done||preview)return;
      pausePlay(false);
      const art=root.querySelector('.illustrated-art');
      const resume=()=>{if(!pagesOpen&&art.isConnected)timer?.resume();};
      if(art.complete)resume();
      else{art.addEventListener('load',resume,{once:true});art.addEventListener('error',resume,{once:true});}
    }
    function bindPages(){
      if(independent?.review){
        bindReview(independent.review.id,onDismiss=>independent.openReview(root,find(independent.review.id),onDismiss));
        return;
      }
      bindReview('illustrated-pages',onDismiss=>openStoryPages(root,entry,{
        index:state.index,done,read,style,canVisit:hasDeferredQuestions(state)&&!done?index=>canOpenIllustratedPage(state,index):undefined,onStyle:changeStyle,onReadAloud:readAloud,onDismiss,onPage:index=>{
          const next=illustratedJump(entry,done&&hasDeferredQuestions(state)?{version:1,index:state.index,phase:'done',visited:state.visited}:state,index);
          if(next===state){resumeAfterPages();focus('illustrated-pages');return;}
          keep(next);save();render(true);window.scrollTo(0,0);
        }
      }));
      function changeStyle(next){
        style=next;
        profile.storyArtStyles={...profile.storyArtStyles,[entry.id]:next};
        save();
        const art=root.querySelector('.illustrated-art');
        const {src,width,height}=storyArt(entry,chapter,style);
        art.width=width;art.height=height;art.src=src;
      }
    }
    const reviewing=state.phase==='review'||state.phase==='review-correct';
    if(reviewing){
      const index=state.questionIndex,count=entry.chapters.length;
      const title='<p class="eyebrow">Pregunta '+(index+1)+' de '+count+'</p>';
      shell(wrap(readingRunHeader(entry.title,entry.level)+title+questionFor(entry.chapters[index])),entry.id,true,lifecycle);
      const gate=bindQuestionGate(root,{revealed:true});
      bindAnswers(gate,{reviewing:true,last:index===count-1,onNext:()=>{
        keep(illustratedAdvance(entry,state,'next'));
        if(state.phase==='done')log(entry.id+'.completed');else save();
        render();
      }});
      return;
    }
    if(done){
      if(independent){
        independent.completed?.();
        shell(wrap(progress+'<div class="curiosity-result">'+heading('¡Curiosidad descubierta!')+
          independent.nextMarkup()+
          button('illustrated-map','Ver curiosidades','secondary')+
          (independent.source?'<details><summary>Para familias</summary><p>Imagen ilustrativa generada. <a href="'+escape(independent.source)+'" target="_blank" rel="noopener noreferrer">Fuente de la curiosidad</a></p></details>':'')+'</div>'),null,true,lifecycle);
        window.scrollTo(0,0);focus('illustrated-title');independent.bindNext();bind('illustrated-map',map);bindPages();return;
      }
      const full=read.length===entry.chapters.length;
      const title=full?(entry.endTitle??'¡Que siga el baile!'):'Has llegado a la última página';
      const text=full?(entry.endText??('Has leído las '+entry.chapters.length+' escenas. ¡Un paso, dos pasos!')):
        'Toca la barra para volver a las páginas que te faltan.';
      shell(wrap(progress+heading(title)+image+
        '<p>'+escape(text)+'</p>'+button('illustrated-map','Ver el mapa de historias')),null,true,lifecycle);
      focus('illustrated-title');bind('illustrated-map',map);bindPages();return;
    }
    if(preview){
      shell(wrap(progress+image+button('illustrated-start','Empezar a leer')),null,true,lifecycle);
      bindPages();
      bind('illustrated-start',()=>{started=true;render();find('illustrated-text')?.scrollIntoView({block:'nearest'});focus('illustrated-text');});
      focus('illustrated-book');return;
    }
    const last=state.index===entry.chapters.length-1;
    const deferred=hasDeferredQuestions(state);
    const quiz=deferred?'':questionFor(chapter);
    const sampleContext=independent?{chapter:chapter.id}:{page:state.index+1};
    const text='<article class="story ui-focus-target" tabindex="-1" aria-label="'+(independent?'Curiosidad':'Página '+(state.index+1)+' de '+entry.chapters.length)+'" id="illustrated-text"></article>';
    const skip=!deferred&&entry.optionalQuestions?button('illustrated-skip','Seguir sin responder','quiet'):'';
    const later=!independent&&canDeferQuestions(state)?'<div id="illustrated-defer">'+button('illustrated-later','Responder al final','secondary')+'</div>':'';
    const next=deferred?button('illustrated-next',last?'Ir a las preguntas':'Siguiente página'):'';
    shell(wrap(progress+image+text+quiz+later+skip+next),entry.id,true,lifecycle);
    bind('illustrated-skip',()=>advance('skip'));
    bind('illustrated-later',()=>advance('defer'));
    bind('illustrated-next',()=>advance('read-next'));
    bindPages();
    const story=find('illustrated-text');
    enableWordAudio(story,chapter.text,()=>{audioPlays++;},profile.reading,undefined,{showGuide:false});
    if(!deferred){
      const gate=bindQuestionGate(root,{revealed:state.phase!=='reading',onChange:open=>{
        if(!open||state.phase!=='reading')return;
        keep(illustratedAdvance(entry,state,'reveal'));
        find('illustrated-defer')?.setAttribute('hidden','');
        if(entry.optionalQuestions){
          // Keep the text-only time, but do not record it if the reader skips.
          const ms=timer?.finish();
          if(ms!=null)pendingSample={finish:()=>ms,audioPlays};
          save();
        }else logReadingTime(log,timer,entry.id,chapter.text,entry.level,{audioPlays,...sampleContext},true);
      }});
      bindAnswers(gate,{last,onNext:()=>advance('next')});
    }
    function questionFor(page){
      return questionGateMarkup({question:page.question,answers:page.options,headingId:'illustrated-question',
        after:'<p id="illustrated-feedback" class="word-status" role="status"></p>'});
    }
    function bindAnswers(gate,{reviewing=false,last,onNext}){
      const feedback=find('illustrated-feedback');
      gate.answers.forEach((choice,index)=>choice.onclick=()=>{
        if(state.phase!==(reviewing?'review':'question'))return;
        stopReading();
        const next=illustratedAdvance(entry,state,'answer',index);
        if(next===state){
          independent?.mistake?.();
          effects.play('retry');
          feedback.textContent=reviewing?'Casi. Prueba otra vez.':'Casi. Vuelve a mirar el texto.';
          return;
        }
        keep(next);save();
        success();
      });
      function success(silent=false){
        feedback.textContent='';
        releaseDialog=answerDialog(root,{correct:true,silent,showVotes:false,autoNextMs:5000,
          message:independent?'¡Has descubierto algo nuevo!':last?'¡Has llegado al final!':reviewing?'¡Eso es!':'¡Vamos a la siguiente escena!',
          next:independent?'Terminar':last?'Terminar el cuento':reviewing?'Siguiente pregunta':'Siguiente escena',onNext});
      }
      if(state.phase===(reviewing?'review-correct':'correct'))success(true);
      else if(reviewing||state.phase==='question')gate.showQuestion();
    }
    function advance(action) {
      const current=state,next=illustratedAdvance(entry,current,action);
      if(next===current)return;
      stopReading();
      keep(next);
      if(action==='defer'||action==='read-next'){
        if(!illustratedReadPages(current).includes(current.index)){
          logReadingTime(log,timer,entry.id,chapter.text,entry.level,{audioPlays,page:current.index+1},true);
          log(entry.id+'.chapter',{chapter:chapter.id,words:countWords(chapter.text)});
        }else save();
      }else if(action==='skip')save();
      else{
        if(entry.optionalQuestions)logReadingTime(log,pendingSample,entry.id,chapter.text,entry.level,{audioPlays:pendingSample?.audioPlays??0,page:current.index+1},true);
        log(entry.id+'.chapter',{chapter:chapter.id,words:countWords(chapter.text)});
      }
      if(state.phase==='done'&&illustratedSeenPages(state).length===entry.chapters.length)log(entry.id+'.completed');
      render();
    }
    if(state.phase==='reading'){
      // Begin after decoding or failure so image loading is not mistaken for reading time.
      const art=root.querySelector('.illustrated-art');
      const start=()=>{
        if(!story.isConnected||state.phase!=='reading'||timer)return;
        timer=visibleReadingClock(root.ownerDocument);
        if(pagesOpen)timer.pause();
      };
      if(independent?.preview||art.complete)start();
      else{art.addEventListener('load',start,{once:true});art.addEventListener('error',start,{once:true});}
    }
    if(state.phase==='reading')focus(jumped?'illustrated-text':'illustrated-book');
  }
  render();
}
