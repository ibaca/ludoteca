import {adjustReadings} from '../src/reading-adjustments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyPaceExclusion,dayPace,globalReadingDays,globalReadingSamples,validReadingPace,readingSessions} from '../src/global-reading.js';
import {globalReadingDayDetails,globalReadingMarkup} from '../src/global-reading-view.js';
import {logReadingTime,visibleReadingClock} from '../src/reading-history.js';
import {withoutSpeedRound} from '../src/speed-history-removal.js';
import {speedLevels} from '../src/speed-content.js';
import {evolutionPath,evolutionRoute,screenFromHash,gameScreen} from '../src/navigation.js';
import {readingPaceValue} from '../src/reading-pace.js';
import {loadEvolutionPreferences,saveEvolutionPreferences} from '../src/evolution-preferences.js';

const now=new Date(2026,11,9,13), at=now.getTime();
const timed=(mode,words,letters,ms,extra={})=>({type:'reading.timed',at,mode,words,letters,ms,...extra});
const volume=(mode,words,letters)=>({type:'reading.volume',at,mode,words,letters});
const turn=(run,index,words,letters,ms,extra={})=>({type:'speed.reading',at,level:'palabras',run,turn:index,words,letters,ms,...extra});
const complete=(level,run,extra={})=>({type:'speed.completed',at,level,run,mean:1000,first:10,...extra});

test('counts completed reading across games, but only uses plausible unaided samples for weighted pace',()=>{
  const events=[timed('practice',3,10,3000),timed('pizza',9,35,6000),
    timed('lantern',5,20,90000),timed('turns',4,15,2000,{assisted:true,audioPlays:2}),
    timed('words',4,15,2000),volume('words',1,5),volume('dictation',5,18),
    timed('elves',2,9,12),timed('elves-short',7,25,null),
    turn('speed',1,1,4,1250),turn('speed',2,1,4,900,{misses:1}),
    {type:'completed',words:3,at},{type:'pizza.chapter',words:9,at}];
  const samples=globalReadingSamples({events});
  const day=globalReadingDays(samples,{now}).at(-1);
  assert.equal(day.words,42);
  assert.equal(day.usable,4);
  assert.equal(day.excluded,5);
  assert.equal(day.countOnly,2);
  assert.equal(dayPace(day,'words'),12250/17000);
  assert.equal(dayPace(day,'letters'),12250/6400);
  const filtered=globalReadingDays(samples,{now,readingOnly:true}).at(-1);
  assert.equal(filtered.words,day.words);
  assert.equal(dayPace(filtered,'words'),11000/16000);
  const construct=globalReadingDays(samples,{now,mode:'words'}).at(-1);
  assert.equal(construct.words,5);
  assert.equal(dayPace(construct,'words'),0.5);
  assert.equal(dayPace(globalReadingDays(samples,{now,mode:'dictation'}).at(-1),'words'),null);
  assert.equal(validReadingPace(11000,1),true);
  assert.equal(validReadingPace(11001,1),false);
  assert.equal(validReadingPace(null,1),false);
});

test('partial rounds are dated per turn, history is not double counted, deleted rounds vanish globally',()=>{
  const midnight=new Date(2026,11,9).getTime();
  const events=[turn('test',1,1,4,900,{at:midnight-5}),turn('test',1,1,4,900,{at:midnight-5}),
    ...Array.from({length:9},(_,i)=>turn('test',i+2,1,4,1000)),
    complete('palabras','test',{words:10,readingVersion:1,turns:Array.from({length:10},()=>({ms:1000,misses:0}))}),
    turn('partial',1,1,3,2000),complete('1','old',{words:42,letters:180})];
  const profile={events},days=globalReadingDays(globalReadingSamples(profile),{now,days:2});
  assert.equal(days[0].words,1);
  assert.equal(days[1].words,52);
  assert.equal(days[1].timedWords,10);
  const updated=withoutSpeedRound(profile,speedLevels.find(level=>level.id==='palabras'),'test');
  const after=globalReadingDays(globalReadingSamples(updated),{now,days:2});
  assert.equal(after[0].words,0);
  assert.equal(after[1].words,43);
  assert.equal(after[1].timedWords,1);
  assert.equal(updated.events.some(e=>e.run==='test'),false);
});

