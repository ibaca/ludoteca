import test from 'node:test';
import assert from 'node:assert/strict';
import {nextReadingLevel,roundHistory,roundHistoryMarkup,readingSamples,speedRecordedSizes,speedRoundTextSize,visibleReadingClock} from '../src/reading-history.js';
import {speedLevels} from '../src/speed-content.js';
import {countWords} from '../src/metrics.js';
import {answerSpeed,startSpeed} from '../src/speed-engine.js';

const at=new Date(2026,11,8,15,0).getTime();
const round=(level,run,mean,first,fields={})=>({type:'speed.completed',at,level,run,mean,first,...fields});
test('existing events give a dated round total, deduplicated and scoped to the profile and level',()=>{
  const [a,b,c]=speedLevels;
  const profile={events:[round('1','old',5000,10),round('1','old',5000,10),round('2','second',5000,9),
    round('1','today',4000,10,{at:at+3000,total:40000}),round('3','unknown',4000,10)]};
  assert.deepEqual(roundHistory(profile,a).map(row=>[row.run,row.total]),[['old',50000],['today',40000]]);
  assert.equal(roundHistory(profile,b).length,1);
  assert.equal(roundHistory(profile,c)[0].comparable,false);
  assert.equal(roundHistory(profile,a,'today',new Date(at+86400000)).length,0);
  assert.equal(roundHistory({events:[]},a).length,0);
  assert.match(roundHistoryMarkup(profile,[a]),/50,0 s/);
  assert.match(roundHistoryMarkup(profile,[c]),/Formato anterior o mixto/);
});

test('level suggestion uses two comparable accurate rounds below the target, never a one-off',()=>{
  const c=speedLevels[2];
  const options={edition:c.edition};
  const old=round('3','old',4000,10);
  const a=round('3','a',4890,9,options), b=round('3','b',4999,10,options);
  assert.equal(nextReadingLevel({events:[old,a]},c),null);
  assert.equal(nextReadingLevel({events:[old,a,b]},c),'4');
  assert.equal(nextReadingLevel({events:[old,a,{...b,mean:5000}]},c),null);
  assert.equal(nextReadingLevel({events:[old,a,{...b,first:8}]},c),null);
  assert.equal(nextReadingLevel({events:[old,a,a]},c),null);
});

test('reading timer excludes hidden intervals, is one-shot and lets abandoned reads be dropped',()=>{
  const doc=new EventTarget();
  doc.hidden=false;
  let now=0;
  const timer=visibleReadingClock(doc,()=>now);
  now=1500;doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
  now=9300;doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
  now=9900;
  assert.equal(timer.finish(),2100);
  assert.equal(timer.finish(),null);
  const abandoned=visibleReadingClock(doc,()=>now);
  now+=2000;abandoned.cancel();
  assert.equal(abandoned.finish(),null);
  assert.equal(readingSamples({events:[{type:'reading.timed',at,mode:'practice',ms:2100,words:5},
    {type:'reading.timed',at,mode:'not-a-game',ms:2100,words:5},round('1','x',5000,10)]}).length,1);
});

test('one chronological chart divides round time by actual words across levels',()=>{
  const [shapes,scenes,,,paragraphs,words]=speedLevels;
  let snapshot=startSpeed(shapes,{maxWords:100,avoid:''},'saved',()=>0.5);
  for(const {id} of snapshot.round) snapshot=answerSpeed(shapes,snapshot,shapes.items.find(item=>item.id===id).correct,2000).state;
  const sum=snapshot.round.reduce((n,{id})=>n+countWords(shapes.items.find(i=>i.id===id).text),0);
  const letters=snapshot.round.reduce((n,{id})=>n+
    shapes.items.find(i=>i.id===id).text.match(/\p{L}/gu).length,0);
  assert.deepEqual(speedRoundTextSize(shapes,snapshot.results),{words:sum,letters});
  assert.deepEqual(speedRoundTextSize(words,null),{words:10,letters:null});
  const profile={speedResults:{1:snapshot},events:[
    round('5','latest',10000,10,{at:at+86400000,total:100000,words:100,letters:350,adjusted:25000}),
    round('palabras','words',1500,9,{at:at-86400000,adjusted:3000,edition:words.edition}),
    round('1','saved',2000,10),
    round('2','older',3000,10,{at:at-100000000})]};
  assert.equal(roundHistory(profile,words)[0].words,10);
  assert.equal(roundHistory(profile,shapes)[0].words,sum);
  assert.equal(roundHistory(profile,scenes)[0].words,null);
  const markup=roundHistoryMarkup(profile,[shapes,scenes,paragraphs,words],'all',{allowDelete:true});
  assert.equal((markup.match(/data-reading-chart>/g)??[]).length,1);
  const [byWords,byLetters,byMinute]=markup.split(/data-reading-units="(?:letters|wpm)"/);
  assert.match(byLetters,/^ hidden>/);
  assert.equal((byWords.match(/<circle /g)??[]).length,3);
  assert.equal((byLetters.match(/<circle /g)??[]).length,2);
  assert.match(byWords,/<title>1,5 s\/palabra · Palabras[^<]*<\/title>.*<title>[^<]*Nivel 1[^<]*<\/title>.*<title>1 s\/palabra · Nivel 5[^<]*<\/title>/);
  assert.match(byLetters,/2,86 s\/10 letras · Nivel 5/);
  assert.match(byLetters,/2 de 4/);
  assert.match(byMinute,/40 pal\/min · Palabras/);
  assert.match(byMinute,/60 pal\/min · Nivel 5/);
  assert.equal((byMinute.match(/<circle /g)??[]).length,3);
  assert.match(markup,/Sin recuento de palabras/);
  assert.match(markup,/3,5 letras por palabra de media/);
  assert.equal((byWords.match(/reading-trendline--guide/g)??[]).length,2);
  assert.match(byWords,/<path class="reading-trendline reading-trendline--guide" d="M[^"]+C[^"]+"/);
  profile.events.push(round('palabras','later-words',2000,10,{at:at-1000,edition:words.edition}));
  const repeat=roundHistoryMarkup(profile,[shapes,scenes,paragraphs,words],'all',{metric:'letters'});
  assert.match(repeat,/<path class="reading-trendline reading-series-3" d="M[^"]+C[^"]+"/);
  assert.match(repeat,/data-reading-units="words" hidden/);
  assert.match(repeat,/data-reading-units="letters">/);
  profile.events.push(round('palabras','filtered',4000,10,{at:at+2500,edition:'filtros'}));
  const filtered=roundHistoryMarkup(profile,[words]);
  assert.match(filtered,/Mezcla de longitudes distinta/);
  assert.match(filtered,/reading-point-unlinked/);
  assert.equal((markup.match(/data-delete-reading=/g)??[]).length,4);
  assert.doesNotMatch(roundHistoryMarkup(profile,[words]),/data-delete-reading=/);
});

