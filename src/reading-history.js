import {readingEventKeys,readingAdjustment} from './reading-adjustments.js';
import {paceDirection,readingPaceUnits,readingPaceValue} from './reading-pace.js';
import {readingTextSize,validReadingPace} from './metrics.js';
import {speedComplete,speedEdition,speedItem,speedLength,speedMaxLength,speedState,validSpeedLength} from './speed-engine.js';

import {buttonClass,escapeHtml as esc} from './ui.js';
import {curiosityGame} from './curiosity-content.js';
import {illustratedStories} from './illustrated-story-content.js';

export const readingSeconds=ms=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1}).format(ms/1000)+' s';
const chartSeconds=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
const chartDate=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'2-digit'});
const chartTime=new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit'});
const dateLabel=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function inPeriod(at,period,now) {
  return Number.isFinite(at)&&at>=0&&at<=8640000000000000&&(period==='all'||
    at>=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(period==='week'?6:0)).getTime());
}

const dynamicLevel={id:'dynamic',title:'Lectura dinámica'};
const levelLabel=level=>level===dynamicLevel?level.title:level.unit==='palabra'?'Palabras':level.unit?level.title:'Nivel '+level.id;
const validWordTotal=(words,count)=>Number.isSafeInteger(words)&&words>=count;
const storedTextSize=row=>Number.isSafeInteger(row?.words)&&row.words>0?
  {words:row.words,letters:Number.isSafeInteger(row.letters)&&row.letters>=0?row.letters:null}:null;

// Editions before the result stored a size may have logged it when the
// answer was given. Never fetch the current text to reconstruct the past.
export function speedRecordedSizes(events,level) {
  const runs=new Map();
  for(const event of events??[]){
    if(event?.type!=='speed.reading'||event.level!==level||typeof event.run!=='string'||
      !Number.isInteger(event.turn)||event.turn<1||event.turn>speedMaxLength)continue;
    const size=storedTextSize(event);
    if(!size)continue;
    if(!runs.has(event.run))runs.set(event.run,new Map());
    const sizes=runs.get(event.run);
    if(!sizes.has(event.turn))sizes.set(event.turn,size);
  }
  return runs;
}
export function sizeSpeedTurns(level,turns,recorded){
  return turns.map((turn,i)=>({...turn,...(storedTextSize(turn)??recorded?.get(i+1)??
    // Historical rounds explicitly marked Palabras consisted of single words.
    (level.unit==='palabra'?{words:1,letters:null}:{words:null,letters:null}))}));
}
export function speedRoundTextSize(level,turns,recorded,count=speedLength) {
  if(turns?.length!==count)return {words:level.unit==='palabra'?count:null,letters:null};
  const sizes=sizeSpeedTurns(level,turns,recorded);
  return {
    words:sizes.every(size=>size.words!==null)?sizes.reduce((n,size)=>n+size.words,0):null,
    letters:sizes.every(size=>size.letters!==null)?sizes.reduce((n,size)=>n+size.letters,0):null
  };
}
export function roundHistory(profile,level,period='all',now=new Date()) {
  const snapshots=[profile.speedResults?.[level.id],profile.speedRuns?.[level.id]]
    .map(state=>speedState(level,state)).filter(speedComplete);
  const byRun=new Map(snapshots.map(state=>[state.run,state]));
  const known=new Map(snapshots.map(state=>[state.run,speedEdition(level,state)]));
  const unique=new Map(), sizes=speedRecordedSizes(profile.events,level.id);
  for(const event of profile.events??[]){
    const count=event?.count??speedLength;
    if(event?.type!=='speed.completed'||event.level!==level.id||typeof event.run!=='string'||!event.run||
      !Number.isFinite(event.mean)||event.mean<0||event.mean>3600000||
      !Number.isInteger(event.first)||event.first<0||!validSpeedLength(count)||event.first>count||!inPeriod(event.at,period,now))continue;
    const edition=event.edition??known.get(event.run)??(level.edition?'anterior':'actual');
    const comparable=edition===(level.edition??'actual');
    const total=Number.isFinite(event.total)&&event.total>=0?event.total:event.mean*count;
    const snapshot=byRun.get(event.run);
    const turns=event.turns??snapshot?.results;
    const recorded=sizes.get(event.run);
    const recovered=speedRoundTextSize(level,Array.isArray(turns)?turns:null,recorded,count);
    const words=validWordTotal(event.words,count)?event.words:recovered.words;
    const letterTotal=Number.isSafeInteger(event.letters)&&event.letters>=words?event.letters:recovered.letters;
    const meanLetters=words&&letterTotal>=words?letterTotal/words:null;
    const validTurns=Array.isArray(turns)&&turns.length===count&&turns.every(turn=>Number.isInteger(turn?.ms)&&turn.ms>=0&&turn.ms<=3600000&&Number.isInteger(turn.misses)&&turn.misses>=0&&turn.misses<=3);
    if(!unique.has(event.run))unique.set(event.run,{run:event.run,at:event.at,mean:event.mean,total,count,first:event.first,comparable,edition,words,letters:meanLetters?letterTotal:null,meanLetters,
      ...(validTurns?{turns:sizeSpeedTurns(level,turns,recorded)}:{})});
  }
  return [...unique.values()].sort((a,b)=>a.at-b.at);
}

