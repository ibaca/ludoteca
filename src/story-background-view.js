import {escapeHtml as esc} from './ui.js';
import {storyCollections} from './story-collections.js';
import {storySeriesWorld} from './story-series-worlds.js';

const section=(label,content)=>'<section><h4>'+label+'</h4>'+content+'</section>';
const paragraph=(label,text)=>section(label,'<p>'+esc(text)+'</p>');
const cast=(label,list)=>section(label,'<dl>'+list.map(([name,role])=>'<dt><strong>'+esc(name)+
  '</strong></dt><dd>'+esc(role)+'</dd>').join('')+'</dl>');
const group=(label,content)=>'<section class="ui-story-background-group" aria-label="'+label+'"><h3>'+
  label+'</h3>'+content+'</section>';
function modelSheetMarkup(sheet){
  if(!sheet)return '';
  const src=esc(sheet.src);
  return section('Referencia de personajes','<figure class="ui-story-reference"><a href="'+src+
    '" target="_blank" rel="noopener" aria-label="Ampliar la lámina de personajes (se abre en otra pestaña)">'+
    '<img src="'+src+'" alt="'+esc(sheet.alt)+'" width="'+sheet.width+'" height="'+sheet.height+'" loading="lazy" decoding="async">'+
    '<span>Ampliar lámina</span></a><figcaption>Vistas de frente y de perfil, a la misma escala.</figcaption></figure>');
}
function seriesMarkup(series){
  const collection=storyCollections.find(({id})=>id===series);
  if(!collection)return '';
  const world=storySeriesWorld(series);
  const title='<p class="ui-story-background-series-title">'+esc(collection.title)+'</p>';
  if(!world)return group('La serie',title+paragraph('Estilo compartido',collection.style)+'<p>'+esc(collection.blurb)+'</p>');
  return group('La serie',title+modelSheetMarkup(world.modelSheet)+
    '<details><summary>Personajes, mundo y estilo</summary><p>'+esc(world.premise)+'</p>'+
    cast('Personajes de la serie',world.cast)+paragraph('Lugares que se repiten',world.places)+
    paragraph('Reglas que comparten los cuentos',world.rules)+paragraph('Estilo de dibujo',world.art)+'</details>');
}
function episodeMarkup(fiche){
  return group('Este cuento',
    paragraph('Por qué contamos esta historia',fiche.purpose)+
    paragraph('Dónde ocurre y qué reglas importan aquí',fiche.world)+
    (fiche.depth?section('Lo que no se cuenta en la versión corta',fiche.depth.split('\n\n').map(text=>'<p>'+esc(text)+'</p>').join('')):'')+
    cast('Qué hacen los personajes aquí',fiche.cast)+
    paragraph('Antes del cuento',fiche.before)+
    section('Guion y giros','<ol>'+fiche.beats.map(beat=>'<li>'+esc(beat)+'</li>').join('')+'</ol>')+
    paragraph('Después del cuento',fiche.after)+
    paragraph('Detalles de estas ilustraciones',fiche.art)+
    paragraph('Para conversar después',fiche.talk));
}
export function storyBackgroundMarkup(fiche,series) {
  return '<div class="ui-story-background"><p class="ui-page-note">Para familias · Contiene el final.</p>'+
    seriesMarkup(series)+episodeMarkup(fiche)+'</div>';
}