test('missing historical letters do not supply timing to the letters denominator',()=>{
  const samples=globalReadingSamples({events:[timed('practice',3,undefined,9000),timed('words',6,20,4000)]});
  const day=globalReadingDays(samples,{now}).at(-1);
  assert.equal(dayPace(day,'words'),13/9);
  assert.equal(dayPace(day,'letters'),2);
  assert.match(globalReadingMarkup(samples,{now,metric:'letters'}),/2 s\/10 letras/);
  assert.match(globalReadingMarkup(samples,{now,metric:'letters'}),/1 con tiempo válido · 1 fuera de la media/);
  assert.equal(screenFromHash('#estadisticas'),'estadisticas');
  assert.equal(gameScreen('estadisticas'),false);
});

test('closing a reading logs duration once, independently of any later answer',()=>{
  let t=100;
  const doc=new EventTarget();
  doc.hidden=false;
  const timer=visibleReadingClock(doc,()=>t), logged=[];
  const log=(type,fields)=>logged.push({type,...fields});
  t=4100;
  logReadingTime(log,timer,'pizza','Ana leyó aquí.',1);
  t=18100;
  logReadingTime(log,timer,'pizza','Ana leyó aquí.',1);
  assert.deepEqual(logged,[{type:'reading.timed',mode:'pizza',level:1,ms:4000,words:3,letters:11,assisted:false}]);
});


test('legacy chapter credits add volume only until direct reading records exist for that activity',()=>{
  const events=[{type:'pizza.chapter',at:at-1000,words:5},{type:'completed',at:at-500,words:20},
    timed('pizza',3,10,2000),{type:'pizza.chapter',at:at+10,words:3}];
  const day=globalReadingDays(globalReadingSamples({events}),{now}).at(-1);
  assert.equal(day.words,28);
  assert.equal(day.countOnly,2);
  assert.equal(day.timedWords,3);
  assert.equal(dayPace(day,'words'),2/3);
});

test('fixed reading uses stored turn sizes without recovering lengths from a changed catalog',()=>{
  const sizes=[{ms:900,misses:0,words:2,letters:8},
    ...Array.from({length:9},()=>({ms:2400,misses:0,words:4,letters:14}))];
  const events=[{...turn('edit',1,2,8,900),level:'1'},
    complete('1','edit',{turns:sizes,words:38,letters:134,readingVersion:1}),
    complete('1','no-size',{turns:sizes.map(({ms,misses})=>({ms,misses}))})];
  const samples=globalReadingSamples({events});
  assert.equal(samples.length,10);
  assert.equal(samples.reduce((sum,row)=>sum+row.words,0),38);
  assert.equal(samples.reduce((sum,row)=>sum+row.letters,0),134);
});


test('words per minute uses the same weighted words and time, never an estimate from letters',()=>{
  const samples=globalReadingSamples({events:[
    timed('practice',3,undefined,9000),timed('words',6,20,4000),
    timed('pizza',5,25,1000,{assisted:true,audioPlays:2}),volume('dictation',30,100)
  ]});
  const day=globalReadingDays(samples,{now}).at(-1);
  assert.equal(dayPace(day,'wpm'),60000*9/13000);
  assert.equal(readingPaceValue(0,5,'wpm'),null);
  assert.equal(readingPaceValue(2000,null,'wpm'),null);
  assert.match(globalReadingMarkup(samples,{now,metric:'wpm'}),/41,54 pal\/min/);
  assert.match(globalReadingMarkup(samples,{now,metric:'wpm'}),/Más es más rápido/);
});