export function nextReadingLevel(profile,level) {
  const last=roundHistory(profile,level).filter(row=>row.comparable).slice(-2);
  return level.next&&level.goal&&last.length===2&&last.every(row=>row.first>=9&&row.mean<level.goal)?level.next:null;
}

// Start on display, stop on the explicit response. Abandoned/reloaded views do not
// become samples. No text, audio, or personal identifiers are included.
export function visibleReadingClock(doc,now=()=>performance.now()){
  let start=doc.hidden?null:now(),total=0,stopped=false,paused=false;
  const controller=new AbortController();
  const flush=()=>{if(start!==null)total+=Math.max(0,now()-start);start=null;};
  const resume=()=>{if(!doc.hidden&&!paused&&!stopped&&start===null)start=now();};
  doc.addEventListener('visibilitychange',()=>{flush();resume();},{signal:controller.signal});
  return {
    pause(){if(!stopped){flush();paused=true;}},
    resume(){paused=false;resume();},
    cancel(){stopped=true;controller.abort();},
    finish(){
      if(stopped)return null;
      stopped=true;controller.abort();flush();
      return Math.round(total);
    }
  };
}
export function logReadingTime(log,timer,mode,text,level,assisted=false,countUntimed=false){
  const ms=timer?.finish(), size=readingTextSize(text);
  if(!size.words||(ms==null&&(timer||!countUntimed)))return;
  const help=typeof assisted==='object'&&assisted!==null?
    {...assisted,assisted:Boolean(assisted.audioPlays||assisted.otherHelp)}:{assisted};
  log('reading.timed',{mode,level,ms:ms??null,...size,...help});
}
export function logReadingVolume(log,mode,text) {
  const size=readingTextSize(text);
  if(size.words)log('reading.volume',{mode,...size});
}
export const readingModeLabels={
  practice:'Historias de mi mundo',pizza:'La pizza de la fiesta',lantern:'El farol perdido',
  elves:'El escondite de los elfos','elves-short':'El escondite de los elfos (corto)',
  turns:'Lectura a turnos',words:'Construye y lee',dynamic:'Lectura dinámica',
  [curiosityGame.id]:curiosityGame.title,
  ...Object.fromEntries(illustratedStories.map(({id,title})=>[id,title]))
};
export function readingSamples(profile,period='all',now=new Date()) {
  const keys=readingEventKeys(profile.events);
  return (profile.events??[]).filter((event,index)=>readingAdjustment(profile,keys[index])!=='removed'&&event?.type==='reading.timed'&&Object.hasOwn(readingModeLabels,event.mode)&&
    Number.isInteger(event.ms)&&event.ms>=250&&event.ms<=3600000&&
    Number.isInteger(event.words)&&event.words>0&&inPeriod(event.at,period,now))
    .sort((a,b)=>b.at-a.at);
}

