import {escapeHtml as esc} from './ui.js';
import {reviewNote} from './review-dialog.js';
import {vocabularyCatalogue} from './speed-word-content.js';

const groups=vocabularyCatalogue();
const total=groups.reduce((n,group)=>n+group.items.length,0);
const normalized=text=>String(text).toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu,'').trim();
const capital=text=>text[0].toLocaleUpperCase('es')+text.slice(1);

export function filteredVocabulary(level='all',query=''){
  const needle=normalized(query);
  return groups.filter(group=>level==='all'||level==='expressions'||group.level===level).map(group=>({...group,
    items:group.items.filter(item=>(level!=='expressions'||item.text.includes(' '))&&
      (!needle||normalized(item.text).includes(needle)||normalized(group.topic).includes(needle)))
  })).filter(group=>group.items.length);
}
function listMarkup(catalogue){
  if(!catalogue.length)return '<p>No hay palabras que coincidan.</p>';
  return catalogue.map(group=>'<section class="vocabulary-review-group"><h3>'+esc(capital(group.topic))+
    ' <small>· '+(group.level==='basic'?'Básico':'Palabras y expresiones')+'</small></h3>'+
    '<ul class="vocabulary-review-list">'+group.items.map(item=>'<li data-vocabulary-id="'+esc(item.id)+'"><span aria-hidden="true">'+
      esc(item.icon)+'</span><span>'+esc(item.text)+'</span></li>').join('')+'</ul></section>').join('');
}
export function vocabularyReviewMarkup(){
  return reviewNote()+'<div class="vocabulary-review-controls">'+
    '<label>Tipo <select id="vocabulary-level"><option value="all">Todos</option><option value="basic">Palabras sueltas</option>'+
    '<option value="advanced">Palabras y expresiones</option><option value="expressions">Solo expresiones</option></select></label>'+
    '<label>Buscar <input id="vocabulary-search" type="search" placeholder="Palabra o tema"></label></div>'+
    '<p class="muted" id="vocabulary-count" aria-live="polite">'+total+' de '+total+' retos</p>'+
    '<div id="vocabulary-review-list">'+listMarkup(groups)+'</div>';
}
export function bindVocabularyReview(root){
  const level=root.querySelector('#vocabulary-level'),search=root.querySelector('#vocabulary-search');
  const list=root.querySelector('#vocabulary-review-list'),count=root.querySelector('#vocabulary-count');
  if(!level||!search||!list||!count)return;
  const render=()=>{
    const catalogue=filteredVocabulary(level.value,search.value);
    count.textContent=catalogue.reduce((n,group)=>n+group.items.length,0)+' de '+total+' retos';
    list.innerHTML=listMarkup(catalogue);
  };
  level.addEventListener('change',render);
  search.addEventListener('input',render);
}
