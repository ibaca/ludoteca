import {practiceEligible} from './catalog.js';
import {countWords} from './metrics.js';
import {buttonClass,escapeHtml as escape} from './ui.js';
import {questionGateMarkup,bindQuestionGate} from './question-gate.js';
import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {enableWordAudio,stopReading} from './word-audio.js';
import {effects} from './sounds.js';
import {answerDialog} from './answer-ui.js';
import {openStoryPages,storyArt,storyArtStyle,storyImage,storyPagesBar} from './story-pages.js';

const fresh=()=>({version:1,index:0,phase:'reading'});
const button=(id,label,variant='primary')=>'<button type="button" class="'+buttonClass(variant,'large','block')+'" id="'+id+'">'+escape(label)+'</button>';
export const illustratedAvailable=(entry,profile)=>entry.chapters.every(chapter=>practiceEligible(chapter,profile.settings));
export function illustratedState(entry,value) {
  if(value?.version!==1||!Number.isInteger(value.index)||value.index<0||value.index>=entry.chapters.length||
    !['reading','question','correct','done'].includes(value.phase)||
    (value.phase==='done'&&value.index!==entry.chapters.length-1))return fresh();
  const pages=items=>Array.isArray(items)?[...new Set(items.filter(i=>
    Number.isInteger(i)&&i>=0&&i<entry.chapters.length))]:undefined;
  const visited=pages(value.visited);
  const skipped=entry.optionalQuestions&&pages(value.skipped)?.filter(i=>!visited?.includes(i));
  return {version:1,index:value.index,phase:value.phase,...(visited?{visited}:{}),...(skipped?.length?{skipped}:{})};
}
export const illustratedReadPages=state=>state.visited??Array.from({length:state.index+(state.phase==='done'?1:0)},(_,i)=>i);
export const illustratedSeenPages=state=>[...new Set([...illustratedReadPages(state),...(state.skipped??[])])];
export function illustratedJump(entry,state,index){
  if(!Number.isInteger(index)||index<0||index>=entry.chapters.length||
    (index===state.index&&state.phase==='reading'))return state;
  return {...state,index,phase:'reading',visited:illustratedReadPages(state)};
}
export function illustratedAdvance(entry,state,action,answer) {
  if(action==='reveal'&&state.phase==='reading')return {...state,phase:'question'};
  if(action==='answer'&&state.phase==='question'&&answer===entry.chapters[state.index].correct)return {...state,phase:'correct'};
  const skipped=action==='skip'&&entry.optionalQuestions&&['reading','question'].includes(state.phase);
  if(skipped||(action==='next'&&state.phase==='correct')){
    const next={...state};
    if(skipped){
      next.visited=illustratedReadPages(state);
      if(!next.visited.includes(state.index))next.skipped=[...new Set([...(state.skipped??[]),state.index])];
    }else{
      if(state.visited)next.visited=[...new Set([...state.visited,state.index])];
      if(state.skipped){
        next.skipped=state.skipped.filter(i=>i!==state.index);
        if(!next.skipped.length)delete next.skipped;
      }
    }
    return state.index===entry.chapters.length-1?{...next,phase:'done'}:{...next,index:state.index+1,phase:'reading'};
  }
  return state;
}
export function illustratedActive(entry,profile){
  const saved=profile[entry.saveKey];
  const state=illustratedState(entry,saved);
  return state.phase!=='done'&&(state.index>0||state.phase!=='reading')&&illustratedAvailable(entry,profile);
}

