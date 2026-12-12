import {escapeHtml as esc} from './ui.js';

const section=(label,content)=>'<section><h3>'+label+'</h3>'+content+'</section>';
const paragraph=(label,text)=>section(label,'<p>'+esc(text)+'</p>');
export function storyBackgroundMarkup(fiche) {
  return '<div class="ui-story-background"><p class="ui-page-note">Para familias · Contiene el final.</p>'+
    paragraph('Por qué contamos esta historia',fiche.purpose)+
    paragraph('El mundo y sus reglas',fiche.world)+
    (fiche.depth?section('Lo que no se cuenta en la versión corta',fiche.depth.split('\n\n').map(text=>'<p>'+esc(text)+'</p>').join('')):'')+
    section('Personajes y motivaciones','<dl>'+fiche.cast.map(([name,role])=>'<dt><strong>'+esc(name)+
      '</strong></dt><dd>'+esc(role)+'</dd>').join('')+'</dl>')+
    paragraph('Antes del cuento',fiche.before)+
    section('Guion y giros','<ol>'+fiche.beats.map(beat=>'<li>'+esc(beat)+'</li>').join('')+'</ol>')+
    paragraph('Después del cuento',fiche.after)+
    paragraph('Continuidad de las ilustraciones',fiche.art)+
    paragraph('Para conversar después',fiche.talk)+'</div>';
}
