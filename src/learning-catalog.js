import {drawingGame} from './drawing-content.js';
import {curiosityGame} from './curiosity-content.js';
import {riddlesGame} from './riddle-content.js';
import {branchRoutes} from './catalog.js';
import {speedGame} from './speed-content.js';
import {dictation} from './dictation-content.js';
import {illustratedStories} from './illustrated-story-content.js';
import {songStory} from './read-along-content.js';
import {readBaseItems} from './content.js';
import {elfStory,elfShortStory} from './elves.js';
import {lanternStory} from './lantern.js';
import {pizzaLevel,pizzaRoutes,pizzaTitles} from './pizza.js';
import {readWorldItems} from './worlds.js';

export const readingSkills={
  literal:'Encontrar información',
  inference:'Deducir algo',
  vocabulary:'Entender una palabra',
  sequence:'Ordenar lo que pasó',
  phonics:'Unir sonidos y letras'
};
const elfCard={family:'elfos',metricGroup:'elves',featured:true,buttonId:'elves',preference:'elfLevel',description:'Sigue las pistas y descubre qué travesura han preparado.',
  action:'Buscar a los elfos',resume:'Retomar la búsqueda',theme:'christmas-card'};
const adventures=[
  ...illustratedStories,
  songStory,
  {kind:'branch',screen:'elfos-breve',story:elfShortStory,...elfCard,option:'1 o 2 frases'},
  {kind:'branch',screen:'elfos',story:elfStory,...elfCard,option:'Versión original'},
  {kind:'branch',screen:'farol',story:lanternStory,description:'Busca el farol por dos caminos y elige qué hacer al encontrarlo.',
    action:'Jugar al cuento',resume:'Retomar el cuento'},
  {kind:'recipe',id:'pizza',screen:'pizza',level:pizzaLevel,title:'La pizza de la fiesta',icon:'🍕',
    saveKey:'pizzaGame',description:'Elige cómo será tu pizza y prepárala en seis capítulos.',action:'Jugar a la pizza',resume:'Retomar la pizza',
    total:pizzaTitles.length,routes:pizzaRoutes,chapters:pizzaTitles.map((title,step)=>({id:step+1,title,step}))}
];
export const activities=[
  curiosityGame,
  speedGame,
  riddlesGame,
  dictation,
  drawingGame,
  {kind:'word-build',id:'word-build',screen:'palabras',level:1,skill:'phonics',title:'Construye y lee',icon:'🧩',
    description:'Junta las sílabas de una palabra y encuéntrala en una frase.',action:'Construir palabras'},
  {kind:'trace',id:'trace-launch',screen:'trazos',views:{elegir:{restart:false},dibujar:{back:{view:'elegir',label:'Elegir letra o número'}}},title:'El camino de las letras',icon:'✏️',
    description:'Practica cómo se dibuja una letra o un número.',action:'Practicar trazos'}
];

export function describeAdventure(entry) {
  if(['read-along','illustrated'].includes(entry.kind))return {...entry,total:entry.chapters.length,
    chapters:entry.chapters.map((chapter,step)=>({...chapter,step}))};
  if(entry.kind!=='branch')return entry;
  const {story}=entry;
  return {...story,...entry,saveKey:story.id,routes:branchRoutes(story),
    chapters:Object.entries(story.nodes).map(([id,node])=>({id,title:node.title,step:node.step}))
      .sort((a,b)=>a.step-b.step)};
}

export const adventureCatalog=adventures.map(describeAdventure);
export const learningGames=[...adventureCatalog,...activities];
export const gameByScreen=screen=>learningGames.find(entry=>entry.screen===screen);
export const adventureById=id=>adventureCatalog.find(entry=>entry.id===id);
export const readingCatalog=cast=>[...readBaseItems(cast),...readWorldItems(cast)];
export const readingItems=readingCatalog();

// Stable families are data groups. Each variant keeps its existing checkpoint ID.
export function adventureCards(entries=adventureCatalog) {
  const groups=[];
  for(const entry of entries){
    const variant=entry.family&&groups.find(group=>group.id===entry.family);
    if(variant)variant.entries.push(entry);
    else groups.push({id:entry.family||entry.id,entries:[entry]});
  }
  return groups;
}
