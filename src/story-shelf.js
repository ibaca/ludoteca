import {buttonClass,escapeHtml as esc} from './ui.js';
import {storyArt} from './story-pages.js';
import {familyBookArt} from './family-book-art.js';
import {storyCollectionGroups,storyReviewedInFamily} from './story-collections.js';

import {theaterScript} from './story-theater-content.js';

const motifs={'bosque-cancion':'forest-moon',elves:'elf-tree','elves-short':'elf-tree',lantern:'lantern-workshop',pizza:'pizza-6'};
function art(entry,style){
  if(entry.kind!=='illustrated')return familyBookArt(motifs[entry.id]??'forest-moon');
  const cover=entry.chapters[0];
  const {src,width,height}=storyArt(entry,cover,style);
  return '<img src="'+esc(src)+'" width="'+width+'" height="'+height+'" alt="" loading="lazy" decoding="async">';
}

export function homeStoryShelf({covers,count,resume}){
  const button=(id,label,variant)=>'<button type="button" class="'+buttonClass(variant,'large')+'" id="'+id+'">'+label+'</button>';
  return '<section class="home-story-shelf" aria-labelledby="home-story-title"><div class="home-story-copy"><h2 id="home-story-title">Cuentos</h2>'+
    '<p>'+count+' historias para leer a solas o en familia.</p><div class="home-story-actions">'+
    button('home-stories','Ver cuentos','primary')+
    (resume?button('home-story-resume','Continuar: '+esc(resume.title),'secondary'):'')+'</div></div>'+
    '<div class="home-story-art" aria-hidden="true">'+covers.map(cover=>'<div>'+art(cover.entry,cover.style)+'</div>').join('')+'</div></section>';
}

function storyCover({entry,id,variants,action,style,active,available}){
  const reviewId=storyReviewedInFamily(entry.id)?esc(id)+'-family-review':'';
  const variant=variants.length>1?'<label class="story-cover-picker">Versión <select id="level-for-'+esc(id)+'">'+variants.map(option=>
        '<option value="'+esc(option.id)+'"'+(option.id===entry.id?' selected':'')+'>Nivel '+option.level+'</option>').join('')+'</select></label>':'';
  return '<article class="story-shelf-item"><a class="story-cover" href="#'+esc(entry.screen)+'" id="'+esc(id)+'"'+
        (!available?' aria-disabled="true" tabindex="-1"':'')+' aria-label="'+esc(action+': '+entry.title)+'"'+(reviewId?' aria-describedby="'+reviewId+'"':'')+'>'+
        '<div class="story-cover-art" aria-hidden="true">'+art(entry,style)+'</div>'+
        (reviewId?'<span class="story-cover-review" id="'+reviewId+'"><span aria-hidden="true">✓</span> Revisado en familia</span>':'')+
        '<div class="story-cover-copy"><span class="story-cover-level">Nivel '+entry.level+'</span>'+
        '<strong>'+esc(entry.title)+'</strong><span class="story-cover-action">'+esc(action)+'</span></div></a>'+
        '<div class="story-cover-tools">'+variant+'<button type="button" class="'+buttonClass('secondary','compact','block')+
        '" id="'+esc(id)+'-adult" aria-label="'+esc('En voz alta: '+entry.title)+'">En voz alta</button>'+
        (theaterScript(entry)?'<button type="button" class="'+buttonClass('secondary','compact','block')+
        '" id="'+esc(id)+'-theater" aria-label="'+esc('Teatro: '+entry.title)+'">Teatro</button>':'')+
        '<button type="button" class="'+buttonClass('quiet','compact','block')+'" id="'+esc(id)+'-new"'+
        (active&&available?'':' hidden')+' aria-label="'+esc('Empezar de nuevo: '+entry.title)+'">Empezar de nuevo</button></div></article>';
}

export function storyShelfMarkup(cards){
  return '<section class="selection-page story-shelf"><div class="selection-page-header story-shelf-header"><h2 class="ui-focus-target" tabindex="-1" id="story-shelf-title">Cuentos</h2>'+
    '<button type="button" id="story-shelf-map" class="'+buttonClass('quiet','compact')+'">Mapa de historias</button></div>'+
    '<p class="story-shelf-intro">Toca una portada para leer. Para contar el cuento, elige «En voz alta».</p>'+
    storyCollectionGroups(cards).map(({id,title,blurb,style,cards})=>'<section class="story-collection" aria-labelledby="collection-'+id+'">'+
      '<div class="story-collection-heading"><h3 id="collection-'+id+'">'+esc(title)+'</h3>'+
      (style?'<small>'+esc(style)+'</small>':'')+'</div>'+(blurb?'<p>'+esc(blurb)+'</p>':'')+
      '<div class="story-shelf-grid">'+cards.map(storyCover).join('')+'</div></section>').join('')+'</section>';
}
