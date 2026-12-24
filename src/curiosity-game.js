import {curiosities,curiosityGame} from './curiosity-content.js';
import {practiceEligible} from './catalog.js';
import {illustratedActive,playIllustratedStory} from './illustrated-story.js';
import {freshIllustratedStory,illustratedState} from './illustrated-state.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
import {openReviewPage,reviewPageMarkup,reviewNote} from './review-dialog.js';
import {curiosityReviewPath} from './navigation.js';
import {illustratedReviewMarkup} from './story-pages.js';
import {readingRunHeader} from './reading-level.js';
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
  const origin=location.hash==='#curiosidades'?'curiosidades':'familia';
  const dispose=openReviewPage(root,opener,{path:curiosityReviewPath(origin),title:reviewTitle,body:reviewBody(),...reviewIds,onDismiss});
  bindCuriosityReviewFilter(root);return dispose;
}

const eligibleCards=profile=>curiosities.filter(card=>practiceEligible(card,profile.settings));
const entryFor=card=>({...curiosityGame,level:curiosityDifficulty(card).level,chapters:[card]});
const validSeen=seen=>Array.isArray(seen)?[...new Set(seen.filter(id=>curiosities.some(card=>card.id===id)))]:[];

// A per-profile shuffle bag. Complete each eligible fact before starting
// another cycle, and avoid an immediate repeat across cycles.
export function nextCuriosity(cards,deck={},random=Math.random,profile={}){
  let seen=validSeen(deck.seen),remaining=cards.filter(card=>!seen.includes(card.id));
  if(!remaining.length){
    seen=seen.filter(id=>!cards.some(card=>card.id===id));
    remaining=cards.filter(card=>card.id!==deck.current);
    if(!remaining.length)remaining=cards;
  }
  const card=chooseCuriosity(remaining,profile,random);
  return card?{current:card.id,seen,hadMiss:false}:null;
}

export function curiosityActive(_entry,profile){
  const card=eligibleCards(profile).find(card=>card.id===profile.curiosityDeck?.current);
  return Boolean(card&&illustratedActive(entryFor(card),profile));
}

export function playCuriosity(root,shell,profile,save,log,{reopen=false,next,home,pausePlay}={}){
  const cards=eligibleCards(profile);
  if(!cards.length){
    shell('<section class="illustrated-story">'+readingRunHeader(curiosityGame.title,curiosityGame.level)+
      '<p>No hay curiosidades compatibles con los filtros de Familia.</p><button class="'+buttonClass('secondary','large')+
      '" id="curiosity-home">Volver a Inicio</button></section>',null,true);
    root.querySelector('#curiosity-home').onclick=home;
    return;
  }
  const deck=profile.curiosityDeck??{};
  let card=cards.find(card=>card.id===deck.current);
  let progress=card?illustratedState(entryFor(card),profile[curiosityGame.saveKey]):null;
  if(!card||(!reopen&&progress?.phase==='done')){
    profile.curiosityDeck=nextCuriosity(cards,deck,Math.random,profile);
    card=cards.find(card=>card.id===profile.curiosityDeck.current);
    profile[curiosityGame.saveKey]=freshIllustratedStory();
    save();
  }
  if(progress?.phase==='reading'&&typeof profile.curiosityDeck.hadMiss!=='boolean'){
    profile.curiosityDeck.hadMiss=false;save();
  }
  const entry=entryFor(card);
  playIllustratedStory(root,shell,profile,save,log,entry,{
    reopen:true,map:home,pausePlay,independent:{
      review:curiosityReviewControl,openReview:openCuriosityReview,
      title:card.title,
      next,
      mistake:()=>{
        const current=profile.curiosityDeck;
        if(current?.current===card.id&&!current.hadMiss){current.hadMiss=true;save();}
      },
      completed:()=>{
        const current=profile.curiosityDeck;
        if(current?.current!==card.id||validSeen(current.seen).includes(card.id))return;
        profile.curiosityDeck={...current,seen:[...new Set([...validSeen(current.seen),card.id])]};
        if(typeof current.hadMiss==='boolean')log('curiosidades.outcome',{chapter:card.id,firstTry:!current.hadMiss});
        else save();
      },
      source:card.source
    }
  });
}
