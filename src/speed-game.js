import {buttonClass,confirmAction,sessionActions,escapeHtml as esc} from './ui.js';
import {renderReading} from './reading-format.js';
import {effects} from './sounds.js';
import {emojiArt} from './speed-figures.js';
import {adaptiveMinutesFor,adaptiveState} from './adaptive-reading.js';
import {adaptiveMinutesControl,bindAdaptiveMinutes,playAdaptiveReading} from './adaptive-reading-game.js';
import {bindRoundHistoryChart,estimateSpeedRound,nextReadingLevel,speedPaceReferences,readingSeconds as sec,roundHistoryMarkup,speedRecordedSizes,speedRoundTextSize} from './reading-history.js';
import {withoutSpeedRound} from './speed-history-removal.js';
import {speedChart} from './speed-chart.js';
import {playCelebration} from './celebration.js';
import {answerSpeed,availableSpeed,canRunSpeed,hasRetiredTurns,pauseSpeed,speedEdition,speedItem,speedComplete,speedLength,speedMinLength,speedMaxLength,validSpeedLength,startSpeed,speedState,speedSummary,upgradeSpeedRound} from './speed-engine.js';

export {speedChart};

const button=(id,label,variant='secondary',extra='')=>'<button class="'+buttonClass(variant,'large')+'" type="button" id="'+id+'" '+extra+'>'+label+'</button>';
const badge=level=>'<span class="reading-level-badge">'+esc(level.unit==='palabra'?'Palabras':level.unit?'Vocabulario':'Nivel '+level.id)+'</span>';
const savedFor=(entry,profile,id)=>{const level=entry.levels.find(l=>l.id===id);return level?speedState(level,profile.speedRuns?.[id]):null;};
const maxRoundLength=(level,settings)=>Math.min(speedMaxLength,availableSpeed(level,settings).length);
const requestedLength=(profile,level,max=maxRoundLength(level,profile.settings))=>{
  if(max<speedMinLength)return null;
  const selected=profile.speedRoundLengths?.[level.id];
  const preferred=validSpeedLength(selected)?selected:validSpeedLength(profile.speedRoundLength)?profile.speedRoundLength:speedLength;
  return Math.min(preferred,max);
};
const estimateLabel=seconds=>{
  if(seconds===null)return 'Aún no hay ritmo por letras para estimar la duración.';
  const approx=Math.max(5,Math.round(seconds/5)*5);
  const minutes=Math.floor(approx/60),remaining=approx%60;
  return 'Unos '+(minutes?minutes+' min'+(remaining?' '+remaining+' s':''):remaining+' s')+' según tu ritmo';
};
const completedFor=(entry,profile,id)=>{
  const level=entry.levels.find(l=>l.id===id);
  if(!level)return null;
  const saved=speedState(level,profile.speedResults?.[id])??savedFor(entry,profile,id);
  return speedComplete(saved)?saved:null;
};
export function canRestartSpeed(entry,profile,id){
  const level=entry.levels.find(l=>l.id===id);
  const saved=savedFor(entry,profile,id);
  return Boolean(level&&saved&&requestedLength(profile,level));
}
export function resetSpeed(entry,profile,id,run=crypto.randomUUID()){
  if(!canRestartSpeed(entry,profile,id))return false;
  const level=entry.levels.find(l=>l.id===id);
  const completed=completedFor(entry,profile,id);
  if(completed)profile.speedResults={...profile.speedResults,[id]:completed};
  profile.speedRuns={...profile.speedRuns,[id]:startSpeed(level,profile.settings,run,Math.random,savedFor(entry,profile,id).round,requestedLength(profile,level))};
  profile.speedLastLevel=id;
  return true;
}
export function speedRoute(entry,profile,reopen=false) {
  const dynamic=adaptiveState(profile.adaptiveReading);
  if(dynamic&&!dynamic.finished&&profile.lastGame==='reto-lectura/dinamico')return {view:'dinamico'};
  const keys=new Set([profile.speedLastLevel,...entry.levels.map(l=>l.id)]);
  for(const key of keys){
    const state=savedFor(entry,profile,key);
    if(state&&(reopen||!speedComplete(state))&&canRunSpeed(entry.levels.find(l=>l.id===key),state,profile.settings))
      return {view:'jugar',key};
  }
  return dynamic&&!dynamic.finished?{view:'dinamico'}:{view:'niveles'};
}
export const hasSpeedToResume=(entry,profile)=>speedRoute(entry,profile).view!=='niveles';

