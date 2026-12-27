import {curiosities,curiosityGame} from './curiosity-content.js';
import {practiceEligible} from './catalog.js';
import {illustratedActive,playIllustratedStory} from './illustrated-story.js';
import {freshIllustratedStory,illustratedState} from './illustrated-state.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
import {openReviewPage,reviewPageMarkup,reviewNote} from './review-dialog.js';
import {curiosityReviewPath} from './navigation.js';
import {illustratedReviewMarkup,storyArt} from './story-pages.js';
import {chooseCuriosity,curiosityDifficulty} from './curiosity-difficulty.js';

export const curiosityReviewControl={id:'curiosity-review',label:'Ver todas las curiosidades',icon:'📚',page:true};
export function curiosityReviewMarkup(cards=curiosities){
  return illustratedReviewMarkup(curiosityGame,cards,{heading:page=>page.title,source:true,compact:true,metadata:page=>{const {level,words}=curiosityDifficulty(page);return page.topic+' · Nivel '+level+' · '+words+' palabras';}});
}

const reviewTitle='Curiosidades con respuestas';
const reviewIds={titleId:'curiosity-review-title',backId:'curiosity-review-back'};
const scienceTopics=new Set(['Ciencia','Física','Química']);
export function curiosityCatalogueCards(topic='all',cards=curiosities){
  return topic==='all'?cards:topic==='science'?cards.filter(card=>scienceTopics.has(card.topic)):
    cards.filter(card=>card.topic===topic);
}
const catalogueTopics=()=>[...new Set(curiosities.map(card=>card.topic))].sort((a,b)=>a.localeCompare(b,'es'));
const reviewBody=()=>reviewNote()+
  '<div class="curiosity-topic-control"><label for="curiosity-topic">Tema</label><select id="curiosity-topic">'+
  '<option value="all">Todos</option><option value="science">Ciencia, física y química</option>'+
  catalogueTopics().map(topic=>'<option value="'+esc(topic)+'">'+esc(topic)+'</option>').join('')+
  '</select></div><p class="muted" id="curiosity-count" aria-live="polite">'+curiosities.length+' curiosidades. Toca una para ver el texto y la respuesta.</p>'+
  '<div id="curiosity-list">'+curiosityReviewMarkup()+'</div>';
export const curiosityReviewPageMarkup=()=>reviewPageMarkup(reviewTitle,reviewBody(),reviewIds);
export function bindCuriosityReviewFilter(root){
  const control=root.querySelector('#curiosity-topic'),list=root.querySelector('#curiosity-list'),count=root.querySelector('#curiosity-count');
  if(!control||!list||!count)return;
  control.onchange=()=>{
    const cards=curiosityCatalogueCards(control.value);
    count.textContent=cards.length+(cards.length===1?' curiosidad.':' curiosidades.')+' Toca una para ver el texto y la respuesta.';
    list.innerHTML=curiosityReviewMarkup(cards);
  };
}
export function openCuriosityReview(root,opener,onDismiss=()=>{}){
  const origin=location.hash.startsWith('#curiosidades')?'curiosidades':'familia';
  const dispose=openReviewPage(root,opener,{path:curiosityReviewPath(origin),title:reviewTitle,body:reviewBody(),...reviewIds,onDismiss});
  bindCuriosityReviewFilter(root);return dispose;
}

const eligibleCards=profile=>curiosities.filter(card=>practiceEligible(card,profile.settings));
const levelChoices=[['1','Nivel 1 · Fácil'],['2','Nivel 2 · Intermedio'],['3','Nivel 3 · Avanzado'],['all','Todos los niveles']];
export const preferredCuriosityLevel=profile=>levelChoices.some(([id])=>id===profile.curiosityOptions?.level)?profile.curiosityOptions.level:'1';
export const curiosityLevelCards=(cards,level)=>level==='all'?cards:cards.filter(card=>curiosityDifficulty(card).level===Number(level));
const selectedCards=profile=>curiosityLevelCards(eligibleCards(profile),preferredCuriosityLevel(profile));
const entryFor=card=>({...curiosityGame,level:curiosityDifficulty(card).level,chapters:[card]});
const validSeen=seen=>Array.isArray(seen)?[...new Set(seen.filter(id=>curiosities.some(card=>card.id===id)))]:[];

