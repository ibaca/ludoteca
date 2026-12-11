import {buttonClass} from './ui.js';
import {readingLevelBadge} from './reading-level.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function cardLevel(entry,id,{variants,note}){
  if(note)return '<p class="game-level-note">'+esc(note)+'</p>';
  if(!variants||variants.length<2)return readingLevelBadge(entry.level);
  const picker='level-for-'+esc(id);
  return '<label class="game-level-picker" for="'+picker+'">Nivel del cuento <select id="'+picker+'">'+
    variants.map(({id,level,option})=>'<option value="'+esc(id)+'"'+(id===entry.id?' selected':'')+'>'+
      'Nivel '+esc(level)+(option?' · '+esc(option):'')+'</option>').join('')+'</select></label>';
}

export function homeGameCard({entry,id=entry.id,label=entry.action,restart,variants,note}){
  const secondary=restart?.label??'Empezar de nuevo';
  return '<section class="panel game-card '+esc(entry.theme??'')+'"><div class="game-card-title">'+
    '<span class="game-icon" aria-hidden="true">'+esc(entry.icon)+'</span><h3>'+esc(entry.title)+'</h3></div><p>'+esc(entry.description)+'</p>'+
    cardLevel(entry,id,{variants,note})+'<div class="game-actions"><button class="'+
    buttonClass('primary','large','block','raised')+' game-start" id="'+esc(id)+'">'+esc(label)+'</button>'+
    (restart?'<button class="'+buttonClass('quiet','compact','block')+' game-restart" id="'+esc(restart.id)+'" aria-label="'+
      esc(secondary+': '+entry.title)+'"'+(restart.hidden?' hidden':'')+'>'+esc(secondary)+'</button>':'')+'</div></section>';
}

export function homeViewMarkup({world,name,level,preview,gameCards}){
  return '<section class="world-hero"><div class="world-copy"><p class="eyebrow">El mundo de '+esc(name)+'</p><h2>'+esc(world.name)+
    '</h2><p>'+esc(world.invitation)+'</p><span class="level-pill">'+esc(level)+'</span><div><button class="'+
    buttonClass('quiet','compact')+'" id="change-world">Cambiar mundo</button></div></div>'+
    '<div class="world-art" aria-hidden="true"><div class="world-orb">'+esc(world.icon)+'</div>'+
    world.stickers.map((icon,i)=>'<span class="sticker sticker-'+i+'">'+esc(icon)+'</span>').join('')+'</div></section>'+
    '<div class="home-reading-stats"><button class="'+buttonClass('secondary','large','block')+
    '" id="home-reading-stats" type="button">📊 Mi lectura</button></div>'+
    '<section class="game-library" aria-labelledby="home-games"><div class="row home-games-heading"><h2 id="home-games">Elige un juego</h2>'+
    '<div class="row home-shortcuts"><button class="'+buttonClass('quiet','compact')+'" id="home-map">🗺️ Mapa de historias</button>'+
    (preview?'<button class="'+buttonClass('quiet','compact')+'" id="home-resume-route">Volver a la ruta elegida</button>':'')+
    '</div></div><div class="game-cards">'+gameCards.map(homeGameCard).join('')+'</div></section>';
}
