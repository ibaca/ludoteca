import {buttonClass,confirmAction,escapeHtml as esc} from './ui.js';
import {bindRoundHistoryChart,roundHistoryMarkup} from './reading-history.js';
import {globalReadingDays,globalReadingSamples,readingSessions} from './global-reading.js';
import {globalReadingDayDetails,globalReadingMarkup} from './global-reading-view.js';
import {adjustReadings} from './reading-adjustments.js';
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
    let samples=globalReadingSamples(profile),byDay=new Map();
    function draw(focus,opened=new Set(),sessions=new Set(),announcement=''){
      const rows=globalReadingDays(samples,preferences);
      byDay=new Map(rows.map(row=>[row.day,row]));
      body.innerHTML='<p class="sr-only" role="status" id="general-history-status">'+esc(announcement)+'</p>'+globalReadingMarkup(samples,preferences,rows);
      for(const day of body.querySelectorAll('[data-reading-day]')){
        const detail=day.querySelector('[data-reading-day-detail]');
        const reveal=()=>{
          if(day.open&&!detail.firstChild){
            detail.innerHTML=globalReadingDayDetails(byDay.get(day.dataset.readingDay),preferences);
            for(const group of detail.querySelectorAll('[data-reading-session]'))
              if(sessions.has(group.dataset.readingSession)||[...group.querySelectorAll('[data-reading-sample]')].some(s=>sessions.has(s.dataset.readingSample)))group.open=true;
          }
        };
        day.addEventListener('toggle',reveal);
        if(opened.has(day.dataset.readingDay)){day.open=true;reveal();}
      }
      if(focus)body.querySelector('#'+focus)?.focus({preventScroll:true});
    }
    body.onclick=event=>{
      const button=event.target.closest('[data-reading-edit]');
      if(!button)return;
      const {readingEdit:action,readingId:id}=button.dataset;
      const day=button.closest('[data-reading-day]');
      const group=button.closest('[data-reading-session]');
      const ids=action==='remove-session'?readingSessions(byDay.get(day.dataset.readingDay).samples,preferences.readingOnly).find(g=>g.id===id)?.samples.map(s=>s.id):[id];
      if(!ids?.length||ids.some(id=>!samples.some(s=>s.id===id)))return;
      const remove=action==='removed'||action==='remove-session';
      const apply=()=>{
        const opened=new Set([...body.querySelectorAll('[data-reading-day][open]')].map(n=>n.dataset.readingDay));
        const sessions=new Set([...body.querySelectorAll('[data-reading-session][open]')].flatMap(n=>[n.dataset.readingSession,...[...n.querySelectorAll('[data-reading-sample]')].map(s=>s.dataset.readingSample)]));
        const scroll=window.scrollY,previous=profile.readingAdjustments;
        Object.assign(profile,adjustReadings(profile,ids,remove?'removed':action));
        if(save()===false){
          if(previous===undefined)delete profile.readingAdjustments;else profile.readingAdjustments=previous;
          const status=find('general-history-status');status.classList.remove('sr-only');status.textContent='No se ha podido guardar el cambio.';button.focus({preventScroll:true});return;
        }
        samples=globalReadingSamples(profile);
        const dayId=day.dataset.readingDay;
        draw(null,opened,sessions,remove?'Registro borrado.':'Ritmo actualizado.');
        const replacement=[...body.querySelectorAll('[data-reading-day]')].find(n=>n.dataset.readingDay===dayId);
        const target=[...replacement?.querySelectorAll('[data-reading-sample]')??[]].find(n=>n.dataset.readingSample===id)?.querySelector('button')??replacement?.querySelector('summary')??title;
        target.focus({preventScroll:true});window.scrollTo(0,scroll);
      };
      if(remove)confirmAction(root,{id:'general-reading-remove',title:action==='remove-session'?'¿Borrar esta sesión?':'¿Borrar esta lectura?',
        note:'Se quitará del registro, las palabras y el ritmo de General. No cambia el progreso del juego ni las marcas del Reto de lectura.',label:action==='remove-session'?'Borrar sesión':'Borrar lectura',value:'delete'},apply,()=>button.focus({preventScroll:true}));
      else apply();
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