test('dynamic reading joins the normalized chart before finishing without duplicating saved turns',()=>{
  const dynamic=(turn,words,letters,ms,extra={})=>({type:'reading.timed',mode:'dynamic',run:'dynamic-run',at:at+turn,turn,words,letters,ms,...extra});
  const profile={events:[
    round('1','fixed',2000,10,{words:40,letters:142}),
    dynamic(1,1,5,2200),dynamic(1,1,5,2200),
    dynamic(2,3,15,3800),dynamic(3,5,null,6000),
    dynamic(4,4,20,95000),dynamic(5,2,8,2000,{misses:1}),
  ]};
  const markup=roundHistoryMarkup(profile,speedLevels,'all',{allowDelete:true});
  assert.match(markup,/Lectura dinámica · 1 sesión/);
  assert.match(markup,/15 palabras · 5 retos/);
  assert.match(markup,/1,33 s\/palabra · 3 s\/10 letras · 3 de 5 con tiempo válido/);
  assert.match(markup,/data-reading-point="1,33 s\/palabra · Lectura dinámica/);
  assert.match(markup,/data-reading-point="3 s\/10 letras · Lectura dinámica/);
  assert.match(markup,/reading-series-dynamic reading-point-unlinked/);
  assert.match(markup,/reading-trendline--guide/);
  assert.equal((markup.match(/data-delete-reading=/g)??[]).length,1);
  const invalid=roundHistoryMarkup({events:[dynamic(1,1,5,50000)]},speedLevels);
  assert.match(invalid,/1 palabra · 1 reto/);
  assert.match(invalid,/Sin tiempo válido para el ritmo/);
  assert.doesNotMatch(invalid,/<circle/);
});

test('an open dialogue suspends reading across visibility changes',()=>{
  let t=0;
  const doc=new EventTarget();
  doc.hidden=false;
  const timer=visibleReadingClock(doc,()=>t);
  t=125;
  timer.pause();
  t=250;
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
  t=500;
  doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
  t=900;
  timer.resume();
  t=1100;
  assert.equal(timer.finish(),325);
});

test('speed keeps the length of the words actually answered after text edits',()=>{
  const level=speedLevels[0];
  const start=startSpeed(level,{},'edits',()=>0.5);
  const items=level.items.map(item=>({...item,text:'Luz.'}));
  items.find(item=>item.id===start.round[0].id).text='Dos luces.';
  const original={...level,items};
  const first=answerSpeed(original,start,items.find(item=>item.id===start.round[0].id).correct,1000).state;
  const [record]=first.results;
  assert.deepEqual({words:record.words,letters:record.letters},{words:2,letters:8});

  const edited={...original,items:items.map(item=>({...item,text:'Una luz muy clara.'}))};
  const legacy={...first,results:[{ms:1000,misses:0}]};
  const savedCounts={type:'speed.reading',at,level:level.id,run:start.run,turn:1,...record};
  const rest=initial=>start.round.slice(1).reduce((state,{id})=>
    answerSpeed(edited,state,edited.items.find(item=>item.id===id).correct,1000).state,initial);
  const played=rest(first),resumed=rest(legacy);
  const counts=speedRecordedSizes([savedCounts],level.id).get(start.run);
  assert.deepEqual(speedRoundTextSize(edited,played.results),{words:38,letters:134});
  assert.deepEqual(speedRoundTextSize(edited,resumed.results,counts),{words:38,letters:134});
  assert.deepEqual(speedRoundTextSize(edited,resumed.results),{words:null,letters:null});

  const unknown=round(level.id,'unknown',1000,10,{turns:resumed.results.map(({ms,misses})=>({ms,misses}))});
  assert.equal(roundHistory({events:[unknown]},edited)[0].words,null);
  assert.equal(roundHistory({events:[unknown]},edited)[0].total,10000);
  const profile={events:[savedCounts,round(level.id,start.run,1000,10,{turns:resumed.results})]};
  assert.equal(roundHistory(profile,edited)[0].words,38);
});