test('both evolution tabs and the legacy history URL resolve without changing the last game',()=>{
  for(const section of ['general','reto'])for(const fromFamily of [true,false]){
    const path=evolutionPath(section,fromFamily);
    assert.deepEqual(evolutionRoute(path),{section,fromFamily});
    assert.equal(screenFromHash('#'+path),path);
    assert.equal(gameScreen(path),false);
  }
  assert.deepEqual(evolutionRoute('reto-lectura/historial'),{section:'reto',fromFamily:false});
  assert.equal(gameScreen('reto-lectura/historial'),false);
});

test('each daily sample explains exclusion without losing its actual seconds or words',()=>{
  const samples=globalReadingSamples({events:[
    timed('practice',20,85,200000),
    timed('practice',5,24,100),
    timed('practice',6,35,6000,{assisted:true}),
    turn('demo',1,1,4,1200,{misses:1}),
    timed('practice',3,null,3000),
    timed('practice',3,null,null),
    volume('dictation',7,20),
    turn('demo',2,1,2,1000)
  ]});
  const day=globalReadingDays(samples,{now,readingOnly:true}).at(-1);
  assert.equal(day.words,46);
  assert.equal(day.usable,1);
  assert.equal(day.excluded,6);
  assert.equal(day.samples[0].elapsed,200000);
  assert.equal(day.samples[0].ms,null);
  assert.deepEqual(day.samples.map(s=>dailyPaceExclusion(s,{metric:'letters',readingOnly:true})),
    ['too-long','too-short','assisted','retry','no-letters','no-time','volume','filtered']);
  const details=globalReadingDayDetails(day,{metric:'letters',readingOnly:true});
  assert.match(details,/20 palabras · 200 s/);
  assert.match(details,/Supera el límite de 158 s para este texto \(mín\. 7,59 pal\/min\)/);
  assert.match(details,/20 palabras · 200 s .*?\(6 pal\/min\)/);
  assert.match(details,/data-pace-status="excluded"/);
  assert.match(details,/data-pace-status="volume".*?Sin tiempo guardado<\/span>/);
  assert.match(details,/Hubo un reintento/);
  assert.match(details,/No hay recuento de letras/);
  assert.match(details,/El filtro actual excluye/);
  assert.match(globalReadingDayDetails(day,{metric:'wpm'}),/En la media/);
});

test('text cutoff uses prior comparable unaided samples, not filters, future samples, or isolated interruptions',()=>{
  const past=Array.from({length:5},(_,i)=>timed('pizza',12,50,36000,{at:at-(5-i)*86400000}));
  const slower=timed('pizza',16,70,100000,{at:at-3000});
  const pause=timed('pizza',16,70,250000,{at:at-2000});
  const next=timed('pizza',16,70,80000,{at:at-1000});
  const otherMode=timed('arcoiris',16,70,80000);
  const samples=globalReadingSamples({events:[next,otherMode,pause,slower,...past.reverse()]});
  assert.equal(samples[0].limits.reference,3000);
  assert.equal(samples[1].limits.reference,null);
  assert.equal(samples[2].limits.reference,3000);
  assert.equal(samples[2].exclusion,'too-long');
  assert.equal(samples[3].limits.max,128000);
  assert.equal(samples[3].ms,100000);
  const day=globalReadingDays(samples,{now,days:1,mode:'pizza'}).at(-1);
  assert.equal(day.words,48);
  assert.equal(day.usable,2);
  assert.equal(day.excluded,1);
  const faster=Array.from({length:5},(_,i)=>timed('pizza',12,50,12000,{at:at-50000+i}));
  const [samePage]=globalReadingSamples({events:[slower,...faster]});
  assert.equal(samePage.limits.max,48000);
  assert.equal(samePage.exclusion,'too-long');
});