export function playIllustratedStory(root,shell,profile,save,log,entry,{map,readAloud,reopen=false,pausePlay=()=>{}}={}) {
  const saved=profile[entry.saveKey];
  let state=illustratedState(entry,saved);
  let style=storyArtStyle(entry,profile.storyArtStyles?.[entry.id])?.id;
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

  function render(jumped=false) {
    const chapter=entry.chapters[state.index];
    const done=state.phase==='done';
    const image=storyImage(entry,chapter,{style});
    const read=illustratedSeenPages(state);
    const progress=storyPagesBar(entry.title,entry.level,entry.chapters.length,state.index,read,done);
    let timer,pendingSample,releaseDialog,releasePages,audioPlays=0,pagesOpen=false;
    const lifecycle={showRestart:false,onLeave:()=>{timer?.cancel();releaseDialog?.();releasePages?.();}};
    function bindPages(){
      bind('illustrated-pages',()=>{
        if(pagesOpen)return;
        pagesOpen=true;stopReading();timer?.pause();
        if(!done)pausePlay(true);
        releasePages=openStoryPages(root,entry,{index:state.index,done,read,style,onStyle:changeStyle,onReadAloud:readAloud,onDismiss:resumeAfterPages,onPage:index=>{
          const next=illustratedJump(entry,state,index);
          if(next===state){resumeAfterPages();focus('illustrated-pages');return;}
          keep(next);save();render(true);window.scrollTo(0,0);
        }});
        function changeStyle(next){
          style=next;
          profile.storyArtStyles={...profile.storyArtStyles,[entry.id]:next};
          save();
          const art=root.querySelector('.illustrated-art');
          const {src,width,height}=storyArt(entry,chapter,style);
          art.width=width;art.height=height;art.src=src;
        }
        function resumeAfterPages(){
          pagesOpen=false;
          if(done)return;
          pausePlay(false);
          const art=root.querySelector('.illustrated-art');
          const resume=()=>{if(!pagesOpen&&art.isConnected)timer?.resume();};
          if(art.complete)resume();
          else{art.addEventListener('load',resume,{once:true});art.addEventListener('error',resume,{once:true});}
        }
      });
    }
    if(done){
      const full=read.length===entry.chapters.length;
      const title=full?(entry.endTitle??'¡Que siga el baile!'):'Has llegado a la última página';
      const text=full?(entry.endText??('Has leído las '+entry.chapters.length+' escenas. ¡Un paso, dos pasos!')):
        'Toca la barra para volver a las páginas que te faltan.';
      shell(wrap(progress+heading(title)+image+
        '<p>'+escape(text)+'</p>'+button('illustrated-map','Ver el mapa de historias')),null,true,lifecycle);
      focus('illustrated-title');bind('illustrated-map',map);bindPages();return;
    }
    const last=state.index===entry.chapters.length-1;
    const quiz=questionGateMarkup({question:chapter.question,answers:chapter.options,headingId:'illustrated-question',
      after:'<p id="illustrated-feedback" class="word-status" role="status"></p>'});
    const text='<article class="story ui-focus-target" tabindex="-1" aria-label="Página '+(state.index+1)+' de '+entry.chapters.length+'" id="illustrated-text"></article>';
    const skip=entry.optionalQuestions?button('illustrated-skip','Seguir sin responder','quiet'):'';
    shell(wrap(progress+image+text+quiz+skip),entry.id,true,lifecycle);
    bind('illustrated-skip',()=>advance('skip'));
    bindPages();
    const story=find('illustrated-text');
    enableWordAudio(story,chapter.text,()=>{audioPlays++;},profile.reading,undefined,{showGuide:false});
    const gate=bindQuestionGate(root,{revealed:state.phase!=='reading',onChange:open=>{
      if(!open||state.phase!=='reading')return;
      keep(illustratedAdvance(entry,state,'reveal'));
      if(entry.optionalQuestions){
        // Keep the text-only time, but do not record it if the reader skips.
        const ms=timer?.finish();
        if(ms!=null)pendingSample={finish:()=>ms,audioPlays};
        save();
      }else logReadingTime(log,timer,entry.id,chapter.text,entry.level,{audioPlays},true);
    }});
    const feedback=find('illustrated-feedback');
    gate.answers.forEach((button,index)=>button.onclick=()=>{
      if(state.phase!=='question')return;
      stopReading();
      const next=illustratedAdvance(entry,state,'answer',index);
      if(next===state){
        effects.play('retry');
        feedback.textContent='Casi. Vuelve a mirar el texto.';
        return;
      }
      keep(next);save();
      success();
    });
    function success(silent=false){
      feedback.textContent='';
      releaseDialog=answerDialog(root,{correct:true,silent,showVotes:false,autoNextMs:5000,
        message:last?'¡Has llegado al final!':'¡Vamos a la siguiente escena!',
        next:last?'Terminar el cuento':'Siguiente escena',onNext:()=>advance('next')});
    }
    function advance(action) {
      const next=illustratedAdvance(entry,state,action);
      if(next===state)return;
      keep(next);
      if(action==='skip')save();
      else{
        if(entry.optionalQuestions)logReadingTime(log,pendingSample,entry.id,chapter.text,entry.level,{audioPlays:pendingSample?.audioPlays??0},true);
        log(entry.id+'.chapter',{chapter:chapter.id,words:countWords(chapter.text)});
      }
      if(state.phase==='done'&&illustratedSeenPages(state).length===entry.chapters.length)log(entry.id+'.completed');
      render();window.scrollTo(0,0);
    }
    if(state.phase==='reading'){
      // Begin after decoding or failure so image loading is not mistaken for reading time.
      const art=root.querySelector('.illustrated-art');
      const start=()=>{
        if(!story.isConnected||state.phase!=='reading'||timer)return;
        timer=visibleReadingClock(root.ownerDocument);
        if(pagesOpen)timer.pause();
      };
      if(art.complete)start();
      else{art.addEventListener('load',start,{once:true});art.addEventListener('error',start,{once:true});}
    }
    if(state.phase==='correct')success(true);
    else if(state.phase==='question')gate.showQuestion();
    else focus(jumped?'illustrated-text':'illustrated-book');
  }
  render();
}
