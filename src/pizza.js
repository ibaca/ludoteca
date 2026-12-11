import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {buttonClass} from './ui.js';
import {readingLevelBadge,readingRunMeta} from './reading-level.js';
import {questionGateMarkup,bindQuestionGate} from './question-gate.js';
import {characterResolver,localizeCharacters,privateCharacterWords} from './character-names.js';
import {readingHintMarkup,showReadingHint} from './reading-cue.js';
import {enableWordAudio, stopReading} from './word-audio.js';
import {answerDialog, stepsMarkup} from './answer-ui.js';
import {countWords} from './metrics.js';
const shapes = { round: 'redonda', heart: 'con forma de corazón' };
const toppings = { olive: ['aceitunas','🫒'], mushroom: ['champiñones','🍄'] };

const steps = [
  ['El reto de la merienda', 'En el pueblo hay una fiesta. {{A:Sol}} abre su puesto. Cuenta a {{C:Ariel}} que quiere hacer una pizza para sus amigos.', '¿Para quién es la pizza?', ['Para sus vecinos mayores', 'Para sus amigos', 'Para su gato'], 1, 'Lee las últimas tres palabras.', '🧺', 'La cesta está lista.', 2],
  ['Una masa especial', p => '{{A:Sol}} pone harina en la mesa. Estira la masa con un rodillo hasta que queda '+shapes[p.shape]+'.', '¿Qué usa {{A:Sol}} para estirar la masa?', ['Una cuchara', 'Un plato', 'Un rodillo'], 2, 'Busca lo que aparece después de «con un».', '🥣', 'La masa toma forma.', 1],
  ['Salsa roja', '{{A:Sol}} pone tomate sobre la masa. Mueve la cuchara despacio. Deja un borde sin tomate para poder coger un trozo.', '¿Qué queda sin tomate?', ['El borde', 'El centro', 'Toda la masa'], 0, 'Vuelve a leer la última frase.', '🍅', 'La masa ya tiene tomate.', 2],
  ['Tu ingrediente secreto', p => 'Primero, {{A:Sol}} cubre la salsa con queso. Después añade '+toppings[p.topping][0]+'. Guarda un trozo para {{B:Leo}}.', '¿Qué pone {{A:Sol}} justo antes del ingrediente secreto?', ['Harina', 'Queso', 'Pan'], 1, 'Busca lo que pone primero en este capítulo.', '🧀', '¡Ya se ve tu ingrediente!', 0],
  ['El horno', 'Una persona mayor mete la pizza en el horno. {{A:Sol}} espera fuera. Cuando huele a pan, suena la campana.', '¿Qué suena al final?', ['Un teléfono', 'Un reloj', 'La campana'], 2, 'Lee lo que pasa justo después de «huele a pan».', '✨', '¡La pizza sale dorada!', 2],
  ['Una sorpresa en la mesa', '{{A:Sol}} lleva la pizza a la mesa. {{B:Leo}} no ha llegado, así que le deja su trozo en un plato. Luego llama a sus amigos.', '¿Por qué deja un trozo en un plato?', ['Para {{B:Leo}}, que aún no ha llegado', 'Para tirarlo después', 'Porque se ha caído al suelo'], 0, 'Piensa en quién falta en la mesa.', '🍽️', '¡La merienda está servida!', 1]
];

export const total = steps.length;
export const pizzaLevel=2;
export const pizzaTitles=steps.map(([title])=>title);
const shapeOptions=[['round','Redonda'],['heart','Corazón']];
const toppingOptions=[['olive','Aceitunas'],['mushroom','Champiñones']];
export const pizzaRoutes=shapeOptions.flatMap(([shape,shapeLabel])=>toppingOptions.map(([topping,toppingLabel])=>({
  id:shape+'/'+topping, shape, topping, label:shapeLabel+' · '+toppingLabel
})));
const pizzaNames=cast=>characterResolver(cast,{A:'Sol',B:'Leo',C:'Ariel'});
export function chapter(index, pick, cast) {
  const [title, body, question, answers, correct, hint, icon, reveal,evidence] = steps[index];
  return localizeCharacters({title, body: typeof body === 'function' ? body(pick) : body, question, answers, correct, hint, icon, reveal,evidence},pizzaNames(cast));
}

export function progress(index, pick) {
  return {
    shape: index >= 2 ? pick.shape : null,
    sauce: index >= 3,
    topping: index >= 4 ? toppings[pick.topping][1] : null,
    baked: index >= 5,
    served: index >= 6
  };
}

export function allowed(settings,cast) {
  const avoid = String(settings.avoid || '').trim().toLocaleLowerCase('es');
  return ['round','heart'].every(shape => ['olive','mushroom'].every(topping =>
    steps.every((_, index) => {
      const body = chapter(index, {shape,topping},cast).body;
      return body.trim().split(/\s+/).length <= settings.maxWords &&
        (!avoid || !body.toLocaleLowerCase('es').includes(avoid));
    })
  ));
}