// The shuffle bag is separate from the lifetime discoveries displayed in the index.
export function completedCuriosities(profile={}){
  return new Set(validSeen([
    ...validSeen(profile.curiosityDeck?.seen),
    ...validSeen(profile.curiosityDeck?.discovered),
    ...(profile.events??[]).filter(e=>e.type==='curiosidades.chapter'||e.type==='curiosidades.outcome').map(e=>e.chapter)
  ]));
}
function curiosityPool(cards,deck={}){
  deck??={};
  let seen=validSeen(deck.seen),remaining=cards.filter(card=>!seen.includes(card.id));
  if(!remaining.length){
    seen=seen.filter(id=>!cards.some(card=>card.id===id));
    remaining=cards.filter(card=>card.id!==deck.current);
    if(!remaining.length)remaining=cards;
  }
  return {seen,remaining};
}
export function nextCuriosity(cards,deck={},random=Math.random,profile={}){
  const {seen,remaining}=curiosityPool(cards,deck);
  const card=chooseCuriosity(remaining,profile,random);
  return card?{current:card.id,seen,hadMiss:false}:null;
}
export function suggestedCuriosities(cards,profile={},random=Math.random){
  let {remaining}=curiosityPool(cards,profile.curiosityDeck);
  const result=[];
  while(remaining.length&&result.length<3){
    const card=chooseCuriosity(remaining,profile,random);
    result.push(card);
    remaining=remaining.filter(other=>other.id!==card.id);
  }
  return result;
}
function discoveryTiles(cards,profile){
  const completed=completedCuriosities(profile);
  return '<div class="curiosity-tiles">'+cards.map(card=>{
    const {src}=storyArt(curiosityGame,card),done=completed.has(card.id);
    return '<button type="button" class="'+buttonClass('secondary','block','start','photo')+
      '" data-curiosity="'+esc(card.id)+'" aria-label="'+esc(card.title+(done?', descubierta':''))+'">'+
      '<img src="'+esc(src)+'"'+(card.artTone?' data-art-tone="'+esc(card.artTone)+'"':'')+' alt="" loading="lazy"><span class="ui-photo-label">'+esc(card.title)+'</span>'+
      (done?'<span class="ui-photo-mark" aria-hidden="true">✅</span>':'')+'</button>';
  }).join('')+'</div>';
}
export function curiosityRecommendationsMarkup(cards,profile,{active=false}={}){
  if(!cards.length)return '<p>No hay curiosidades de este nivel compatibles con los filtros de Familia.</p>';
  return '<section class="curiosity-recommendations"><button type="button" class="'+buttonClass('primary','large','block')+'" id="curiosity-start">'+
    (active?'Continuar curiosidad':'🎲 Curiosidad al azar')+'</button><h3>Elige una curiosidad</h3>'+
    discoveryTiles(suggestedCuriosities(cards,profile),profile)+'</section>';
}
function bindCuriosityChoices(root,choose){
  root.querySelector('#curiosity-start')?.addEventListener('click',()=>choose());
  root.querySelectorAll('[data-curiosity]').forEach(button=>button.onclick=()=>choose(button.dataset.curiosity));
}
function currentProgress(profile,cards){
  const card=cards.find(card=>card.id===profile.curiosityDeck?.current);
  return {card,progress:card?illustratedState(entryFor(card),profile[curiosityGame.saveKey]):null};
}
export function curiosityActive(_entry,profile){
  const {card}=currentProgress(profile,eligibleCards(profile));
  return Boolean(card&&illustratedActive(entryFor(card),profile));
}