test('one use of audio counts, repeated audio and other hints do not, and legacy audio is explicit',()=>{
  const events=[timed('arcoiris',12,50,36000,{audioPlays:1,assisted:true}),
    timed('arcoiris',12,50,36000,{audioPlays:2,assisted:true}),
    timed('arcoiris',12,50,36000,{assisted:true}),
    timed('practice',12,50,36000,{audioPlays:1,otherHelp:true,assisted:true}),
    timed('practice',12,50,36000,{assisted:true})];
  const samples=globalReadingSamples({events});
  assert.deepEqual(samples.map(s=>s.exclusion),[null,'repeated-audio',null,'assisted','assisted']);
  assert.equal(samples[2].legacyAudio,true);
  const details=globalReadingDayDetails(globalReadingDays(samples,{now}).at(-1),{metric:'wpm'});
  assert.match(details,/Audio: 1 reproducción/);
  assert.match(details,/Se usó el audio 2 veces/);
  assert.match(details,/Audio: no se guardó cuántas veces/);
});

test('evolution filters persist per profile and reject invalid storage values',()=>{
  const entries=new Map(),storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
  const preferences={mode:'dictation',days:0,metric:'letters',readingOnly:true,referenceGrade:3};
  saveEvolutionPreferences(storage,'primero',preferences);
  assert.deepEqual(loadEvolutionPreferences(storage,'primero'),preferences);
  assert.deepEqual(loadEvolutionPreferences(storage,'otro'),{mode:'all',days:14,metric:'wpm',readingOnly:false,referenceGrade:0});
  saveEvolutionPreferences(storage,'primero',{mode:'inventado',days:-1,metric:'prototype',readingOnly:'yes',referenceGrade:7});
  assert.deepEqual(loadEvolutionPreferences(storage,'primero'),loadEvolutionPreferences(null,'primero'));
  assert.doesNotThrow(()=>saveEvolutionPreferences({setItem(){throw Error('disabled');}},'primero',preferences));
});


test('removing a trial and manually restoring a valid slow reading changes totals, never raw event data',()=>{
  const events=[timed('practice',3,10,3000),timed('pizza',20,80,200000),timed('pizza',6,24,5000,{assisted:true,audioPlays:2}),timed('pizza',4,16,null)];
  const profile={events},samples=globalReadingSamples(profile);
  const edited=adjustReadings(adjustReadings(profile,[samples[0].id],'removed'),[samples[1].id,samples[2].id,samples[3].id],'include');
  const rows=globalReadingSamples(edited),day=globalReadingDays(rows,{now}).at(-1);
  assert.equal(day.words,30);assert.equal(day.usable,1);assert.equal(dayPace(day,'wpm'),6);
  assert.deepEqual(rows.map(s=>s.exclusion),[null,'repeated-audio','no-time']);
  assert.equal(edited.events,events);assert.equal(events[1].ms,200000);
  const reset=adjustReadings(edited,[samples[1].id],'auto');
  assert.equal(globalReadingSamples(reset)[0].exclusion,'too-long');
  assert.equal(globalReadingSamples(adjustReadings(edited,[samples[0].id],'auto')).length,3);
});

test('daily history groups explicit sessions and nearby historical readings without changing totals',()=>{
  const events=[timed('pizza',10,40,30000,{at:at-8000000}),timed('pizza',5,20,15000,{at:at-7940000}),
    timed('pizza',8,30,20000,{at:at-3000000}),timed('pizza',2,10,10000,{at:at-2900000,session:'one',page:1}),
    timed('pizza',4,12,10000,{at:at-2800000,session:'one',page:2}),timed('pizza',3,12,10000,{at:at-2700000,session:'two',page:1})];
  const samples=globalReadingSamples({events}),groups=readingSessions(samples),day=globalReadingDays(samples,{now}).at(-1);
  assert.deepEqual(groups.map(g=>g.samples.length),[2,1,2,1]);
  assert.equal(groups.reduce((sum,g)=>sum+g.words,0),day.words);
  const markup=globalReadingDayDetails(day,{metric:'wpm'});
  assert.match(markup,/2 páginas · 6 palabras/);assert.match(markup,/Página 2/);assert.match(markup,/Borrar sesión/);
});