const heart = '<path d="M100 178C87 166 20 123 20 68C20 24 72 13 100 48C128 13 180 24 180 68C180 123 113 166 100 178Z"';
function visual(index, pick, message) {
  const p = progress(index, pick);
  const title = p.served ? 'Pizza servida' : p.baked ? 'Pizza dorada' : p.topping ? 'Pizza con queso y el ingrediente elegido' : p.sauce ? 'Masa con tomate' : p.shape ? 'Masa estirada' : 'Cesta de ingredientes';
  const base = (fill, stroke) => (p.shape === 'heart' ? heart : '<circle cx="100" cy="100" r="77"')+' fill="'+fill+'" stroke="'+stroke+'" stroke-width="8"/>';
  const svg = p.shape ? '<svg aria-hidden="true" viewBox="0 0 200 200">'+base(p.sauce?'#c73c2b':'#f8dd98',p.baked?'#aa581c':'#d99b4d')+(p.topping?'<text x="100" y="76" text-anchor="middle" font-size="27">🧀 '+p.topping+'</text><text x="100" y="112" text-anchor="middle" font-size="27">'+p.topping+' 🧀</text>':'')+(p.baked?'<text x="100" y="145" text-anchor="middle" font-size="21">✨</text>':'')+'</svg>' : '<span aria-hidden="true" class="pizza-basket">🧺</span>';
  return '<figure class="pizza-visual" aria-label="'+title+'">'+svg+'<figcaption>'+(message||title)+'</figcaption></figure>';
}

export function validPizzaSave(value) {
  if(!value||!Number.isInteger(value.index)||value.index<0||value.index>total||
    !Array.isArray(value.results)||value.results.length!==total||
    !value.results.every(mark=>['pending','correct','retry','skip'].includes(mark))||
    !value.pick||typeof value.pick!=='object')return false;
  const {shape,topping}=value.pick;
  return (shape===undefined||Object.hasOwn(shapes,shape))&&(topping===undefined||Object.hasOwn(toppings,topping))&&
    (value.index<=1||Boolean(shape))&&(value.index<=3||Boolean(topping));
}

const pizzaCheckpoint=(profile,key,route)=>route?
  (profile?.pizzaPreview?.route===route.id?profile.pizzaPreview.state:null):profile?.[key];