// Only an explicit selection changes the deck; opening the catalogue is read-only.
function prepareCuriosity(profile,save,id){
  const cards=selectedCards(profile),deck=profile.curiosityDeck??{};
  const {card,progress}=currentProgress(profile,cards);
  if(card&&progress.phase!=='done'&&(!id||card.id===id))return true;
  const chosen=id?cards.find(candidate=>candidate.id===id):null;
  if(id&&!chosen)return false;
  const selection=chosen?{current:chosen.id,seen:curiosityPool(cards,deck).seen,hadMiss:false}:nextCuriosity(cards,deck,Math.random,profile);
  if(!selection)return false;
  profile.curiosityDeck={...selection,finished:false,discovered:[...completedCuriosities(profile)]};
  profile[curiosityGame.saveKey]=freshIllustratedStory();
  save();
  return true;
}
export function openCuriosityCatalogue(root,shell,profile,save,{openReader}){
  const choose=id=>{if(prepareCuriosity(profile,save,id))openReader();};
  shell('<section class="illustrated-story curiosity-catalogue-view"><h2>Un mundo de curiosidades</h2>'+
    '<div class="curiosity-topic-control"><label for="curiosity-level">Nivel</label><select id="curiosity-level">'+
    levelChoices.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('')+
    '</select></div><div id="curiosity-level-content"></div></section>',null,true,{showRestart:false});
  const select=root.querySelector('#curiosity-level'),content=root.querySelector('#curiosity-level-content');
  select.value=preferredCuriosityLevel(profile);
  function draw(){
    const cards=selectedCards(profile),completed=completedCuriosities(profile);
    const {card,progress}=currentProgress(profile,cards);
    const active=Boolean(card&&progress.phase!=='done');
    content.innerHTML=curiosityRecommendationsMarkup(cards,profile,{active})+(cards.length?'<h3>'+(select.value==='all'?'Todas las curiosidades':'Curiosidades del nivel '+select.value)+'</h3>'+
      '<p class="muted" id="curiosity-progress">'+cards.filter(card=>completed.has(card.id)).length+' de '+cards.length+' descubiertas</p>'+
      '<div id="curiosity-catalogue">'+discoveryTiles(cards,profile)+'</div>':'');
    bindCuriosityChoices(content,choose);
  }
  select.addEventListener('change',()=>{
    profile.curiosityOptions={...profile.curiosityOptions,level:select.value};save();draw();
  });
  // An old in-progress reading can be resumed by selecting its level (or all).
  // Do not change the stored checkpoint until a new reading is actually chosen.
  draw();
}

export function playCuriosity(root,shell,profile,save,log,{next,home,pausePlay}={}){
  const cards=eligibleCards(profile);
  const {card,progress}=currentProgress(profile,cards);
  if(!card){home();return;}
  if(progress?.phase==='reading'&&typeof profile.curiosityDeck.hadMiss!=='boolean'){
    profile.curiosityDeck.hadMiss=false;save();
  }
  const entry=entryFor(card);
  playIllustratedStory(root,shell,profile,save,log,entry,{
    reopen:true,map:home,pausePlay,independent:{
      review:curiosityReviewControl,openReview:openCuriosityReview,
      title:card.title,preview:true,
      nextMarkup:()=>curiosityRecommendationsMarkup(selectedCards(profile),profile),
      bindNext:()=>bindCuriosityChoices(root,id=>{if(prepareCuriosity(profile,save,id))next();}),
      mistake:()=>{
        const current=profile.curiosityDeck;
        if(current?.current===card.id&&!current.hadMiss){current.hadMiss=true;save();}
      },
      completed:()=>{
        const current=profile.curiosityDeck;
        if(current?.current!==card.id||current.finished===true||
          current.finished===undefined&&validSeen(current.seen).includes(card.id))return;
        profile.curiosityDeck={...current,finished:true,seen:[...new Set([...validSeen(current.seen),card.id])],
          discovered:[...new Set([...completedCuriosities(profile),card.id])]};
        if(typeof current.hadMiss==='boolean')log('curiosidades.outcome',{chapter:card.id,firstTry:!current.hadMiss});
        else save();
      },
      source:card.source
    }
  });
}
