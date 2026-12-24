import {gameByScreen} from './learning-catalog.js';
import {familyBookAvailable} from './family-book-content.js';
import {theaterScript} from './story-theater-content.js';

const screens=['inicio','perfiles','familia','estadisticas','cuentos','mapa','mundo','perfil','ajustar-letra','crear-perfil','lectura'];
export function gameRoute(path) {
  const [base,view,key,...extra]=String(path).split('/');
  const game=gameByScreen(base);
  if(!game||extra.length)return null;
  if(view===undefined)return {game,view:null,key:null};
  const page=Object.hasOwn(game.views??{},view)?game.views[view]:null;
  if(!page||(page.keys?!page.keys.includes(key):key!==undefined))return null;
  return {game,view,key:key??null,page};
}
export function gamePath(game,view,key) {
  return [game.screen,view,key].filter(part=>part!=null).join('/');
}
export function familyBookEntry(path) {
  const [base,key,...extra]=String(path).split('/');
  if(base!=='leer-en-familia'||extra.length)return null;
  const entry=gameByScreen(key);
  return familyBookAvailable(entry)?entry:null;
}
export function familyBookPath(entry){return 'leer-en-familia/'+entry.screen;}
export function theaterEntry(path) {
  const [base,key,...extra]=String(path).split('/');
  if(base!=='teatro'||extra.length)return null;
  const entry=gameByScreen(key);
  return theaterScript(entry)?entry:null;
}
export function theaterPath(entry){return 'teatro/'+entry.screen;}
export function evolutionRoute(path){
  switch(path){
    case 'estadisticas':return {section:'general',fromFamily:false};
    case 'reto-lectura/historial':
    case 'estadisticas/reto':return {section:'reto',fromFamily:false};
    case 'estadisticas/familia':return {section:'general',fromFamily:true};
    case 'estadisticas/familia/reto':return {section:'reto',fromFamily:true};
    default:return null;
  }
}
export function evolutionPath(section='general',fromFamily=false){
  return 'estadisticas'+(fromFamily?'/familia':'')+(section==='reto'?'/reto':'');
}
export function screenFromHash(hash) {
  const name=String(hash).replace(/^#/,'');
  return screens.includes(name)||evolutionRoute(name)||curiosityReviewOrigin(name)||gameRoute(name)||familyBookEntry(name)||theaterEntry(name)?name:null;
}
export function gameScreen(name) {
  const route=gameRoute(name);
  return name==='lectura'||Boolean(!evolutionRoute(name)&&route&&!route.page?.transient);
}
export function screenOnLoad(hash,saved) {
  return screenFromHash(hash)??screenFromHash(saved)??'perfiles';
}
export function practiceCheckpoint(value,readings,kind,eligible=()=>true) {
  const count=kind==='single'?1:kind==='practice'?5:0;
  if(!count||!value||!Number.isInteger(value.step)||value.step<0||value.step>count||
    !Array.isArray(value.marks)||value.marks.length!==count||
    !value.marks.every(mark=>['pending','correct','retry'].includes(mark)))return null;
  const reading=readings.find(item=>item.id===value.readingId);
  if(!reading||!eligible(reading))return null;
  const order=value.order;
  if(!Array.isArray(order)||order.length!==reading.answers.length||new Set(order).size!==order.length||
    order.some(i=>!Number.isInteger(i)||i<0||i>=order.length))return null;
  if(value.step===count&&!value.marks.every(mark=>mark==='correct'))return null;
  if(value.step<count&&(value.marks.slice(0,value.step).some(mark=>mark!=='correct')||
    value.marks.slice(value.step+1).some(mark=>mark!=='pending')))return null;
  return {state:{...value,
    pendingFeedback:Number.isInteger(value.pendingFeedback)&&value.pendingFeedback>=0&&value.pendingFeedback<order.length?value.pendingFeedback:null,
    attempt:Number.isSafeInteger(value.attempt)&&value.attempt>=0?value.attempt:0,
    selectedVote:[-1,1].includes(value.selectedVote)?value.selectedVote:null,
    scroll:Number.isFinite(value.scroll)&&value.scroll>=0?value.scroll:0},reading};
}

export function practiceInProgress(state) {
  return Boolean(state&&state.step<state.marks.length&&
    (state.step>0||state.questionOpen||state.hintShown||state.attempt>0||state.pendingCorrect||
      state.pendingFeedback!=null||state.marks.some(mark=>mark!=='pending')));
}

export const curiosityReviewPath=origin=>'revision-curiosidades/'+(origin==='curiosidades'?'curiosidades':'familia');
export function curiosityReviewOrigin(path){
  return path==='revision-curiosidades/curiosidades'?'curiosidades':path==='revision-curiosidades/familia'?'familia':null;
}
