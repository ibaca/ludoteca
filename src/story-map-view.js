import {practiceEligible} from './catalog.js';
import {readingSkills} from './learning-catalog.js';
import {readingLevelBadge,levelLabels,readingLevels} from './reading-level.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
import {getWorld} from './worlds.js';
import {storyBackground} from './story-backgrounds.js';
import {storyBackgroundMarkup} from './story-background-view.js';

const status=(kind,label)=>'<span class="catalog-status status-'+kind+'"><span aria-hidden="true">'+
    ({pending:'○',active:'◐',skipped:'↪',complete:'✓'}[kind])+'</span> '+label+'</span>';
const readingStatus=n=>status(['pending','active','skipped','complete'][n??0],['Pendiente','Empezada','Saltada','Superada'][n??0]);

const itemRow=(title,meta,action='')=>'<li><div><strong>'+esc(title)+'</strong><div class="catalog-meta">'+meta+'</div></div>'+action+'</li>';
const list=rows=>'<ul class="catalog-list">'+rows.join('')+'</ul>';

export function storyMapMarkup({entries,readings,recent,open='',name,levelLabel,settings}) {
  const adventures=entries.map(({adventure:a,current,available})=>{
    const fiche=storyBackground(a);
    const routeCount=a.routes?.filter(r=>recent.routes.has(a.id+'/'+r.id)).length??0;
    const finished=recent.finishes.get(a.id)??0;
    const marker=current?status('active','En curso · capítulo '+(a.story?a.story.nodes[current.node].step+1:current.index+1)+' de '+a.total):
      routeCount||finished?status('complete','Con finales alcanzados'):a.chapters.some(c=>recent.chapters.has(a.id+'/'+c.id))?status('active','Empezada'):status('pending','Pendiente');
    return '<details class="panel catalog-group" id="map-'+a.id+'"'+(open===a.id?' open':'')+'><summary><strong>'+esc(a.icon)+' '+esc(a.title)+'</strong>'+readingLevelBadge(a.level)+'<span>'+marker+' '+a.total+' capítulos por partida'+(a.routes?' · '+routeCount+'/'+a.routes.length+' rutas registradas':'')+'</span></summary>'+
      (!available?'<p class="muted">No disponible con los filtros actuales de Familia.</p>':'')+
      '<button class="'+buttonClass('secondary','compact')+'" data-free="'+a.id+'" aria-label="'+(current?'Retomar':'Jugar')+' '+esc(a.title)+' · Nivel '+a.level+'"'+(available?'':' disabled')+'>'+(current?'Retomar cuento':a.kind==='illustrated'?a.action:a.kind==='read-along'?'Leer a turnos':'Jugar eligiendo sobre la marcha')+'</button>'+
      (a.routes?'<h3>Rutas y variantes</h3>'+(current?'<p class="muted">Probar una ruta no cambia el punto guardado del cuento.</p>':'')+list(a.routes.map(r=>{
        const plays=recent.routes.get(a.id+'/'+r.id)??0;
        return itemRow(r.label,plays?status('complete','Final alcanzado · '+plays+(plays===1?' vez':' veces')):status('pending','Sin final registrado'),'<button class="'+buttonClass('secondary','compact','nowrap')+'" data-game="'+a.id+'" data-map-route="'+esc(r.id)+'" aria-label="'+(plays?'Repetir ':'Probar ')+esc(r.label)+'"'+(available?'':' disabled')+'>'+(plays?'Repetir':'Probar')+'</button>');
      })):'')+
      '<button class="'+buttonClass('quiet','compact')+'" data-family-book="'+a.id+'" type="button">Para leer en voz alta</button>'+
      (fiche?'<details><summary>Para familias: trasfondo del cuento</summary>'+storyBackgroundMarkup(fiche,a.series)+'</details>':'')+
      '<details><summary>Ver todos los capítulos y su estado</summary>'+list(a.chapters.map(c=>
        itemRow((c.step+1)+'. '+c.title,readingStatus(recent.chapters.get(a.id+'/'+c.id)))
      ))+'</details></details>';
  }).join('');
  const levels=readingLevels.map(({id:level})=>{
    const group=readings.filter(r=>r.level===level);
    const count=group.filter(r=>recent.readings.get(r.id)===3).length;
    return '<details id="map-level-'+level+'"'+(open==='level-'+level?' open':'')+'><summary>Nivel '+level+' · '+levelLabels[level]+' ('+count+'/'+group.length+' superadas)</summary>'+list(group.map(r=>{
      const available=practiceEligible(r,settings);
      const played=recent.readings.get(r.id)===3;
      const title=r.text.match(/^.*?[.!?](?=\s|$)/u)?.[0]??r.text;
      return itemRow(title,readingStatus(recent.readings.get(r.id))+'<span>'+esc(r.world?getWorld(r.world).name:'Todos los mundos')+(available?'':' · Filtrada')+'</span><span>'+esc(readingSkills[r.skill])+'</span>','<button class="'+buttonClass('secondary','compact','nowrap')+'" data-reading="'+r.id+'" aria-label="'+(played?'Repetir: ':'Leer: ')+esc(title)+'"'+(available?'':' disabled')+'>'+(played?'Repetir':'Leer')+'</button>');
    }))+'</details>';
  }).join('');
  return '<section class="catalog"><h2 class="ui-focus-target" tabindex="-1" id="catalog-title">🗺️ Mapa de historias</h2><p>'+esc(name)+' · '+esc(levelLabel)+'</p><p class="muted">La barra de cada partida solo muestra sus pasos. Aquí puedes elegir una lectura, ver el progreso y probar cualquier ruta sin desbloquear niveles.</p><div class="row catalog-launch"><button class="'+buttonClass('secondary')+'" id="catalog-home">← Inicio</button><button class="'+buttonClass('secondary')+'" id="catalog-family">Familia</button></div>'+
    '<h3>Aventuras con capítulos</h3>'+adventures+
    '<p class="muted">El mapa distingue llegar a un final y acertar cada capítulo. Las rutas cuentan desde esta actualización; las lecturas y capítulos anteriores conservan su propio historial.</p>'+
    '<details class="panel catalog-group" id="map-readings"'+(open.startsWith('level-')||open==='readings'?' open':'')+'><summary><strong>📖 Lecturas cortas</strong><span>'+readings.length+' textos · '+readingLevels.length+' niveles de dificultad</span></summary><p class="muted">En una partida normal el juego elige cinco textos. Desde aquí eliges uno sin recalcular el nivel del perfil.</p>'+levels+'</details></section>';
}