export function playSpeed(root,shell,profile,save,log,entry,{view,key,openView,restart}) {
  if(view==='dinamico')return playAdaptiveReading(root,shell,profile,save,log,entry,openView);
  const level=entry.levels.find(l=>l.id===key);
  let state=view==='resultado'?completedFor(entry,profile,key):savedFor(entry,profile,key);
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=text=>'<h2 id="speed-title" class="ui-focus-target" tabindex="-1">'+text+'</h2>';
  function show(content,{timed=false,onLeave,onSuspend,focus=true,flat=false}={}) {
    shell('<section class="'+(flat?'selection-page speed-menu':'panel')+' speed-panel">'+content+'</section>',timed?entry.id:null,true,{onLeave,onSuspend});
    if(focus)find('speed-title')?.focus({preventScroll:true});
  }
  function keep(next) {
    state=next;
    profile.speedRuns={...profile.speedRuns,[next.level]:next};
    profile.speedLastLevel=next.level;
  }
  function start(item,planned) {
    const previous=completedFor(entry,profile,item.id);
    const next=planned?{...planned,run:crypto.randomUUID()}:startSpeed(item,profile.settings,crypto.randomUUID(),Math.random,previous?.round,requestedLength(profile,item));
    if(!next)return;
    if(previous)profile.speedResults={...profile.speedResults,[item.id]:previous};
    keep(next);
    save();
    openView('jugar',item.id);
  }
  function menu() {
    const dynamic=adaptiveState(profile.adaptiveReading);
    const dynamicActive=dynamic&&!dynamic.finished;
    const paces=speedPaceReferences(profile,entry.levels);
    const cards=[...entry.levels].sort((a,b)=>Number(Boolean(b.unit))-Number(Boolean(a.unit))).map(item=>{
      const max=maxRoundLength(item,profile.settings),saved=savedFor(entry,profile,item.id);
      return {item,max,length:requestedLength(profile,item,max),saved,
        resume:saved&&!speedComplete(saved),previous:completedFor(entry,profile,item.id),plans:new Map()};
    });
    function plan(card){
      const {item,length,previous,plans}=card;
      if(!length)return null;
      if(!plans.has(length))plans.set(length,startSpeed(item,profile.settings,'preview',Math.random,previous?.round,length));
      return plans.get(length);
    }
    const estimate=card=>estimateLabel(estimateSpeedRound(card.item,plan(card)?.round,paces.get(card.item.id)));
    function lengthControl(card){
      const {item,max,length,resume}=card,id=esc(item.id);
      const adjustable=max>speedMinLength;
      if(!length)return '<p class="session-progress">No hay cinco retos distintos disponibles.</p>';
      const label=resume?'Retos al empezar de nuevo':'Retos por ronda';
      const select=!adjustable
        ?'<span>'+label+'</span>'
        :'<label for="speed-length-'+id+'">'+label+'<span class="sr-only">: '+esc(item.title)+'</span></label>';
      return '<div class="speed-length">'+select+
        (adjustable?'<input id="speed-length-'+id+'" type="range" min="'+speedMinLength+'" max="'+max+'" step="1" value="'+length+'" aria-valuetext="'+length+' retos" aria-describedby="speed-estimate-'+id+'">':'')+
        '<output id="speed-length-value-'+id+'"'+(adjustable?' for="speed-length-'+id+'"':'')+'>'+length+'</output></div>'+
        '<p class="session-progress" id="speed-estimate-'+id+'">'+esc(estimate(card))+'</p>';
    }
    function renderCard(card){
      const {item,saved,resume,previous,length}=card;
      const supported=!(Number(profile.speedRuns?.[item.id]?.version)>1);
      const canResume=resume&&canRunSpeed(item,saved,profile.settings);
      const actions=[
        {id:'speed-level-'+item.id,label:resume?'Continuar':'Empezar',name:(resume?'Continuar nivel ':'Empezar nivel ')+item.id,variant:'primary',disabled:resume?!canResume:!supported||!length},
        ...(resume&&supported&&length?[{id:'speed-reset-'+item.id,label:'Empezar de nuevo',name:'Empezar de nuevo: nivel '+item.id}]:[]),
        ...(previous?[{id:'speed-results-'+item.id,label:'Último resultado',name:'Último resultado del nivel '+item.id,variant:'quiet'}]:[])
      ];
      return '<article class="speed-level">'+(item.unit?'':badge(item))+'<h3>'+esc(item.title)+'</h3><p>'+esc(item.blurb)+'</p>'+
        (resume?'<p class="session-progress">'+saved.results.length+' de '+saved.round.length+' resueltos'+
          (canResume?'':' · En pausa por los filtros de Familia')+'</p>':'')+
        (supported?lengthControl(card):'<p class="session-progress">Actualiza Ludoteca para abrir esta ronda guardada.</p>')+
        sessionActions(actions)+'</article>';
    }
    show('<header class="selection-page-header speed-menu-header">'+heading('Reto de lectura')+
      '<p>Lee el texto entero y elige el dibujo. No hay cuenta atrás.</p>'+
      '<div class="row">'+button('speed-history','Ver mi evolución')+'</div></header>'+
      '<div class="speed-levels"><article class="speed-level dynamic-entry"><h3>🌟 Lectura dinámica</h3>'+
      '<p>El texto cambia contigo. Colecciona emojis mientras lees.</p>'+
      (dynamicActive?'<p class="session-progress">Sesión en curso: '+adaptiveMinutesFor(dynamic)+' min</p>':'')+
      adaptiveMinutesControl(profile,dynamicActive?'Minutos de la próxima sesión':'Minutos de práctica')+
      sessionActions([{id:'speed-dynamic',variant:'primary',label:dynamicActive?'Continuar lectura dinámica':'Jugar a lectura dinámica'}])+
      '</article>'+cards.map(renderCard).join('')+'</div>'+
      '<details><summary>Cómo se cuenta la marca</summary><p>Un fallo añade 2 s, el segundo 4 s más y el tercero 6 s más. Las estrellas premian acertar a la primera.</p>'+
      '<p>La media combina lectura, mirar los dibujos y responder; no mide por separado la velocidad lectora.</p></details>',{flat:true});
    bindAdaptiveMinutes(root,profile,save);
    bind('speed-dynamic',()=>openView('dinamico'));
    bind('speed-history',()=>openView('historial'));
    for(const card of cards){
      const {item,max}=card,id=item.id,slider=find('speed-length-'+id);
      slider?.addEventListener('input',()=>{
        const length=Number(slider.value);
        if(!validSpeedLength(length)||length>max)return;
        card.length=length;
        profile.speedRoundLengths={...profile.speedRoundLengths,[id]:length};
        slider.setAttribute('aria-valuetext',length+' retos');
        find('speed-length-value-'+id).value=length;
        find('speed-estimate-'+id).textContent=estimate(card);
      });
      slider?.addEventListener('change',()=>save());
      bind('speed-level-'+id,()=>{
        if(card.resume)openView('jugar',id);
        else if(plan(card))start(item,plan(card));
      });
      bind('speed-reset-'+id,()=>restart('jugar',id));
      bind('speed-results-'+id,()=>openView('resultado',id));
    }
  }
  const bestKey=()=>speedEdition(level,state)===level.edition?key+'-'+level.edition:key;
  const eligibleBest=()=>state.round.length===speedLength&&!hasRetiredTurns(level,state)&&speedEdition(level,state)!=='filtros';
  function finish() {
    profile.speedResults={...profile.speedResults,[key]:state};
    const summary=speedSummary(state.results);
    const previous=profile.speedBests?.[bestKey()];
    if(eligibleBest()&&summary.first===speedLength&&(!Number.isFinite(previous?.mean)||summary.mean<previous.mean)){
      profile.speedBests={...profile.speedBests,[bestKey()]:{mean:summary.mean,run:state.run}};
    }
    const sizes=speedRoundTextSize(level,state.results,speedRecordedSizes(profile.events,key).get(state.run),state.round.length);
    log('speed.completed',{level:key,count:state.round.length,first:summary.first,mean:summary.mean,adjusted:summary.adjusted,total:summary.total,...sizes,turns:state.results,readingVersion:1,edition:speedEdition(level,state),run:state.run});
  }
  function results() {
    const summary=speedSummary(state.results);
    const mixed=hasRetiredTurns(level,state);
    const best=eligibleBest()?profile.speedBests?.[bestKey()]:null;
    const next=entry.levels.find(candidate=>candidate.id===nextReadingLevel(profile,level));
    const invite=next&&requestedLength(profile,next);
    show(badge(level)+heading('¡Ronda completa!')+
      '<p class="speed-stars" aria-label="'+summary.stars+' de 3 estrellas">'+ '⭐'.repeat(summary.stars)+'</p>'+
      '<p><strong>'+summary.first+' de '+state.round.length+'</strong> a la primera</p>'+
      '<dl class="metrics-grid"><div class="metric-card"><dt>Tiempo medio por reto</dt><dd>'+sec(summary.mean)+'</dd></div>'+
      '<div class="metric-card"><dt>Tiempo total de la ronda</dt><dd>'+sec(summary.total)+'</dd></div>'+
      '<div class="metric-card"><dt>Media con penalizaciones</dt><dd>'+sec(summary.adjusted)+'</dd></div></dl>'+
      (Number.isFinite(best?.mean)?'<p><strong>'+(best.run===state.run?'🏅 Tu mejor marca sin fallos: ':'Tu mejor marca sin fallos: ')+'</strong>'+sec(best.mean)+'</p>':'')+
      '<div class="row">'+button('speed-again',view==='resultado'&&savedFor(entry,profile,key)&&!speedComplete(savedFor(entry,profile,key))?'Continuar partida':'Volver a jugar','primary',requestedLength(profile,level)?'':'disabled')+'</div>'+
      (invite?'<p>Ya tienes dos buenas rondas a este ritmo. ¿Probamos el siguiente nivel?</p><div class="row">'+button('speed-next','Probar nivel '+esc(next.id))+'</div>':'')+
      '<div class="row">'+button('speed-history','Ver mi evolución','quiet')+'</div>'+
      speedChart(state.results)+
      (mixed?'<p class="session-progress">Esta ronda incluye un reto retirado. Se conservan sus tiempos, pero no cuenta para la mejor marca.</p>':'')+
      (speedEdition(level,state)==='filtros'?'<p class="session-progress">Los filtros de Familia han cambiado la mezcla habitual de longitudes. Esta ronda no cuenta para la mejor marca.</p>':'')+
      '<details><summary>Cómo se cuenta la marca</summary><p>El tiempo incluye leer, mirar los dibujos y tocar. No cuenta cuando el juego está pausado. ↻ indica un reintento.</p></details>');
    bind('speed-history',()=>openView('historial'));
    bind('speed-next',()=>{
      const saved=savedFor(entry,profile,next.id);
      if(saved&&!speedComplete(saved)&&canRunSpeed(next,saved,profile.settings))openView('jugar',next.id);
      else if(saved&&!speedComplete(saved))openView('niveles');
      else start(next);
    });
    bind('speed-again',()=>{
      const current=savedFor(entry,profile,key);
      if(view==='resultado'&&current&&!speedComplete(current))openView('jugar',key);
      else start(level);
    });
  }
  function draw(playing=false,spark=false) {
    if(!level||!state||!canRunSpeed(level,state,profile.settings)){
      show(heading('Ronda no disponible')+'<p>Elige un nivel. Si los filtros de Familia han cambiado, la ronda anterior sigue guardada.</p>');
      return;
    }
    if(speedComplete(state)){results();if(spark)playCelebration(find('speed-title'));return;}
    const turn=state.round[state.results.length];
    const item=speedItem(level,turn.id);
    const meta='<div class="reading-run-meta"><span>Reto '+(state.results.length+1)+' de '+state.round.length+'</span>'+badge(level)+'</div>';
    if(!playing){
      const initial=state.results.length===0&&state.carry===0&&!state.misses.length;
      show(meta+heading(initial?'¿Todo listo?':'Reto en pausa')+
        '<p>'+(initial?'Lee el texto y toca el dibujo.':'El reloj está parado.')+'</p>'+
        button('speed-continue',initial?'Empezar':'Continuar','primary'));
      bind('speed-continue',()=>{if(!document.hidden)draw(true);});
      return;
    }

    let since=null,unlock=0;
    const lifecycle=new AbortController();
    function hold(){
      if(since!==null){keep(pauseSpeed(state,performance.now()-since));since=null;save();}
      return ()=>{if(!lifecycle.signal.aborted&&!document.hidden&&since===null)since=performance.now();};
    }
    const close=()=>{lifecycle.abort();hold();};
    const pause=()=>{close();draw(false);};
    show('<div class="speed-top adaptive-tools">'+meta+
      '<button class="'+buttonClass('quiet','compact')+'" id="speed-pause" type="button">Pausa</button></div>'+
      '<div id="speed-phrase"><h2 class="ui-focus-target story speed-text" tabindex="-1" id="speed-title"></h2></div>'+
      '<div class="speed-choices" role="group" aria-label="Elige el dibujo">'+turn.order.map(i=>
        '<button class="'+buttonClass('tonal','large','raised')+'" type="button" data-speed-choice="'+i+'" data-no-tap aria-label="'+esc(item.choices[i].label)+
        '"'+(state.misses.includes(i)?' disabled':'')+'>'+emojiArt(item.choices[i])+'</button>'
      ).join('')+'</div><p class="speed-status" id="speed-status" role="status"></p>',{timed:true,onLeave:close,onSuspend:hold,focus:false});
    renderReading(find('speed-title'),item.text,profile.reading);
    find('speed-title').focus({preventScroll:true});
    if(spark)playCelebration(find('speed-phrase'));
    bind('speed-pause',pause);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal:lifecycle.signal});
    window.addEventListener('pagehide',pause,{signal:lifecycle.signal});
    for(const choice of root.querySelectorAll('[data-speed-choice]'))choice.addEventListener('click',()=>{
      const now=performance.now();
      if(since===null||now<unlock||document.hidden)return;
      const next=answerSpeed(level,state,Number(choice.dataset.speedChoice),now-since);
      if(next.kind==='ignore')return;
      since=null;
      keep(next.state);
      if(next.kind!=='retry'){
        log('speed.reading',{level:key,run:state.run,turn:state.results.length,...state.results.at(-1)});
      }
      if(next.kind==='done')finish();
      else if(next.kind==='retry')save();
      if(next.kind==='retry'){
        choice.disabled=true;
        find('speed-status').textContent='Prueba otra · +'+(next.penalty/1000)+' s';
        if(document.activeElement===choice||document.activeElement===document.body)
          root.querySelector('[data-speed-choice]:not(:disabled)')?.focus({preventScroll:true});
        effects.play('retry');
        since=performance.now();
        unlock=since+180;
        return;
      }
      effects.play('correct');
      draw(true,true);
    });
    since=performance.now();
    unlock=since+180;
  }

  let historyMetric='words';
  function history(openLevels=null,announcement='',keepScroll=false){
    show(heading('Mi evolución')+'<p class="sr-only" role="status" id="reading-history-status">'+esc(announcement)+'</p>'+
      '<div id="reading-history-body">'+roundHistoryMarkup(profile,entry.levels,'all',{allowDelete:true,metric:historyMetric})+'</div>',{focus:!keepScroll});
    const body=find('reading-history-body');
    bindRoundHistoryChart(body,unit=>{historyMetric=unit;});
    if(openLevels)for(const group of body.querySelectorAll('[data-reading-level]'))
      if(openLevels.has(group.dataset.readingLevel))group.open=true;
    for(const remove of body.querySelectorAll('[data-delete-reading]'))remove.addEventListener('click',()=>{
      const group=remove.closest('[data-reading-level]');
      const item=entry.levels.find(candidate=>candidate.id===group.dataset.readingLevel);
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
        history(opened,'Ronda borrada.',true);
        const replacement=[...find('reading-history-body').querySelectorAll('[data-reading-level]')]
          .find(node=>node.dataset.readingLevel===item.id);
        (replacement?.querySelector('summary')??find('speed-title')).focus({preventScroll:true});
        window.scrollTo(0,scroll);
      });
    });
  }

  if(view==='jugar'){
    if(level&&state){
      const updated=upgradeSpeedRound(level,state,profile.settings);
      if(updated!==state){keep(updated);save();}
    }
    draw();
  }
  else if(view==='resultado'&&state)results();
  else if(view==='historial')history();
  else menu();
}
