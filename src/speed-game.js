import {buttonClass} from './ui.js';
import {renderReading} from './reading-format.js';
import {effects} from './sounds.js';
import {speedFigure} from './speed-figures.js';
import {playCelebration} from './celebration.js';
import {answerSpeed,availableSpeed,canRunSpeed,pauseSpeed,speedLength,startSpeed,speedState,speedSummary} from './speed-engine.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const button=(id,label,variant='secondary',extra='')=>'<button class="'+buttonClass(variant,'large')+'" type="button" id="'+id+'" '+extra+'>'+label+'</button>';
const time=new Intl.NumberFormat('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});
const sec=ms=>time.format(ms/1000)+' s';
const badge=level=>'<span class="reading-level-badge">Nivel '+esc(level.id)+'</span>';
const savedFor=(entry,profile,id)=>{const level=entry.levels.find(l=>l.id===id);return level?speedState(level,profile.speedRuns?.[id]):null;};
const canPlay=(level,settings)=>availableSpeed(level,settings).length>=speedLength;
export function speedRoute(entry,profile,reopen=false) {
  const keys=new Set([profile.speedLastLevel,...entry.levels.map(l=>l.id)]);
  for(const key of keys){
    const state=savedFor(entry,profile,key);
    if(state&&(reopen||state.results.length<speedLength)&&canRunSpeed(entry.levels.find(l=>l.id===key),state,profile.settings))
      return {view:'jugar',key};
  }
  return {view:'niveles'};
}
export const hasSpeedToResume=(entry,profile)=>speedRoute(entry,profile).view==='jugar';

export function speedChart(results) {
  const {mean}=speedSummary(results);
  const max=Math.max(1000,...results.map(row=>row.ms))*1.07;
  const pos=ms=>(100*ms/max).toFixed(3)+'%';
  return '<figure class="speed-figure"><figcaption>Tiempos por frase <span>│ Media: '+sec(mean)+'</span></figcaption>'+
    '<ol class="speed-chart" style="--mean:'+pos(mean)+'" aria-label="Tiempos sin penalizaciones">'+results.map((row,i)=>
      '<li><span><span class="sr-only">Frase </span>'+(i+1)+'</span><span class="speed-bar-track" aria-hidden="true">'+
      '<span class="speed-bar" style="--bar:'+pos(row.ms)+'"></span></span><span>'+sec(row.ms)+
      (row.misses?'<span class="speed-miss" aria-label=" con reintento" title="Con reintento"> ↻</span>':'')+'</span></li>'
    ).join('')+'</ol></figure>';
}
function emojiArt({art,layout,shape,color}) {
  if(layout==='figure')return speedFigure(shape,color);
  return '<span class="speed-art speed-art--'+layout+'" aria-hidden="true">'+
    art.map((icon,index)=>(index&&layout==='ordered'?'<span class="speed-arrow">→</span>':'')+'<span>'+icon+'</span>').join('')+'</span>';
}

export function playSpeed(root,shell,profile,save,log,entry,{view,key,openView}) {
  const level=entry.levels.find(l=>l.id===key);
  let state=savedFor(entry,profile,key);
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=text=>'<h2 id="speed-title" class="ui-focus-target" tabindex="-1">'+text+'</h2>';
  function show(content,{timed=false,onLeave,focus=true}={}) {
    shell('<section class="panel speed-panel">'+content+'</section>',timed?entry.id:null,true,{onLeave});
    if(focus)find('speed-title')?.focus({preventScroll:true});
  }
  function keep(next) {
    state=next;
    profile.speedRuns={...profile.speedRuns,[next.level]:next};
    profile.speedLastLevel=next.level;
  }
  function start(item) {
    const next=startSpeed(item,profile.settings,crypto.randomUUID());
    if(!next)return;
    keep(next);
    save();
    if(item.id===key)draw(true);
    else openView('jugar',item.id);
  }
  function menu() {
    show(heading('Reto de lectura')+'<p>Diez frases, cuatro dibujos. Lee la frase entera y elige. Juegas contra tu propia marca, sin cuenta atrás.</p>'+
      '<div class="speed-levels">'+entry.levels.map(item=>{
        const saved=savedFor(entry,profile,item.id);
        const completed=saved?.results.length===speedLength;
        const resume=saved&&!completed;
        const supported=!(Number(profile.speedRuns?.[item.id]?.version)>1);
        const enabled=supported&&(resume?canRunSpeed(item,saved,profile.settings):completed||canPlay(item,profile.settings));
        return '<article>'+badge(item)+'<h3>'+esc(item.title)+'</h3><p>'+esc(item.blurb)+'</p>'+
          (resume?'<p class="muted">'+saved.results.length+' de 10 resueltas'+(enabled?'':' · En pausa por los filtros de Familia')+'</p>':'')+
          button('speed-level-'+item.id,resume?'Retomar':completed?'Ver mi última ronda':'Jugar','primary',
            (enabled?'':'disabled ')+'aria-label="'+(resume?'Retomar':completed?'Ver última ronda de':'Jugar al')+' nivel '+item.id+'"')+
          (!enabled&&!resume?'<p class="muted">'+(supported?'No hay diez frases disponibles con los filtros de Familia.':'Actualiza Ludoteca para abrir esta ronda guardada.')+'</p>':'')+'</article>';
      }).join('')+'</div><details><summary>Cómo se cuenta la marca</summary><p>Un fallo añade 2 s, el segundo 4 s más y el tercero 6 s más. Las estrellas premian acertar a la primera.</p>'+
      '<p>La media combina lectura, mirar los dibujos y responder; no mide por separado la velocidad lectora.</p></details>');
    for(const item of entry.levels)bind('speed-level-'+item.id,()=>{
      if(savedFor(entry,profile,item.id))openView('jugar',item.id);
      else start(item);
    });
  }
  function finish() {
    const summary=speedSummary(state.results);
    const previous=profile.speedBests?.[key];
    if(summary.first===speedLength&&(!Number.isFinite(previous?.mean)||summary.mean<previous.mean)){
      profile.speedBests={...profile.speedBests,[key]:{mean:summary.mean,run:state.run}};
    }
    log('speed.completed',{level:key,first:summary.first,mean:summary.mean,adjusted:summary.adjusted,run:state.run});
  }
  function results() {
    const summary=speedSummary(state.results);
    const best=profile.speedBests?.[key];
    show(badge(level)+heading('¡Ronda completa!')+
      '<p class="speed-stars" aria-label="'+summary.stars+' de 3 estrellas">'+ '⭐'.repeat(summary.stars)+'</p>'+
      '<p><strong>'+summary.first+' de 10</strong> a la primera</p>'+
      '<dl class="metrics-grid"><div class="metric-card"><dt>Tiempo medio por frase</dt><dd>'+sec(summary.mean)+'</dd></div>'+
      '<div class="metric-card"><dt>Media con penalizaciones</dt><dd>'+sec(summary.adjusted)+'</dd></div></dl>'+
      (Number.isFinite(best?.mean)?'<p><strong>'+(best.run===state.run?'🏅 Tu mejor marca sin fallos: ':'Tu mejor marca sin fallos: ')+'</strong>'+sec(best.mean)+'</p>':'')+
      '<div class="row">'+button('speed-again','Volver a jugar','primary',canPlay(level,profile.settings)?'':'disabled')+'</div>'+
      speedChart(state.results)+
      '<p class="muted">El tiempo incluye leer, mirar los dibujos y tocar. No cuenta cuando el juego está pausado. ↻ indica un reintento.</p>');
    bind('speed-again',()=>start(level));
  }
  function draw(playing=false,spark=false) {
    if(!level||!state||!canRunSpeed(level,state,profile.settings)){
      show(heading('Ronda no disponible')+'<p>Elige un nivel. Si los filtros de Familia han cambiado, la ronda anterior sigue guardada.</p>');
      return;
    }
    if(state.results.length===speedLength){results();if(spark)playCelebration(find('speed-title'));return;}
    const turn=state.round[state.results.length];
    const item=level.items.find(i=>i.id===turn.id);
    const meta='<div class="reading-run-meta"><span>Frase '+(state.results.length+1)+' de 10</span>'+badge(level)+'</div>';
    if(!playing){
      const initial=state.results.length===0&&state.carry===0&&!state.misses.length;
      show(meta+heading(initial?'¿Todo listo?':'Reto en pausa')+
        '<p>El reloj solo corre cuando la frase está a la vista.</p>'+
        button('speed-continue',initial?'Empezar':'Continuar','primary'));
      bind('speed-continue',()=>{if(!document.hidden)draw(true);});
      return;
    }

    let since=null,unlock=0;
    const lifecycle=new AbortController();
    const close=()=>{
      lifecycle.abort();
      if(since!==null){keep(pauseSpeed(state,performance.now()-since));since=null;save();}
    };
    const pause=()=>{close();draw(false);};
    show(meta+'<div class="speed-top"><span id="speed-fuse" class="speed-fuse" aria-hidden="true"><span>✨</span></span>'+
      '<button class="'+buttonClass('quiet','compact')+'" id="speed-pause" type="button">Pausa</button></div>'+
      '<div id="speed-phrase"><h2 class="ui-focus-target story speed-text" tabindex="-1" id="speed-title"></h2></div>'+
      '<div class="speed-choices" role="group" aria-label="Elige el dibujo">'+turn.order.map(i=>
        '<button class="'+buttonClass('tonal','large','raised')+'" type="button" data-speed-choice="'+i+'" data-no-tap aria-label="'+esc(item.choices[i].label)+
        '"'+(state.misses.includes(i)?' disabled':'')+'>'+emojiArt(item.choices[i])+'</button>'
      ).join('')+'</div><p class="speed-status" id="speed-status" role="status"></p>',{timed:true,onLeave:close,focus:false});
    renderReading(find('speed-title'),item.text,profile.reading);
    find('speed-title').focus({preventScroll:true});
    if(spark)playCelebration(find('speed-fuse'));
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
      if(next.kind==='done')finish();
      else save();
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

  if(view==='jugar')draw();
  else menu();
}
