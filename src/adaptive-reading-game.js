import {adaptiveDefaultMinutes,adaptiveElapsed,adaptiveGoalFor,adaptiveItem,adaptiveMaxMinutes,adaptiveMinMinutes,adaptiveMinutesFor,adaptiveRewardEvery,adaptiveState,answerAdaptive,pauseAdaptive,readyAdaptive,startAdaptive,validAdaptiveMinutes} from './adaptive-reading.js';
import {emojiArt} from './speed-figures.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
import {effects} from './sounds.js';
import {celebrationTheme,playCelebration} from './celebration.js';
import {renderReading} from './reading-format.js';
import {duration,validReadingPace} from './metrics.js';
import {dynamicPromptEvents,dynamicPromptKey,dynamicReadingEvents,readingSeconds as sec} from './reading-history.js';
import {speedChart} from './speed-chart.js';

const button=(id,label,variant='secondary',size='large')=>'<button type="button" class="'+buttonClass(variant,size)+
  '" id="'+id+'">'+label+'</button>';

const chosenMinutes=profile=>validAdaptiveMinutes(profile.adaptiveMinutes)?profile.adaptiveMinutes:adaptiveDefaultMinutes;
const minuteLabel=minutes=>minutes===1?'1 minuto':minutes+' minutos';

export function adaptiveMinutesControl(profile,label='Minutos de práctica') {
  const minutes=chosenMinutes(profile);
  return '<div class="speed-length"><label for="adaptive-minutes">'+esc(label)+'</label>'+
    '<input type="range" id="adaptive-minutes" min="'+adaptiveMinMinutes+'" max="'+adaptiveMaxMinutes+
    '" step="1" value="'+minutes+'" aria-valuetext="'+minuteLabel(minutes)+'">'+
    '<output id="adaptive-minutes-value" for="adaptive-minutes">'+minutes+'</output></div>';
}
export function bindAdaptiveMinutes(root,profile,save) {
  const slider=root.querySelector('#adaptive-minutes');
  slider?.addEventListener('input',()=>{
    const minutes=Number(slider.value);
    if(!validAdaptiveMinutes(minutes))return;
    profile.adaptiveMinutes=minutes;
    slider.setAttribute('aria-valuetext',minuteLabel(minutes));
    root.querySelector('#adaptive-minutes-value').value=minutes;
  });
  slider?.addEventListener('change',()=>save());
}

