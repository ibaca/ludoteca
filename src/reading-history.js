import {countWords} from './metrics.js';
import {hasRetiredTurns,speedLength,speedState} from './speed-engine.js';

export const readingSeconds=ms=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1}).format(ms/1000)+' s';
const dateLabel=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function inPeriod(at,period,now) {
  return Number.isFinite(at)&&at>=0&&at<=8640000000000000&&(period==='all'||
    at>=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(period==='week'?6:0)).getTime());
}

export function roundHistory(profile,level,period='all',now=new Date()) {
  const snapshots=[profile.speedResults?.[level.id],profile.speedRuns?.[level.id]]
    .map(state=>speedState(level,state)).filter(state=>state?.results.length===speedLength);
  const snapshotTurns=new Map(snapshots.map(state=>[state.run,state.results]));
  const known=new Map(snapshots.map(state=>[state.run,hasRetiredTurns(level,state)?'anterior':level.edition??'actual']));
  const unique=new Map();
  for(const event of profile.events??[]){
    if(event?.type!=='speed.completed'||event.level!==level.id||typeof event.run!=='string'||!event.run||
      !Number.isFinite(event.mean)||event.mean<0||event.mean>3600000||
      !Number.isInteger(event.first)||event.first<0||event.first>speedLength||!inPeriod(event.at,period,now))continue;
    const comparable=(event.edition??known.get(event.run)??(level.edition?'anterior':'actual'))===(level.edition??'actual');
    const total=Number.isFinite(event.total)&&event.total>=0?event.total:event.mean*speedLength;
    const turns=event.turns??snapshotTurns.get(event.run);
    const validTurns=Array.isArray(turns)&&turns.length===speedLength&&turns.every(turn=>Number.isInteger(turn?.ms)&&turn.ms>=0&&turn.ms<=3600000&&Number.isInteger(turn.misses)&&turn.misses>=0&&turn.misses<=3);
    if(!unique.has(event.run))unique.set(event.run,{run:event.run,at:event.at,mean:event.mean,total,first:event.first,comparable,
      ...(validTurns?{turns}:{})});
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
  let start=doc.hidden?null:now(),total=0,stopped=false;
  const controller=new AbortController();
  const flush=()=>{if(start!==null)total+=Math.max(0,now()-start);start=null;};
  doc.addEventListener('visibilitychange',()=>{
    flush();
    if(!doc.hidden)start=now();
  },{signal:controller.signal});
  return {
    cancel(){stopped=true;controller.abort();},
    finish(){
      if(stopped)return null;
      stopped=true;controller.abort();flush();
      return total>=250&&total<=3600000?Math.round(total):null;
    }
  };
}
export function logReadingTime(log,timer,mode,text,level,assisted=false){
  const ms=timer?.finish(),words=countWords(text);
  if(ms!=null&&words)log('reading.timed',{mode,level,ms,words,assisted});
}
const modes={
  practice:'Historias de mi mundo',pizza:'La pizza de la fiesta',lantern:'El farol perdido',
  elves:'El escondite de los elfos','elves-short':'El escondite de los elfos (corto)',
  turns:'Lectura a turnos',words:'Construye y lee'
};
export function readingSamples(profile,period='all',now=new Date()) {
  return (profile.events??[]).filter(event=>event?.type==='reading.timed'&&Object.hasOwn(modes,event.mode)&&
    Number.isInteger(event.ms)&&event.ms>=250&&event.ms<=3600000&&
    Number.isInteger(event.words)&&event.words>0&&inPeriod(event.at,period,now))
    .sort((a,b)=>b.at-a.at);
}

function trend(rows) {
  const recent=rows.filter(row=>row.comparable).slice(-12);
  if(!recent.length)return '';
  const max=Math.max(1000,...recent.map(row=>row.mean));
  return '<figure class="reading-trend"><figcaption>Media por reto · '+recent.length+' últimas rondas comparables</figcaption>'+
    '<ol class="speed-chart" aria-label="De la ronda más antigua a la más reciente">'+recent.map(row=>
      '<li><time datetime="'+new Date(row.at).toISOString()+'">'+esc(dateLabel.format(row.at))+'</time>'+
      '<span class="speed-bar-track" aria-hidden="true"><span class="speed-bar" style="--bar:'+((row.mean/max)*100).toFixed(2)+'%"></span></span>'+
      '<span>'+readingSeconds(row.mean)+'</span></li>').join('')+'</ol></figure>';
}
export function roundHistoryMarkup(profile,levels,period='all') {
  const groups=levels.map(level=>[level,roundHistory(profile,level,period)]);
  const populated=groups.filter(([,rows])=>rows.length);
  if(!populated.length)return '<p>Aún no hay rondas en este periodo. Termina una en el Reto de lectura para empezar el historial.</p>';
  return populated.map(([level,rows])=>
    '<details class="reading-history-group"'+(populated.length===1?' open':'')+'><summary>'+
      esc(level.unit?level.title:'Nivel '+level.id+' · '+level.title)+' · '+rows.length+(rows.length===1?' ronda':' rondas')+'</summary>'+
    trend(rows)+'<ol class="reading-entries">'+[...rows].reverse().map(row=>
      '<li><time datetime="'+new Date(row.at).toISOString()+'">'+esc(dateLabel.format(row.at))+'</time>'+
      '<span>Media: <strong>'+readingSeconds(row.mean)+'</strong> · Total: '+readingSeconds(row.total)+
      ' · '+row.first+' de 10 a la primera'+(row.comparable?'':' · Formato anterior o mixto')+'</span>'+
      (row.turns?'<details><summary>Ver los diez tiempos</summary><ol>'+row.turns.map(turn=>
        '<li>'+readingSeconds(turn.ms)+(turn.misses?' · '+turn.misses+(turn.misses===1?' reintento':' reintentos'):'')+'</li>').join('')+'</ol></details>':'')+
      '</li>').join('')+'</ol></details>').join('');
}
export function readingSamplesMarkup(profile,period='all') {
  const rows=readingSamples(profile,period);
  if(!rows.length)return '<p>Aún no hay tiempos de otros juegos en este periodo.</p>';
  return Object.entries(modes).map(([mode,label])=>{
    const group=rows.filter(row=>row.mode===mode);
    if(!group.length)return '';
    return '<details class="reading-history-group"><summary>'+esc(label)+' · '+group.length+
      (group.length===1?' lectura':' lecturas')+'</summary><ol class="reading-entries">'+group.map(row=>
      '<li><time datetime="'+new Date(row.at).toISOString()+'">'+esc(dateLabel.format(row.at))+'</time><span>'+
      readingSeconds(row.ms)+' · '+row.words+(row.words===1?' palabra':' palabras')+
      (row.assisted?' · Con audio':'')+'</span></li>').join('')+'</ol></details>';
  }).join('');
}
