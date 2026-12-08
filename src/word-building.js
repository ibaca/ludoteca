import {logReadingTime,visibleReadingClock} from './reading-history.js';
import {buttonClass,phaseTrack} from './ui.js';
import {composeWordSet,wordBuildingSets} from './word-building-content.js';
import {effects} from './sounds.js';
import {playCelebration} from './celebration.js';
import {createSpeaker} from './word-audio.js';
import {renderReading} from './reading-format.js';

const wordBuildingWords=composeWordSet(wordBuildingSets[0]);
const byId=new Map(wordBuildingWords.map(word=>[word.id,word]));
const phases=['build','reveal','result'];
const esc=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalizeWord=text=>String(text).normalize('NFC').toLocaleLowerCase('es');

// IDs keep tile order deterministic across reloads. Tiles with the same text
// are still separate pieces, so a word can repeat a syllable.
export function buildTiles(word) {
  const tiles=[...word.chunks,...word.distractors];
  let seed=[...word.id].reduce((n,c)=>Math.imul(n,31)+c.codePointAt(0),1729)>>>0;
  for(let i=tiles.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=seed%(i+1);
    [tiles[i],tiles[j]]=[tiles[j],tiles[i]];
  }
  if(tiles.slice(0,word.chunks.length).every((part,i)=>part===word.chunks[i]))tiles.push(tiles.shift());
  return tiles;
}

function fresh(id=wordBuildingWords[0].id) {
  return {id,phase:'build',picked:[],clue:false};
}
function solution(picked,word,tiles) {
  return picked.length===word.chunks.length&&picked.every((index,i)=>tiles[index]===word.chunks[i]);
}
export function readWordBuilding(value) {
  const word=byId.get(value?.id);
  if(!word)return fresh();
  const tiles=buildTiles(word);
  if(!phases.includes(value.phase)||!Array.isArray(value.picked)||
    value.picked.length>word.chunks.length||new Set(value.picked).size!==value.picked.length||
    value.picked.some(index=>!Number.isInteger(index)||index<0||index>=tiles.length)||
    (value.phase!=='build'&&!solution(value.picked,word,tiles)))return fresh(word.id);
  return {id:word.id,phase:value.phase,picked:[...value.picked],clue:value.clue===true};
}

export function wordBuildingStep(state,action,value) {
  const word=byId.get(state.id), tiles=buildTiles(word);
  if(state.phase==='build'){
    if(action==='pick'&&Number.isInteger(value)&&value>=0&&value<tiles.length&&
      !state.picked.includes(value)&&state.picked.length<word.chunks.length)
      return {...state,picked:[...state.picked,value]};
    if(action==='undo'&&state.picked.length)return {...state,picked:state.picked.slice(0,-1)};
    if(action==='clue')return {...state,clue:!state.clue};
    if(action==='check'&&solution(state.picked,word,tiles))return {...state,phase:'reveal'};
  }
  if(state.phase==='reveal'&&action==='identify'&&normalizeWord(value)===normalizeWord(word.target))
    return {...state,phase:'result'};
  if(state.phase==='result'&&action==='next'){
    const next=wordBuildingWords[(wordBuildingWords.indexOf(word)+1)%wordBuildingWords.length];
    return fresh(next.id);
  }
  if(action==='restart')return fresh(state.id);
  return state;
}