export function hasPizzaToResume(entry,profile,route) {
  const saved=pizzaCheckpoint(profile,entry.saveKey,route);
  return Boolean(validPizzaSave(saved)&&saved.index<total&&
    (saved.index>0||saved.questionOpen||saved.hintShown||saved.pendingCorrect||
      Number.isInteger(saved.retryIndex)||saved.results.some(mark=>mark!=='pending')));
}
export function playPizza(root, shell, home, settings, log=()=>{}, reading, cast, {route,map=home,reopen=false,profile,save=()=>{}}={}) {
  const playable=allowed(settings,cast);
  const privateWords=privateCharacterWords(cast);
  const previous=pizzaCheckpoint(profile,'pizzaGame',route);
  const saved=validPizzaSave(previous)&&(reopen||previous.index<total)?previous:null;
  let index=saved?.index??0, hintShown=saved?.hintShown===true;
  let retryIndex=saved?.retryIndex??null, vote=saved?.vote??null;
  let questionOpen=saved?.questionOpen===true,pendingCorrect=saved?.pendingCorrect===true,replay=saved?.replay===true;
  const pick=saved?{...saved.pick}:route?{shape:route.shape,topping:route.topping}:{};
  const results=saved?[...saved.results]:Array(total).fill('pending');
  function persist(){
    if(!profile)return;
    const state={index,pick,results,hintShown,retryIndex,vote,questionOpen,pendingCorrect,replay};
    if(route)profile.pizzaPreview={route:route.id,state};else profile.pizzaGame=state;
    save();
  }
  const button = (id, action) => root.querySelector('#'+id).addEventListener('click',action);
  const frame = (html,onLeave) => {
    shell('<div class="pizza-game">'+html+'</div>',playable&&index<total?'pizza':null,true,{onLeave});
    root.querySelector('h2')?.focus({preventScroll:true});
  };

  function render() {
    persist();
    if (index === total) {
      frame('<h2 class="ui-focus-target" tabindex="-1">¡La pizza está lista!</h2>'+readingLevelBadge(pizzaLevel)+'<p>'+pizzaNames(cast)('Has llegado al final. {{B:Leo}} llega, sonríe y prueba su trozo.')+'</p>'+stepsMarkup(results,-1,'Capítulo')+''+visual(index,pick)+'<div class="row"><button class="'+buttonClass('secondary')+'" id="pizza-back">← Inicio</button><button class="'+buttonClass('primary')+'" id="pizza-map">Ver mapa de historias</button></div>');
      button('pizza-back',home);
      button('pizza-map',map);
      return;
    }
    const choice = index === 1 && !pick.shape ? ['shape','¿Qué forma le das a la masa?', shapeOptions] : index === 3 && !pick.topping ? ['topping','¿Cuál será tu ingrediente secreto?', toppingOptions] : null;
    const label='Capítulo '+(index+1)+' de '+total;
    const bar=readingRunMeta('<span>'+label+'</span>',pizzaLevel)+'<div id="pizza-steps">'+stepsMarkup(results,index,'Capítulo')+'</div>';
    if (choice) {
      const [key,title,options]=choice;
      frame(bar+'<h2 class="ui-focus-target" tabindex="-1">'+title+'</h2>'+visual(index,pick)+'<div class="answers">'+options.map(([id,text])=>'<button class="'+buttonClass('tonal','large','reading','start','raised')+'" id="pizza-'+id+'">'+text+'</button>').join('')+'</div>');
      for (const [id] of options) button('pizza-'+id, () => { pick[key]=id; render(); });
      return;
    }
    const c=chapter(index,pick,cast);
    const credited=results[index]==='correct';
    let closed=pendingCorrect||(credited&&!replay);
    const quiz=questionGateMarkup({question:c.question,answers:c.answers,hintId:'pizza-hint'});
    let readingTimer, assisted=false;
    frame(bar+'<h2 class="ui-focus-target" tabindex="-1">'+c.title+'</h2><div id="pizza-image">'+visual(index,pick)+'</div><article class="ui-focus-target story" id="pizza-story" tabindex="-1">'+c.body+'</article>'+readingHintMarkup('pizza-feedback')+quiz,()=>readingTimer?.cancel());
    const revealed=questionOpen||closed||Number.isInteger(retryIndex);
    const gate=bindQuestionGate(root,{revealed,
      onChange:open=>{logReadingTime(log,readingTimer,'pizza',c.body,pizzaLevel,assisted);questionOpen=open;persist();}});
    const article=root.querySelector('#pizza-story');
    enableWordAudio(article,c.body,()=>{assisted=true;},reading,privateWords);
    if(!revealed)readingTimer=visibleReadingClock(root.ownerDocument);
    function mark(value) {
      results[index]=value;persist();
      root.querySelector('#pizza-steps').innerHTML=stepsMarkup(results,index,'Capítulo');
    }
    function advance() {
      index++;hintShown=false;retryIndex=null;vote=null;questionOpen=false;pendingCorrect=false;replay=false;persist();
      if(index===total) {
        if(results.includes('correct'))log('pizza.completed');
        log('pizza.routeFinished',{route:pick.shape+'/'+pick.topping});
      }
      render();
    }
    function showHint() {
      if(closed)return;
      hintShown=true;persist();
      log('pizza.hint',{chapter:index+1});
      showReadingHint(root.querySelector('#pizza-feedback'),c.hint,{article,evidence:c.evidence});
    }
    gate.answers.forEach((answer,choiceIndex)=>answer.onclick=()=>{
      if(!gate.isOpen()||closed||root.querySelector('.answer-dialog'))return;
      stopReading();
      if(choiceIndex!==c.correct) {
        retryIndex=choiceIndex;if(!credited)mark('retry');else persist();showRetry();
        return;
      }
      closed=true;pendingCorrect=true;retryIndex=null;persist();showResult();
    });
    function showRetry(silent=false) {
      const retry=gate.answers[retryIndex];
      const dismiss=()=>{retryIndex=null;persist();};
      answerDialog(root,{silent,message:'Vuelve a leer o sigue con la aventura.',
        onRetry:()=>{dismiss();retry?.focus();},onHint:()=>{dismiss();showHint();},
        onNext:credited?undefined:()=>{closed=true;mark('skip');log('pizza.skipped',{chapter:index+1});advance();}});
    }
    function showResult(silent=false) {
      root.querySelector('#pizza-image').innerHTML=visual(index+1,pick,c.icon+' '+c.reveal);
      answerDialog(root,{correct:true,silent,message:c.reveal,next:index===total-1?'Servir la pizza':'Siguiente capítulo',
        initialVote:vote,onVoteChange:value=>{vote=value;persist();},
        onRetry:()=>{
          closed=false;pendingCorrect=false;replay=credited;questionOpen=false;retryIndex=null;vote=null;
          root.querySelector('#pizza-image').innerHTML=visual(index,pick);gate.reset();persist();
        },
        onNext:vote=>{
          if(!credited){mark('correct');log('pizza.chapter',{chapter:index+1,words:countWords(c.body)});}
          if(vote!==null)log('pizza.feedback',{chapter:index+1,value:vote});
          advance();
        }});
    }
    button('pizza-hint',showHint);
    if(hintShown)showReadingHint(root.querySelector('#pizza-feedback'),c.hint,{article,evidence:c.evidence,focus:false});
    if(closed)showResult(true);else if(Number.isInteger(retryIndex)&&gate.answers[retryIndex])showRetry(true);
  }
  if (!playable) {
    frame('<h2 class="ui-focus-target" tabindex="-1">La aventura no encaja con los filtros de Familia</h2><p>Puedes cambiar los filtros en Familia o elegir la práctica corta desde el inicio.</p><button class="'+buttonClass('secondary')+'" id="pizza-back">← Inicio</button>');
    button('pizza-back',home);
    return;
  }
  render();
}