// The same saved turns feed this chart and the global daily totals.
export function dynamicReadingEvents(profile) {
  const turns=new Set();
  return (profile.events??[]).filter(event=>{
    if(event?.type!=='reading.timed'||event.mode!=='dynamic'||typeof event.run!=='string'||!event.run||
      !Number.isSafeInteger(event.turn)||event.turn<1||!Number.isSafeInteger(event.words)||event.words<1||
      !inPeriod(event.at,'all'))return false;
    const key=JSON.stringify([event.run,event.turn]);
    if(turns.has(key))return false;
    turns.add(key);
    return true;
  });
}
const promptKinds={
  vocabulary:'Palabras y expresiones',position:'Posición',order:'Orden',scene:'Escenas',facts:'Frases temáticas',figures:'Formas y colores'
};
export const dynamicPromptKey=({run,turn,promptId})=>JSON.stringify([run,turn,promptId]);
export function dynamicPromptEvents(profile) {
  const keys=new Set();
  return (profile.events??[]).filter(event=>{
    if(event?.type!=='dynamic.prompt'||typeof event.run!=='string'||!event.run||
      !Number.isSafeInteger(event.turn)||event.turn<1||typeof event.promptId!=='string'||!event.promptId||
      typeof event.text!=='string'||!event.text||!Object.hasOwn(promptKinds,event.kind)||!inPeriod(event.at,'all'))return false;
    const key=dynamicPromptKey(event);
    if(keys.has(key))return false;
    keys.add(key);
    return true;
  });
}
function dynamicHistory(profile,period) {
  const sessions=new Map(), now=new Date();
  const session=event=>{
    if(!sessions.has(event.run))sessions.set(event.run,
      {at:event.at,count:0,volume:0,usable:0,words:0,letters:0,total:0,letterMs:0,comparable:false,prompts:[],solved:new Map()});
    const row=sessions.get(event.run);
    row.at=Math.max(row.at,event.at);
    return row;
  };
  for(const event of dynamicPromptEvents(profile)){
    if(inPeriod(event.at,period,now))session(event).prompts.push(event);
  }
  for(const event of dynamicReadingEvents(profile)){
    if(!inPeriod(event.at,period,now))continue;
    const row=session(event);
    row.count++;
    row.volume+=event.words;
    row.solved.set(event.turn,event);
    if(event.assisted||event.misses||!validReadingPace(event.ms,event.words))continue;
    row.usable++;
    row.words+=event.words;
    row.total+=event.ms;
    if(Number.isSafeInteger(event.letters)&&event.letters>0){
      row.letters+=event.letters;
      row.letterMs+=event.ms;
    }
  }
  return [...sessions.values()].sort((a,b)=>a.at-b.at);
}

function dynamicPromptDetails(row){
  if(!row.prompts.length)return '<p class="muted">En esta sesión antigua no se guardó qué retos salieron.</p>';
  const list=[...row.prompts].sort((a,b)=>a.turn-b.turn||a.at-b.at);
  const mixes=Object.entries(promptKinds).map(([kind,label])=>[label,list.filter(event=>event.kind===kind).length])
    .filter(([,n])=>n).map(([label,n])=>esc(label)+': '+n);
  const tracked=row.prompts.filter(prompt=>row.solved.get(prompt.turn)?.promptId===prompt.promptId).length;
  return '<details class="reading-prompt-details"><summary>Ver qué retos salieron ('+list.length+')</summary>'+
    '<p class="muted">'+mixes.join(' · ')+'</p>'+
    (tracked<row.count?'<p class="muted">Parte de esta sesión se jugó antes de guardar el detalle.</p>':'')+
    '<ol>'+list.map(prompt=>{
      const answer=row.solved.get(prompt.turn);
      return '<li>'+esc(prompt.text)+' <small class="reading-pace">'+esc(promptKinds[prompt.kind])+' · '+
        (answer?.promptId!==prompt.promptId?'Sin resolver':Number.isFinite(answer.ms)?readingSeconds(answer.ms):'Resuelto')+'</small></li>';
    }).join('')+'</ol></details>';
}

const readingPace=(row,unit)=>unit==='letters'
  ?readingPaceValue(row.letterMs??row.total,row.letters,unit)
  :readingPaceValue(row.total,row.words,unit);