export function shouldSpeakWord(state,activated,supported) {
  return activated===true&&supported===true&&state.phase==='build';
}
const games=new WeakMap();
export function playWordBuilding(root,shell,_home,profile,save,{speakOnEntry=false,log=()=>{}}={}) {
  games.get(root)?.();
  const reader=createSpeaker(globalThis.speechSynthesis,globalThis.SpeechSynthesisUtterance);
  const win=root.ownerDocument.defaultView;
  let state=readWordBuilding(profile.wordBuilding), frame, observer;
  const on=(selector,fn)=>root.querySelector(selector)?.addEventListener('click',fn);
  function cleanup() {
    reader.stop();
    observer?.disconnect();
    win?.removeEventListener('pagehide',stop);
    if(games.get(root)===cleanup)games.delete(root);
  }
  function stop(){reader.stop();}
  games.set(root,cleanup);
  win?.addEventListener('pagehide',stop);
  if(win?.MutationObserver) {
    observer=new win.MutationObserver(()=>{if(frame&&!root.contains(frame))cleanup();});
    observer.observe(root,{childList:true});
  }
  function apply(action,value) {
    const next=wordBuildingStep(state,action,value);
    if(next===state)return false;
    state=next;
    profile.wordBuilding=state;save();
    return true;
  }
  function announce(message) {
    const status=frame?.querySelector('.word-build-status');
    if(status&&root.contains(frame))status.textContent=message;
  }
  function say(word) {
    const status=frame?.querySelector('.word-build-audio-status');
    if(!status||!root.contains(frame))return;
    status.textContent='';
    reader.speak(word,{
      start:()=>{status.textContent='Escucha la palabra.';},
      finish:()=>{status.textContent='';},
      error:()=>{status.textContent='No se pudo oír. Usa el dibujo o pulsa «Pista».';
      }});
  }
  function speakStart(activated) {
    if(shouldSpeakWord(state,activated,reader.supported))say(byId.get(state.id).target);
  }
  function render(focus=true) {
    reader.stop();
    const word=byId.get(state.id);
    const titles=['Construye la palabra','Lee la frase','¡Palabra encontrada!'];
    const step=phases.indexOf(state.phase);
    const sound=reader.supported?'<button id="word-build-listen" type="button" class="'+buttonClass('tonal')+' word-build-listen" data-no-tap><span aria-hidden="true">🔊</span> Escuchar palabra</button>':'';
    const audioStatus='<p class="word-build-audio-status" role="status"></p>';
    const clue='<div class="word-build-clue"><span class="word-build-icon" role="img" aria-label="'+esc(word.clue)+'">'+esc(word.icon)+'</span>'+
      '<div class="ui-actions--pair word-build-utilities">'+sound+
      '<button id="word-build-clue-toggle" type="button" class="'+buttonClass('secondary')+' word-build-utility" aria-controls="word-build-clue-text" aria-expanded="'+state.clue+'">'+
      (state.clue?'Ocultar pista':'💡 Pista')+'</button></div></div>'+
      '<p id="word-build-clue-text" class="word-build-clue-text"'+(state.clue?'':' hidden')+'>'+esc(word.clue)+'</p>'+audioStatus;
    const tiles=buildTiles(word);
    const build='<p class="word-build-instruction">'+(reader.supported?'Escucha la palabra y toca las sílabas en orden.':'Mira el dibujo y toca las sílabas en orden.')+'</p>'+clue+
      '<div class="word-build-slots" role="group" aria-label="Piezas que has puesto">'+word.chunks.map((_,i)=>
        '<span class="word-build-slot" data-word-build-slot="'+i+'"></span>').join('')+'</div>'+
      '<div class="word-build-tiles" role="group" aria-label="Piezas para elegir">'+tiles.map((part,i)=>
        '<button type="button" class="'+buttonClass('tile','reading','square')+' word-build-tile" data-word-build-tile="'+i+'" aria-disabled="false">'+esc(part)+'</button>').join('')+'</div>'+
      '<div class="ui-actions--pair word-build-actions"><button class="'+buttonClass('secondary')+'" id="word-build-undo" type="button">↶ Deshacer</button>'+
      '<button id="word-build-check" type="button" data-result-sound class="'+buttonClass('primary')+'">Comprobar</button></div>';
    const phrase='<p class="word-build-target">'+esc(word.target)+'</p><p>'+
      (state.phase==='reveal'?'Toca la palabra que acabas de construir.':'Lee la frase una vez más.')+
      '</p><article class="story word-build-phrase" id="word-build-phrase"></article>'+sound+audioStatus+
      (state.phase==='result'?'<div class="ui-actions--pair word-build-actions"><button class="'+buttonClass('secondary')+'" id="word-build-repeat" type="button" data-no-tap>Repetir</button>'+
        '<button id="word-build-next" type="button" data-no-tap class="'+buttonClass('primary')+'">Otra palabra</button></div>':'');
    let readingTimer,assisted=false;
    shell('<section class="word-build">'+
      phaseTrack(['Construir','Leer','Encontrada'],step,'Pasos de la palabra')+
      '<h2 class="ui-focus-target" tabindex="-1">'+titles[step]+'</h2>'+(state.phase==='build'?build:phrase)+
      '<p class="word-build-status" role="status"></p></section>',null,true,{onLeave:()=>readingTimer?.cancel()});
    frame=root.querySelector('.word-build');
    if(focus)frame.querySelector('h2').focus({preventScroll:true});
    on('#word-build-listen',()=>{assisted=true;say(word.target);});
    if(state.phase==='build'){
      const slots=[...root.querySelectorAll('[data-word-build-slot]')];
      const choices=[...root.querySelectorAll('[data-word-build-tile]')];
      const undo=root.querySelector('#word-build-undo'),check=root.querySelector('#word-build-check');
      const clueToggle=root.querySelector('#word-build-clue-toggle'), clueText=root.querySelector('#word-build-clue-text');
      function update(){
        slots.forEach((slot,i)=>{
          const piece=tiles[state.picked[i]]??'';
          slot.textContent=piece;
          slot.classList.toggle('is-filled',Boolean(piece));
        });
        choices.forEach((button,i)=>button.setAttribute('aria-disabled',String(state.picked.includes(i)||state.picked.length===slots.length)));
        undo.disabled=!state.picked.length;
        check.disabled=state.picked.length!==slots.length;
        clueText.hidden=!state.clue;
        clueToggle.setAttribute('aria-expanded',String(state.clue));
        clueToggle.textContent=state.clue?'Ocultar pista':'💡 Pista';
      }
      choices.forEach((button,i)=>button.onclick=()=>{
        if(apply('pick',i)){update();announce('Pieza añadida: '+tiles[i]+'.');}
      });
      undo.onclick=()=>{if(apply('undo')){update();announce('Quitada la última pieza.');}};
      check.onclick=()=>{
        if(apply('check')){
          render();effects.play('correct');playCelebration(frame.querySelector('h2'));return;
        }
        announce('Prueba otro orden. Puedes quitar la última pieza.');
      };
      clueToggle.onclick=()=>{apply('clue');update();};
      update();
    } else {
      const phraseNode=root.querySelector('#word-build-phrase');
      renderReading(phraseNode,word.phrase,profile.reading,part=>{
        if(state.phase==='result')return;
        const button=phraseNode.ownerDocument.createElement('button');
        button.type='button';
        button.className=buttonClass('tonal','reading','compact')+' word-build-phrase-word';
        button.onclick=()=>{
          if(apply('identify',part)){
            logReadingTime(log,readingTimer,'words',word.phrase,undefined,assisted);
            render();effects.play('correct');playCelebration(frame.querySelector('h2'));return;
          }
          announce('Busca otra palabra. La que has construido es «'+word.target+'».');
        };
        return button;
      });
      if(state.phase==='reveal')readingTimer=visibleReadingClock(root.ownerDocument);
      on('#word-build-next',()=>{if(apply('next')){render();speakStart(true);}});
      on('#word-build-repeat',()=>{if(apply('restart')){render();speakStart(true);}});
    }
  }
  render();
  speakStart(speakOnEntry);
}
