import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {buttonClass} from './ui.js';
import {readingLevelBadge,readingRunMeta} from './reading-level.js';
import {questionGateMarkup,bindQuestionGate} from './question-gate.js';
import {characterDefaults,characterResolver,localizeCharacters,privateCharacterWords} from './character-names.js';
import {readingHintMarkup,showReadingHint} from './reading-cue.js';
import {answerDialog,stepsMarkup} from './answer-ui.js';
import {countWords} from './metrics.js';
import {enableWordAudio,stopReading} from './word-audio.js';

const pathChoices=[['river','🌊','Seguir el río'],['garden','🌻','Entrar en el huerto']];
const endChoices=[['tower','🏮','Subir al molino'],['plaza','🎉','Ir a la plaza']];
export const lanternNodes={
  start:{step:0,title:'La noche sin farol',icon:'🌙',
    text:'Hoy es la fiesta del pueblo. {{A:Mía}} sale de casa y ve que falta el farol grande de la plaza. Sin él, la plaza está a oscuras.',
    question:'¿Qué falta en la plaza?',answers:['Un tambor','El farol grande','Una silla'],correct:1,
    hint:'Busca lo que falta cuando {{A:Mía}} sale.',evidence:1,choices:pathChoices},
  river:{step:1,title:'La cinta del río',icon:'🌊',
    text:'En el río, {{A:Mía}} ve una cinta roja cerca de la orilla. Un pato la lleva en el pico. {{A:Mía}} lo sigue hasta el puente.',
    question:'¿Quién lleva la cinta?',answers:['Una rana','Un pato','{{A:Mía}}'],correct:1,
    hint:'Lee la frase que habla de un pico.',evidence:1,next:'bridge'},
  bridge:{step:2,title:'Debajo del puente',icon:'🦆',
    text:'El pato suelta la cinta. {{A:Mía}} mira debajo del puente y encuentra el farol. Lo saca del agua, pero la mecha está mojada.',
    question:'¿Por qué no puede encenderlo todavía?',answers:['Porque la mecha está mojada','Porque no hay puente','Porque el pato lo rompió'],correct:0,
    hint:'Fíjate en lo que pasa al sacar el farol del agua.',evidence:2,next:'workshop'},
  garden:{step:1,title:'Huellas en el huerto',icon:'🌻',
    text:'En el huerto hay huellas en la tierra. Las huellas pasan entre las calabazas y llegan hasta una caseta de madera.',
    question:'¿Adónde llevan las huellas?',answers:['Al río','A la plaza','A una caseta'],correct:2,
    hint:'Lee el final de la segunda frase.',evidence:1,next:'shed'},
  shed:{step:2,title:'La caseta de madera',icon:'🐈',
    text:'En la caseta duerme un gato. El farol está a su lado. {{A:Mía}} lo recoge y ve que el cristal está cubierto de barro.',
    question:'¿Qué tiene el farol en el cristal?',answers:['Barro','Nieve','Hojas'],correct:0,
    hint:'Busca de qué está cubierto el cristal.',evidence:2,next:'workshop'},
  workshop:{step:3,title:'Luz en el taller',icon:'🧰',
    text:'{{A:Mía}} lleva el farol a un taller. {{C:Dani}} abre la puerta. {{B:Luz}} limpia el cristal y pone una mecha seca. Encienden el farol. ¡Ya brilla otra vez!',
    question:'¿Qué pone {{B:Luz}} después de limpiar el cristal?',answers:['Una vela roja','Una mecha seca','Una cinta'],correct:1,
    hint:'Lee lo que hace {{B:Luz}} después de limpiar.',evidence:2,choices:endChoices},
  tower:{step:4,title:'El brillo del molino',icon:'🏮',
    text:'{{A:Mía}} deja el farol en lo alto del molino. Desde allí, su luz se ve en todo el pueblo. Los vecinos levantan la vista y aplauden.',
    question:'¿Por qué lo ven los vecinos de todo el pueblo?',answers:['Porque está muy alto','Porque todos están dentro','Porque hace sol'],correct:0,
    hint:'Busca en qué parte del molino deja el farol.',evidence:0,ending:'El pueblo entero vio la luz del molino.'},
  plaza:{step:4,title:'La fiesta de las sombras',icon:'🎉',
    text:'{{A:Mía}} deja el farol en el centro de la plaza. Los amigos ponen las manos delante de la luz y hacen un conejo de sombra en la pared.',
    question:'¿Con qué hacen el conejo de sombra?',answers:['Con papel','Con las manos','Con una cuerda'],correct:1,
    hint:'Busca qué ponen delante de la luz.',evidence:1,ending:'La fiesta acabó con un teatro de sombras.'}
};
export const lanternStory={
  id:'lantern', title:'El farol perdido', icon:'🏮', level:2, total:5,
  end:'¡Encontraste el farol!',nodes:lanternNodes
};
export function beginLantern(story=lanternStory) {
  return {node:'start',phase:'reading',marks:Array(story.total).fill('pending'),trail:['start']};
}
export function usableLantern(state,story=lanternStory) {
  return state&&Object.hasOwn(story.nodes,state.node)&&
    ['reading','result','choice','finished'].includes(state.phase)&&
    Array.isArray(state.marks)&&state.marks.length===story.total&&
    state.marks.every(mark=>['pending','correct','skip'].includes(mark))&&
    (state.phase!=='choice'||!!story.nodes[state.node].choices);
}
const matchingPreview=(preview,route)=>preview?.route===route?.id?preview?.state:null;
export function hasLanternToResume(entry,profile,route) {
  const saved=route?matchingPreview(profile.branchPreviews?.[entry.id],route):profile[entry.saveKey];
  return Boolean(usableLantern(saved,entry.story)&&saved.phase!=='finished'&&
    (saved.node!=='start'||saved.phase!=='reading'||saved.questionOpen||saved.hint||
      saved.pendingCorrect||Number.isInteger(saved.retry)||saved.marks.some(mark=>mark!=='pending')));
}
export function personalizeStory(story,cast) {
  const resolve=characterResolver(cast,characterDefaults(Object.values(story.nodes)));
  return {...story,nodes:Object.fromEntries(Object.entries(story.nodes).map(([id,node])=>[id,localizeCharacters(node,resolve)]))};
}
export function lanternAllowed(settings={},story=lanternStory) {
  const avoid=String(settings.avoid??'').trim().toLocaleLowerCase('es');
  return Object.values(personalizeStory(story).nodes).every(node=>countWords(node.text)<=(settings.maxWords??100)&&
    (!avoid||!node.text.toLocaleLowerCase('es').includes(avoid)));
}
export function nextLantern(state,choice,story=lanternStory) {
  if(!usableLantern(state,story))return null;
  const node=story.nodes[state.node];
  const move=node=>({...state,node,phase:'reading',hint:false,retry:null,vote:null,questionOpen:false,pendingCorrect:false,trail:state.trail?[...state.trail,node]:undefined});
  if(state.phase==='choice') {
    if(!node.choices.some(([key])=>key===choice))return null;
    return move(choice);
  }
  if(state.phase!=='result')return null;
  if(node.choices)return {...state,phase:'choice'};
  if(node.next)return move(node.next);
  return {...state,phase:'finished'};
}
export function playLantern(root,shell,home,profile,save,log,story=lanternStory,{route,map=home,reopen=false}={}) {
  story=personalizeStory(story,profile.cast);
  const privateWords=privateCharacterWords(profile.cast);
  const {id,total}=story;
  if(!lanternAllowed(profile.settings,story)) {
    shell('<section class="panel"><h2>Este cuento no encaja con los filtros de Familia</h2><p>Puedes ajustar el límite de palabras o elegir otra lectura.</p><button class="'+buttonClass('secondary')+'" id="branch-home">← Inicio</button></section>');
    root.querySelector('#branch-home').onclick=home;return;
  }
  const savedPreview=route?matchingPreview(profile.branchPreviews?.[id],route):null;
  const savedState=usableLantern(savedPreview,story)?savedPreview:null;
  let preview=route?(savedState&&(reopen||savedState.phase!=='finished')?savedState:beginLantern(story)):null;
  if(preview){
    profile.branchPreviews??={};
    profile.branchPreviews[id]={route:route.id,state:preview};save();
  }
  if(!preview&&(!usableLantern(profile[id],story)||(!reopen&&profile[id].phase==='finished'))) {
    profile[id]=beginLantern(story);save();
  }
  const state=()=>preview??profile[id];
  function change(newState,kind,details={}) {
    if(preview){preview=newState;profile.branchPreviews[id].state=preview;}else profile[id]=newState;
    if(kind)log(kind,details);else save();
  }
  function frame(html,playing=true,onLeave) {
    shell('<div class="branch-game">'+html+'</div>',playing?id:null,true,{onLeave});
    root.querySelector('h2')?.focus({preventScroll:true});
  }
  function advance(choice) {
    const next=nextLantern(state(),choice,story);
    if(!next)return;
    const finished=next.phase==='finished'&&next.marks.includes('correct');
    change(next,finished?id+'.completed':undefined);
    if(next.phase==='finished'&&next.trail)log(id+'.routeFinished',{route:next.trail.join('/')});
    render();
  }
  function render() {
    const current=state();
    const node=story.nodes[current.node];
    const track='<div id="branch-steps">'+stepsMarkup(current.marks,current.phase==='finished'?-1:node.step,'Capítulo')+'</div>';
    const icon='<span aria-hidden="true" class="branch-icon">'+node.icon+'</span>';
    if(current.phase==='finished') {
      frame('<section class="panel branch-scene">'+icon+'<h2 class="ui-focus-target" tabindex="-1">'+story.end+'</h2>'+readingLevelBadge(story.level)+'<p>'+node.ending+'</p>'+track+'<div class="row"><button class="'+buttonClass('secondary')+'" id="branch-home">← Inicio</button><button id="branch-map" class="'+buttonClass('primary')+'">Ver mapa de historias</button></div></section>',false);
      root.querySelector('#branch-home').onclick=home;
      root.querySelector('#branch-map').onclick=map;
      return;
    }
    const intro=readingRunMeta('<span>'+story.icon+' '+story.title+' · Capítulo '+(node.step+1)+' de '+total+'</span>',story.level)+track;
    if(current.phase==='choice') {
      const selected=route?.chapters[node.step+1];
      const choices=selected?node.choices.filter(([key])=>key===selected):node.choices;
      frame(intro+'<section class="panel branch-scene">'+icon+'<h2 class="ui-focus-target" tabindex="-1">'+(selected?'Tu camino elegido':'¿Por dónde sigues?')+'</h2><div class="answers">'+choices.map(([id,emoji,label])=>'<button class="'+buttonClass('tonal','large','reading','start','raised')+'" data-branch-choice="'+id+'"><span aria-hidden="true">'+emoji+'</span> '+label+'</button>').join('')+'</div></section>');
      root.querySelectorAll('[data-branch-choice]').forEach(button=>button.onclick=()=>advance(button.dataset.branchChoice));
      return;
    }
    if(current.phase==='result') {
      frame(intro+'<section class="panel branch-scene">'+icon+'<h2 class="ui-focus-target" tabindex="-1">'+node.title+'</h2><p>Tu capítulo está guardado.</p><button id="branch-continue" class="'+buttonClass('primary')+'">Continuar cuento →</button></section>');
      root.querySelector('#branch-continue').onclick=()=>advance();
      if(current.marks[node.step]==='correct')showCorrect(true);
      return;
    }
    const quiz=questionGateMarkup({question:node.question,answers:node.answers,hintId:'branch-show-hint'});
    let readingTimer, assisted=false;
    frame(intro+'<div class="branch-heading">'+icon+'<h2 class="ui-focus-target" tabindex="-1">'+node.title+'</h2></div><article class="ui-focus-target story" id="branch-story" tabindex="-1"></article>'+readingHintMarkup('branch-hint')+quiz,true,()=>readingTimer?.cancel());
    const revealed=current.questionOpen===true||current.pendingCorrect===true||Number.isInteger(current.retry);
    const gate=bindQuestionGate(root,{revealed,
      onChange:open=>{logReadingTime(log,readingTimer,id,node.text,story.level,assisted);change({...state(),questionOpen:open});}});
    const article=root.querySelector('#branch-story');
    enableWordAudio(article,node.text,()=>{assisted=true;},profile.reading,privateWords);
    if(!revealed)readingTimer=visibleReadingClock(root.ownerDocument);
    function hint() {
      change({...state(),hint:true},id+'.hint',{chapter:current.node});
      showReadingHint(root.querySelector('#branch-hint'),node.hint,{article,evidence:node.evidence});
    }
    function finish(mark) {
      const credited=state().marks[node.step]==='correct';
      const marks=[...state().marks];
      marks[node.step]=mark;
      const correct=mark==='correct';
      change({...state(),marks,phase:'result',retry:null,pendingCorrect:false},credited?undefined:correct?id+'.chapter':id+'.skipped',
        correct?{chapter:current.node,words:countWords(node.text)}:{chapter:current.node});
    }
    if(current.hint)showReadingHint(root.querySelector('#branch-hint'),node.hint,{article,evidence:node.evidence,focus:false});
    root.querySelector('#branch-show-hint').onclick=hint;
    function retry(index,silent=false) {
      const marks=[...state().marks];if(marks[node.step]!=='correct')marks[node.step]='retry';
      root.querySelector('#branch-steps').innerHTML=stepsMarkup(marks,node.step,'Capítulo');
      const dismiss=()=>change({...state(),retry:null});
      answerDialog(root,{silent,message:'Vuelve a mirar el texto o sigue con el cuento.',
        onRetry:()=>{dismiss();gate.answers[index]?.focus();},onHint:()=>{dismiss();hint();},
        onNext:state().marks[node.step]==='correct'?undefined:()=>{finish('skip');advance();}});
    }
    gate.answers.forEach((button,index)=>button.onclick=()=>{
      if(!gate.isOpen()||state().phase!=='reading'||root.querySelector('.answer-dialog'))return;
      stopReading();
      const correct=index===node.correct;
      if(correct) {
        change({...state(),pendingCorrect:true,retry:null});
        showCorrect();
        return;
      }
      change({...state(),retry:index});retry(index);
    });
    if(current.pendingCorrect)showCorrect(true);
    else if(Number.isInteger(current.retry)&&gate.answers[current.retry])retry(current.retry,true);
    function showCorrect(silent=false) {
      answerDialog(root,{correct:true,silent,message:'Encontraste la respuesta.',next:node.ending?'Ver el final':node.choices?'Elegir un camino':'Siguiente capítulo',
        initialVote:state().vote??null,onVoteChange:vote=>change({...state(),vote}),
        onRetry:()=>{
          const fromSavedResult=state().phase==='result';
          change({...state(),phase:'reading',questionOpen:false,pendingCorrect:false,retry:null,vote:null});
          if(fromSavedResult)render();else gate.reset();
        },
        onNext:vote=>{
          if(state().phase!=='result')finish('correct');
          if(vote!==null)log(id+'.feedback',{chapter:current.node,value:vote});
          advance();
        }});
    }
  }
  render();
}
