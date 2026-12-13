import {escapeHtml as esc} from './ui.js';
import {storyCollections} from './story-collections.js';
import {storySeriesWorld} from './story-series-worlds.js';

const section=(label,content)=>'<section><h3>'+label+'</h3>'+content+'</section>';
const paragraph=(label,text)=>section(label,'<p>'+esc(text)+'</p>');
const cast=list=>section('Personajes y motivaciones','<dl>'+list.map(([name,role])=>'<dt><strong>'+esc(name)+
  '</strong></dt><dd>'+esc(role)+'</dd>').join('')+'</dl>');
function modelSheetMarkup(sheet){
  if(!sheet)return '';
  const src=esc(sheet.src);
  return section('Referencia de personajes','<figure class="ui-story-reference"><a href="'+src+
    '" target="_blank" rel="noopener" aria-label="Ampliar la lámina de personajes (se abre en otra pestaña)">'+
    '<img src="'+src+'" alt="'+esc(sheet.alt)+'" width="'+sheet.width+'" height="'+sheet.height+'" loading="lazy" decoding="async">'+
    '<span>Ampliar lámina</span></a><figcaption>Vistas de frente y de perfil, a la misma escala.</figcaption></figure>');
}
function worldMarkup(series){
  const world=storySeriesWorld(series);
  if(!world)return '';
  const collection=storyCollections.find(({id})=>id===series);
  return '<details><summary>El mundo de la serie</summary><h3>'+esc(collection.title)+'</h3><p>'+esc(world.premise)+'</p>'+
    paragraph('Lugares que se repiten',world.places)+paragraph('Reglas que comparten los cuentos',world.rules)+
    cast(world.cast)+paragraph('Cómo se dibuja este mundo',world.art)+'</details>';
}
export function storyBackgroundMarkup(fiche,series) {
  return '<div class="ui-story-background"><p class="ui-page-note">Para familias · Contiene el final.</p>'+
    modelSheetMarkup(storySeriesWorld(series)?.modelSheet)+worldMarkup(series)+
    paragraph('Por qué contamos esta historia',fiche.purpose)+
    paragraph('El mundo y sus reglas',fiche.world)+
    (fiche.depth?section('Lo que no se cuenta en la versión corta',fiche.depth.split('\n\n').map(text=>'<p>'+esc(text)+'</p>').join('')):'')+
    cast(fiche.cast)+
    paragraph('Antes del cuento',fiche.before)+
    section('Guion y giros','<ol>'+fiche.beats.map(beat=>'<li>'+esc(beat)+'</li>').join('')+'</ol>')+
    paragraph('Después del cuento',fiche.after)+
    paragraph('Continuidad de las ilustraciones',fiche.art)+
    paragraph('Para conversar después',fiche.talk)+'</div>';
}