export function playAdaptiveReading(root,shell,profile,save,log,entry,openView) {
  let state=adaptiveState(profile.adaptiveReading);
  const presented=new Set(dynamicPromptEvents(profile).map(dynamicPromptKey));
  const supported=!(Number(profile.adaptiveReading?.version)>1);
  const find=id=>root.querySelector('#'+id);
  const bind=(id,fn)=>find(id)?.addEventListener('click',fn);
  const heading=label=>'<h2 id="adaptive-title" class="ui-focus-target" tabindex="-1">'+label+'</h2>';
  function keep(next){
    state=next;
    profile.adaptiveReading=next;
  }
  function show(markup,{onLeave,onSuspend,playing=false,focus=true,flat=false}={}){
    shell('<section class="'+(flat?'selection-page':'panel')+' speed-panel adaptive-panel">'+markup+'</section>',playing?entry.id:null,true,{onLeave,onSuspend});
    if(focus)find('adaptive-title')?.focus({preventScroll:true});
  }
  function hud(finished=false){
    const earned=Math.floor((state?.solved??0)/adaptiveRewardEvery);
    const collection=celebrationTheme(root.ownerDocument.body.dataset.world).emoji;
    const chips=Array.from({length:Math.min(earned,8)},(_,i)=>collection[(Math.max(0,earned-8)+i)%collection.length]).join(' ');
    const elapsed=state?adaptiveElapsed(state):0;
    const limit=adaptiveGoalFor(state),minutes=adaptiveMinutesFor(state);
    const goal=elapsed>=limit;
    const label=goal?'🏅 '+minuteLabel(minutes)+' de práctica':'Meta: '+minutes+' min';
    return '<div class="adaptive-hud"><div class="adaptive-goal">'+
      '<div class="adaptive-tools">'+(finished&&goal?'':'<span>'+label+'</span>')+
      '<p class="adaptive-rewards" aria-label="'+earned+(earned===1?' premio':' premios')+'">'+
      '<span aria-hidden="true">'+(chips||'✨')+'</span> <strong>'+earned+'</strong></p></div>'+
      '<progress id="adaptive-progress" aria-label="Meta de práctica, '+minuteLabel(minutes)+'" max="'+limit+
      '" value="'+Math.min(elapsed,limit)+'"></progress></div></div>';
  }
  function nextSession(band){
    const fresh=startAdaptive(profile.settings,crypto.randomUUID(),band,Math.random,chosenMinutes(profile));
    if(fresh){keep(fresh);save();draw();}
    else unavailable('No hay textos disponibles con los filtros de Familia.');
  }
  function finish(){
    keep({...state,finished:true});save();summary();
  }
  function unavailable(message){
    show(heading('Lectura dinámica')+'<p>'+esc(message)+'</p>');
  }
  function summary(){
    const goal=state.activeMs>=adaptiveGoalFor(state);
    const turns=dynamicReadingEvents(profile).filter(row=>row.run===state.run&&
      Number.isFinite(row.ms)&&row.ms>0&&row.ms<=3600000).sort((a,b)=>a.turn-b.turn)
      .map(row=>({...row,excluded:Boolean(row.assisted||row.misses||!validReadingPace(row.ms,row.words))}));
    const valid=turns.filter(row=>!row.excluded);
    const total=turns.reduce((sum,row)=>sum+row.ms,0);
    const validMs=valid.reduce((sum,row)=>sum+row.ms,0);
    const validWords=valid.reduce((sum,row)=>sum+row.words,0);
    const stats='<dl class="metrics-grid"><div class="metric-card"><dt>Tiempo en retos resueltos</dt><dd>'+duration(total)+'</dd></div>'+
      (valid.length?'<div class="metric-card"><dt>Tiempo medio por reto</dt><dd>'+sec(validMs/valid.length)+'</dd></div>'+
      '<div class="metric-card"><dt>Tiempo medio por palabra</dt><dd>'+sec(validMs/validWords)+'</dd></div>':'')+'</dl>';
    show(heading(goal?'¡Meta conseguida!':'¡Buena lectura!')+hud(true)+
      '<p>Has resuelto <strong>'+state.solved+'</strong> '+(state.solved===1?'reto':'retos')+
      ' y practicado <strong>'+state.words+'</strong> '+(state.words===1?'palabra':'palabras')+'.</p>'+
      (turns.length?stats:'')+adaptiveMinutesControl(profile,'Minutos de la próxima sesión')+'<div class="ui-session-actions">'+button('adaptive-again','Volver a jugar','primary')+
      button('adaptive-history','Ver mi evolución','quiet')+'</div>'+
      (turns.length?speedChart(turns)+
        (turns.some(row=>row.excluded)?'<p class="session-progress">Las barras tenues no cuentan para la media: incluyen reintentos o tiempos fuera del rango.</p>':'')+
        '<details><summary>Cómo se cuenta el tiempo</summary><p>Incluye leer y elegir el dibujo. No cuenta en pausa ni con la pantalla oculta.</p></details>':''));
    bindAdaptiveMinutes(root,profile,save);
    bind('adaptive-history',()=>openView('historial'));
    bind('adaptive-again',()=>nextSession(adaptiveItem(state.prompt.id).band));
  }
  function ready(started=false){
    if(!state){
      show(heading('Lectura dinámica')+
        '<p>Lee el texto y toca el dibujo. La dificultad se adapta a ti.</p>'+adaptiveMinutesControl(profile)+
        '<div class="ui-session-actions">'+button('adaptive-start','Empezar con palabras','primary')+
        button('adaptive-phrase-start','Empezar con frases cortas')+'</div>'+
        '<details><summary>Meta y premios</summary><p>Elige la duración antes de empezar. Ganas un emoji cada tres aciertos. Cuando se llene la barra, acaba el reto que estés haciendo. También puedes parar antes.</p></details>',{flat:true});
      bindAdaptiveMinutes(root,profile,save);
      bind('adaptive-start',()=>nextSession(0));
      bind('adaptive-phrase-start',()=>nextSession(1));
      return;
    }
    show(heading(started?'Lectura en pausa':'Continuar lectura dinámica')+hud()+
      '<div class="ui-session-actions">'+button('adaptive-resume','Seguir leyendo','primary')+
      button('adaptive-finish','Terminar por hoy','quiet')+'</div>');
    bind('adaptive-resume',()=>draw());
    bind('adaptive-finish',finish);
  }
  function draw(message='',spark=false){
    const next=readyAdaptive(state,profile.settings);
    if(!next){unavailable('Los filtros de Familia no dejan textos disponibles. Tu sesión sigue guardada.');return;}
    if(next!==state){keep(next);save();}
    const item=adaptiveItem(state.prompt.id),limit=adaptiveGoalFor(state);
    let since=null,unlock=0;
    const lifecycle=new AbortController();
    function hold(){
      if(since!==null){keep(pauseAdaptive(state,performance.now()-since));since=null;save();}
      return ()=>{if(!lifecycle.signal.aborted&&!document.hidden&&since===null)since=performance.now();};
    }
    function tick(){
      const progress=find('adaptive-progress');
      const elapsed=adaptiveElapsed(state,since===null?0:performance.now()-since);
      if(progress)progress.value=Math.min(elapsed,limit);
    }
    const timer=setInterval(tick,250);
    function close(){clearInterval(timer);lifecycle.abort();hold();}
    function pause(){close();ready(true);}
    show(hud()+'<div class="adaptive-tools">'+button('adaptive-pause','Pausa','quiet','compact')+
      button('adaptive-finish','Terminar','quiet','compact')+'</div>'+
      '<h2 class="speed-text story ui-focus-target" id="adaptive-title" tabindex="-1"></h2>'+
      '<div class="speed-choices" role="group" aria-label="Elige el dibujo">'+state.prompt.order.map(index=>
        '<button class="'+buttonClass('tonal','large','raised')+'" type="button" data-adaptive-choice="'+index+'" data-no-tap aria-label="'+
        esc(item.choices[index].label)+'"'+(state.misses.includes(index)?' disabled':'')+'>'+emojiArt(item.choices[index])+'</button>'
      ).join('')+'</div><div class="adaptive-hud"><p id="adaptive-feedback" class="speed-status" role="status">'+
      esc(message)+'</p></div>',{playing:true,onLeave:close,onSuspend:hold,focus:false});
    renderReading(find('adaptive-title'),item.text,profile.reading);
    const presentation={run:state.run,turn:state.solved+1,promptId:item.id,text:item.text,kind:item.kind};
    const key=dynamicPromptKey(presentation);
    if(!presented.has(key)){presented.add(key);log('dynamic.prompt',presentation);}
    find('adaptive-title').focus({preventScroll:true});
    if(spark)playCelebration(find('adaptive-feedback'));
    bind('adaptive-pause',pause);
    bind('adaptive-finish',()=>{close();finish();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal:lifecycle.signal});
    window.addEventListener('pagehide',pause,{signal:lifecycle.signal});
    for(const choice of root.querySelectorAll('[data-adaptive-choice]'))choice.addEventListener('click',()=>{
      const now=performance.now();
      if(since===null||now<unlock||document.hidden)return;
      const result=answerAdaptive(state,Number(choice.dataset.adaptiveChoice),now-since,profile.settings);
      if(result.kind==='ignore')return;
      since=null;
      keep(result.state);
      if(result.kind==='retry'){
        save();choice.disabled=true;effects.play('retry');
        find('adaptive-feedback').textContent='Casi. Mira el texto otra vez.';
        if(document.activeElement===choice||document.activeElement===document.body)
          root.querySelector('[data-adaptive-choice]:not(:disabled)')?.focus({preventScroll:true});
        since=performance.now();unlock=since+180;
        return;
      }
      log('reading.timed',{mode:'dynamic',run:state.run,turn:state.solved,ms:result.ms,misses:result.misses,promptId:item.id,words:item.words,letters:item.letters});
      if(result.kind==='done'){
        effects.play('correct');summary();playCelebration(find('adaptive-title'));return;
      }
      const reward=state.solved%adaptiveRewardEvery===0;
      const nice=reward?'¡Genial! Has ganado otro emoji.':
        result.shift>0?'¡Genial! Ahora un texto un poco más largo.':result.shift<0?'¡Bien! Vamos con uno más cortito.':
        ['¡Bien!','¡Genial!','¡Lo encontraste!'][state.solved%3];
      effects.play('correct');draw(nice,reward);
    });
    since=performance.now();unlock=since+180;
  }

  if(!supported)unavailable('Actualiza Ludoteca para abrir esta sesión guardada.');
  else if(state?.finished)summary();
  else ready();
}
