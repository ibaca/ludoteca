import {buttonClass,confirmAction,escapeHtml as esc} from './ui.js';
import {bindRoundHistoryChart,roundHistoryMarkup} from './reading-history.js';
import {globalReadingDays,globalReadingSamples} from './global-reading.js';
import {globalReadingDayDetails,globalReadingMarkup} from './global-reading-view.js';
import {withoutSpeedRound} from './speed-history-removal.js';
import {evolutionPath} from './navigation.js';

const seasons=[['Otoño',28.4],['Invierno',41.4],['Primavera',51.9]];
const referenceChart=()=>'<details class="reading-history-group evolution-reference"><summary>Referencia de lectura oral: 1.º de Primaria</summary>'+
  '<p>Son medias de 947 escolares de Canarias en una prueba de texto continuo leído en voz alta, en palabras correctas por minuto. <strong>No son metas ni son comparables con el ritmo del juego.</strong></p>'+
  '<figure class="reading-overview"><figcaption>Medias del estudio IPAL</figcaption><ul class="evolution-reference-values">'+
  seasons.map(([season,value])=>'<li><span>'+season+'</span><meter min="0" max="60" value="'+value+'" aria-label="'+season+'">'+value+'</meter><strong>'+
    value.toLocaleString('es-ES')+'</strong></li>').join('')+'</ul></figure>'+
  '<p><a href="https://revistas.um.es/analesps/article/view/615011" target="_blank" rel="noopener noreferrer">Jiménez y García Miranda (2025), tabla 1</a></p></details>';

export function openReadingEvolution(root,shell,profile,levels,save,{section,fromFamily,preferences,savePreferences,goBack,goSection}){
  const button=(label)=>'<button type="button" class="'+buttonClass('quiet','compact')+'" id="evolution-back"><span aria-hidden="true">‹</span> '+label+'</button>';
  const labels=[['general','General'],['reto','Reto de lectura']];
  const backLabel=fromFamily?'Volver a Familia':section==='reto'?'Elegir modo':null;
  shell('<section class="selection-page speed-panel reading-evolution">'+(backLabel?'<div class="game-local-nav">'+button(backLabel)+'</div>':'')+
    '<h2 id="evolution-title" class="ui-focus-target" tabindex="-1">Mi evolución</h2>'+
    '<nav aria-label="Vistas de Mi evolución" class="evolution-tabs">'+labels.map(([id,label])=>
      '<a href="#'+evolutionPath(id,fromFamily)+'" data-evolution-section="'+id+'"'+(section===id?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>'+
    '<p class="muted">Las palabras por minuto del juego son una aproximación del ritmo de la actividad. No miden fluidez oral.</p>'+
    referenceChart()+'<div id="evolution-body"></div></section>',null,true,{showRestart:false});
  const find=id=>root.querySelector('#'+id);
  const title=find('evolution-title'),body=find('evolution-body');
  title.focus({preventScroll:true});
  if(backLabel)find('evolution-back').onclick=goBack;
  for(const tab of root.querySelectorAll('[data-evolution-section]'))tab.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button)return;
    event.preventDefault();
    if(tab.dataset.evolutionSection!==section)goSection(tab.dataset.evolutionSection);
  };

  if(section==='general'){
    const samples=globalReadingSamples(profile);
    const draw=(focus)=>{
      const rows=globalReadingDays(samples,preferences);
      const byDay=new Map(rows.map(row=>[row.day,row]));
      body.innerHTML=globalReadingMarkup(samples,preferences,rows);
      for(const day of body.querySelectorAll('[data-reading-day]')){
        day.addEventListener('toggle',()=>{
          const detail=day.querySelector('[data-reading-day-detail]');
          if(day.open&&!detail.firstChild)detail.innerHTML=globalReadingDayDetails(byDay.get(day.dataset.readingDay),preferences);
        });
      }
      if(focus)body.querySelector('#'+focus)?.focus({preventScroll:true});
    };
    body.onchange=({target:control})=>{
      if(control.id==='global-reading-mode')preferences.mode=control.value;
      else if(control.id==='global-reading-days')preferences.days=Number(control.value);
      else if(control.id==='global-reading-metric')preferences.metric=control.value;
      else if(control.id==='global-reading-only')preferences.readingOnly=control.checked;
      else return;
      savePreferences();draw(control.id);
    };
    draw();
    return;
  }

  function draw(openLevels=null,announcement=''){
    body.innerHTML='<p class="sr-only" role="status" id="reading-history-status">'+esc(announcement)+'</p>'+
      '<div id="reading-history-body">'+roundHistoryMarkup(profile,levels,'all',{allowDelete:true,metric:preferences.metric})+'</div>';
    bindRoundHistoryChart(body,unit=>{preferences.metric=unit;savePreferences();});
    if(openLevels)for(const group of body.querySelectorAll('[data-reading-level]'))
      if(openLevels.has(group.dataset.readingLevel))group.open=true;
    for(const remove of body.querySelectorAll('[data-delete-reading]'))remove.onclick=()=>{
      const group=remove.closest('[data-reading-level]');
      const item=levels.find(candidate=>candidate.id===group.dataset.readingLevel);
      confirmAction(root,{id:'reading-remove',title:'¿Borrar esta ronda?',
        note:'Se quitará del historial, de la gráfica y de tus marcas. Las demás rondas no cambiarán.',
        label:'Borrar ronda',value:'delete'},()=>{
        const updated=withoutSpeedRound(profile,item,remove.dataset.deleteReading);
        if(updated===profile)return;
        const previous={...profile};
        Object.assign(profile,updated);
        if(save()===false){
          for(const field of Object.keys(updated))if(!Object.hasOwn(previous,field))delete profile[field];
          Object.assign(profile,previous);
          const status=find('reading-history-status');
          status.classList.remove('sr-only');
          status.textContent='No se ha podido guardar el cambio. La ronda no se ha borrado.';
          remove.focus({preventScroll:true});
          return;
        }
        const opened=new Set([...body.querySelectorAll('[data-reading-level][open]')].map(node=>node.dataset.readingLevel));
        const scroll=window.scrollY;
        draw(opened,'Ronda borrada.');
        const replacement=[...body.querySelectorAll('[data-reading-level]')].find(node=>node.dataset.readingLevel===item.id);
        (replacement?.querySelector('summary')??title).focus({preventScroll:true});
        window.scrollTo(0,scroll);
      });
    };
  }
  draw();
}