// Take the exact pace of a history point, not a second speed metric.
export function speedPaceReferences(profile,levels) {
  const latest=rows=>rows.findLast(row=>row.letters>0&&readingPace(row,'letters')>0);
  const own=levels.map(level=>[level.id,latest(roundHistory(profile,level))]);
  const recent=own.reduce((newest,[,row])=>row&&(!newest||row.at>newest.at)?row:newest,
    latest(dynamicHistory(profile,'all')));
  return new Map(own.map(([id,row])=>[id,row||recent?readingPace(row??recent,'letters'):null]));
}
export function estimateSpeedRound(level,round,secondsPer10Letters) {
  if(!(secondsPer10Letters>0)||!round?.length)return null;
  const items=round.map(turn=>speedItem(level,turn.id));
  if(items.some(item=>!item))return null;
  return items.reduce((letters,item)=>letters+readingTextSize(item.text).letters,0)*secondsPer10Letters/10;
}

function timeline(groups,unit,active) {
  const {label,suffix}=readingPaceUnits[unit];
  const hasDynamic=groups.some(([level])=>level===dynamicLevel);
  const series=(level,index)=>'reading-series-'+(level===dynamicLevel?'dynamic':index);
  const points=groups.flatMap(([level,rows],group)=>rows.map(row=>
    ({row,level,group,pace:readingPace(row,unit)}))).filter(point=>point.pace!==null).sort((a,b)=>a.row.at-b.row.at);
  const container='<div data-reading-units="'+unit+'"'+(active?'':' hidden')+'>';
  if(!points.length)return container+'<p>No hay rondas con recuento para esta medida.</p></div>';
  const total=groups.reduce((sum,[,rows])=>sum+rows.length,0);
  const first=points[0].row.at,last=points.at(-1).row.at;
  const x=at=>last===first?215:52+326*(at-first)/(last-first);
  const axisDate=timestamp=>chartDate.format(first)===chartDate.format(last)&&first!==last?chartTime.format(timestamp):chartDate.format(timestamp);
  const max=points.reduce((value,point)=>Math.max(value,point.pace),0.4);
  const scale=10**Math.floor(Math.log10(max/4));
  const step=[1,2,2.5,5,10].find(n=>n*scale>=max/4)*scale;
  const y=pace=>144-124*pace/(4*step);
  const hasGroup=new Set(points.map(point=>point.group));
  const pointLabel=({row,pace,level})=>chartSeconds.format(pace)+' '+suffix+' · '+levelLabel(level)+' · '+dateLabel.format(row.at);
  const segments=points.slice(1).map((next,i)=>{
    const prior=points[i], left=x(prior.row.at),right=x(next.row.at),from=y(prior.pace),to=y(next.pace);
    const mid=(left+right)/2;
    const comparable=prior.group===next.group&&prior.row.comparable&&next.row.comparable;
    return '<path class="reading-trendline '+(comparable?series(next.level,next.group):'reading-trendline--guide')+
      '" d="M'+left+' '+from+'C'+mid+' '+from+' '+mid+' '+to+' '+right+' '+to+'"/>';
  }).join('');
  return container+'<p class="muted">'+paceDirection(unit)+'</p><p class="reading-chart-value" aria-live="polite" data-reading-value>'+
    esc((hasDynamic?'Último registro: ':'Última ronda: ')+pointLabel(points.at(-1)))+'</p>'+
    '<svg class="reading-timeline" viewBox="0 0 400 178" role="img" aria-label="'+label+' en '+points.length+
    (hasDynamic?(points.length===1?' registro':' registros'):(points.length===1?' ronda':' rondas'))+'. Los valores exactos aparecen en el historial.">'+
    [0,1,2,3,4].map(tick=>{
      const pos=y(tick*step);
      return '<path class="reading-gridline" d="M52 '+pos+'H378"/><text x="45" y="'+(pos+4)+'" text-anchor="end">'+chartSeconds.format(tick*step)+'</text>';
    }).join('')+segments+
    points.map((point,i)=>'<circle class="'+series(point.level,point.group)+(point.row.comparable?'':' reading-point-unlinked')+
      (i===points.length-1?' reading-point-active':'')+'" cx="'+x(point.row.at)+'" cy="'+y(point.pace)+'" r="5" data-reading-point="'+esc(pointLabel(point))+'"><title>'+
      esc(pointLabel(point))+'</title></circle>').join('')+
    (first===last?'<text x="215" y="169" text-anchor="middle">'+chartDate.format(first)+'</text>':
      '<text x="52" y="169">'+axisDate(first)+'</text><text x="378" y="169" text-anchor="end">'+axisDate(last)+'</text>')+
    '</svg><ul class="reading-legend" aria-label="Niveles y modos">'+groups.map(([level],i)=>hasGroup.has(i)?
      '<li><span class="'+series(level,i)+'" aria-hidden="true"></span>'+esc(levelLabel(level))+'</li>':'').join('')+'</ul>'+
    (total>points.length?'<p class="muted">'+(hasDynamic?'Registros':'Rondas')+' con datos para esta medida: '+points.length+' de '+total+'.</p>':'')+'</div>';
}

function trend(groups,preferred) {
  if(!groups.some(([,rows])=>rows.some(row=>row.words)))return '<p>No hay rondas con recuento de palabras para dibujar aún.</p>';
  const units=Object.entries(readingPaceUnits).filter(([id])=>id!=='letters'||groups.some(([,rows])=>rows.some(row=>row.letters)));
  const unit=units.some(([id])=>id===preferred)?preferred:'words';
  return '<figure class="reading-overview" data-reading-chart><figcaption><strong>Ritmo en el juego</strong></figcaption>'+
    '<label class="reading-chart-control">Medida <select data-reading-metric>'+
    units.map(([key,{label}])=>'<option value="'+key+'"'+(unit===key?' selected':'')+'>'+label+'</option>').join('')+
    '</select></label>'+
    units.map(([key])=>timeline(groups,key,unit===key)).join('')+
    '<p class="muted">Toca un punto para ver su valor. El tramo discontinuo une niveles o formatos distintos: sirve de guía, no mide mejora. El reloj incluye elegir el dibujo.</p></figure>';
}

export function bindRoundHistoryChart(root,onMetric=()=>{}) {
  const chart=root.querySelector('[data-reading-chart]');
  if(!chart)return;
  chart.querySelector('[data-reading-metric]')?.addEventListener('change',event=>{
    const unit=event.currentTarget.value;
    for(const plot of chart.querySelectorAll('[data-reading-units]'))plot.hidden=plot.dataset.readingUnits!==unit;
    onMetric(unit);
  });
  for(const svg of chart.querySelectorAll('svg'))svg.addEventListener('click',event=>{
    const box=svg.getBoundingClientRect();
    const matrix=svg.getScreenCTM();
    if(!matrix||!box.width)return;
    const center=svg.createSVGPoint();
    let closest=null,distance=22;
    for(const dot of svg.querySelectorAll('[data-reading-point]')){
      center.x=dot.cx.baseVal.value;
      center.y=dot.cy.baseVal.value;
      const pixel=center.matrixTransform(matrix);
      const delta=Math.hypot(event.clientX-pixel.x,event.clientY-pixel.y);
      if(delta<distance){closest=dot;distance=delta;}
    }
    if(!closest)return;
    svg.querySelector('.reading-point-active')?.classList.remove('reading-point-active');
    closest.classList.add('reading-point-active');
    svg.parentElement.querySelector('[data-reading-value]').textContent=closest.dataset.readingPoint;
  });
}
export function roundHistoryMarkup(profile,levels,period='all',{allowDelete=false,metric='words'}={}) {
  const groups=levels.map(level=>[level,roundHistory(profile,level,period)]);
  const dynamic=dynamicHistory(profile,period);
  if(dynamic.length)groups.push([dynamicLevel,dynamic]);
  const populated=groups.filter(([,rows])=>rows.length);
  if(!populated.length)return '<p>Aún no hay rondas en este periodo. Termina una en el Reto de lectura para empezar el historial.</p>';
  return trend(groups,metric)+populated.map(([level,rows])=>level===dynamicLevel?
    '<details class="reading-history-group" data-reading-level="dynamic"'+(populated.length===1?' open':'')+'><summary>'+
    level.title+' · '+rows.length+(rows.length===1?' sesión':' sesiones')+'</summary>'+
    '<p class="muted">Cada punto resume una sesión, aunque siga abierta. Los tiempos atípicos y los reintentos cuentan como práctica, no para el ritmo.</p>'+
    '<ol class="reading-entries">'+[...rows].reverse().map(row=>
      '<li><time datetime="'+new Date(row.at).toISOString()+'">'+esc(dateLabel.format(row.at))+'</time>'+
      '<span>'+row.volume+(row.volume===1?' palabra':' palabras')+' · '+row.count+(row.count===1?' reto':' retos')+'</span>'+
      '<small class="reading-pace">'+(row.words?
        chartSeconds.format(readingPace(row,'words'))+' s/palabra'+
        (row.letters?' · '+chartSeconds.format(readingPace(row,'letters'))+' s/10 letras':'')+
        ' · '+row.usable+' de '+row.count+' con tiempo válido':'Sin tiempo válido para el ritmo')+'</small>'+dynamicPromptDetails(row)+'</li>'
    ).join('')+'</ol></details>':

    '<details class="reading-history-group" data-reading-level="'+esc(level.id)+'"'+(populated.length===1?' open':'')+'><summary>'+
      esc(level.unit?level.title:levelLabel(level)+' · '+level.title)+' · '+rows.length+(rows.length===1?' ronda':' rondas')+'</summary>'+
    '<ol class="reading-entries">'+[...rows].reverse().map(row=>
      '<li><div class="reading-entry"><div><time datetime="'+new Date(row.at).toISOString()+'">'+esc(dateLabel.format(row.at))+'</time>'+
      '<span>Media: <strong>'+readingSeconds(row.mean)+'</strong> · Total: '+readingSeconds(row.total)+
      ' · '+row.first+' de '+row.count+' a la primera'+(row.comparable?'':row.edition==='filtros'?' · Mezcla de longitudes distinta':row.edition==='duracion-variable'?'':' · Formato anterior o mixto')+'</span>'+
      '<small class="reading-pace">'+(row.words?chartSeconds.format(readingPace(row,'words'))+' s/palabra · '+row.words+' palabras'+
        (row.meanLetters?' · '+chartSeconds.format(readingPace(row,'letters'))+' s/10 letras · '+chartSeconds.format(row.meanLetters)+' letras por palabra de media':''):
        'Sin recuento de palabras')+'</small></div>'+
      (allowDelete?'<button type="button" class="'+buttonClass('quiet')+'" data-delete-reading="'+esc(row.run)+'" aria-label="'+
        esc('Borrar ronda de '+levelLabel(level).toLowerCase()+' del '+dateLabel.format(row.at))+'">Borrar</button>':'')+'</div>'+
      (row.turns?'<details><summary>Ver los tiempos</summary><ol>'+row.turns.map(turn=>
        '<li>'+readingSeconds(turn.ms)+(turn.misses?' · '+turn.misses+(turn.misses===1?' reintento':' reintentos'):'')+'</li>').join('')+'</ol></details>':'')+
      '</li>').join('')+'</ol></details>').join('');
}
export function readingSamplesMarkup(profile,period='all') {
  const rows=readingSamples(profile,period).filter(row=>row.mode!=='dynamic');
  if(!rows.length)return '<p>Aún no hay tiempos de otros juegos en este periodo.</p>';
  return Object.entries(readingModeLabels).map(([mode,label])=>{
    const group=rows.filter(row=>row.mode===mode);
    if(!group.length)return '';
    return '<details class="reading-history-group"><summary>'+esc(label)+' · '+group.length+
      (group.length===1?' lectura':' lecturas')+'</summary><ol class="reading-entries">'+group.map(row=>
      '<li><time datetime="'+new Date(row.at).toISOString()+'">'+esc(dateLabel.format(row.at))+'</time><span>'+
      readingSeconds(row.ms)+' · '+row.words+(row.words===1?' palabra':' palabras')+
      (row.assisted?' · Con audio':'')+'</span></li>').join('')+'</ol></details>';
  }).join('');
}
