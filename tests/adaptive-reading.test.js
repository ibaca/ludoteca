import test from 'node:test';
import assert from 'node:assert/strict';
import {adaptiveElapsed,adaptiveGoal,adaptiveGoalFor,adaptiveItem,adaptivePool,adaptiveState,answerAdaptive,pauseAdaptive,readyAdaptive,startAdaptive} from '../src/adaptive-reading.js';
import {adaptiveLongTexts,speedGame} from '../src/speed-content.js';
import {speedRoute} from '../src/speed-game.js';
import {gameRoute} from '../src/navigation.js';
import {globalReadingDays,globalReadingSamples,dayPace} from '../src/global-reading.js';

const settings={}, random=()=>0.4;
const start=band=>startAdaptive(settings,'run',band,random);
const item=state=>adaptiveItem(state.prompt.id);
const solve=(state,ms=2000)=>answerAdaptive(state,item(state).correct,ms,settings,random);

test('starts with words or short phrases and climbs slowly by actual text length',()=>{
  let state=start(0);
  assert.equal(item(state).words,1);
  assert.ok(item(start(1)).words>=4);
  state=solve(state).state;
  assert.equal(item(state).band,0);
  const longer=solve(state);
  assert.equal(longer.shift,1);
  assert.ok(item(longer.state).words>item(state).words);
  const before=item(longer.state).band;
  const steady=solve(solve(longer.state,10000).state,10000);
  assert.equal(item(steady.state).band,before);
  assert.equal(adaptivePool(settings).length,6);
  assert.ok(adaptiveLongTexts.every(prompt=>prompt.text.match(/\./g).length===4&&
    prompt.choices.length===4&&new Set(prompt.choices.map(ch=>ch.art.join('|'))).size===4));
});

test('one lapse does not change level; two slow or retry prompts do',()=>{
  const state=start(3);
  const firstSlow=solve(state,14000);
  assert.equal(firstSlow.shift,0);
  assert.equal(solve(firstSlow.state,14000).shift,-1);
  const distracted=solve(firstSlow.state,90000);
  assert.equal(distracted.shift,0);
  assert.equal(distracted.state.activeMs,firstSlow.state.activeMs+90000);
  const retry=answerAdaptive(state,(item(state).correct+1)%4,1400,settings,random);
  assert.equal(retry.kind,'retry');
  assert.equal(answerAdaptive(retry.state,retry.state.misses[0],2500,settings).kind,'ignore');
  const corrected=solve(retry.state);
  assert.equal(corrected.misses,1);
  assert.equal(corrected.state.solved,1);
  const secondWrong=answerAdaptive(corrected.state,(item(corrected.state).correct+1)%4,1500,settings,random);
  assert.equal(solve(secondWrong.state).shift,-1);
});

test('preserves prompt, shuffle and pause duration, respects filters and ends on the last answer',()=>{
  let state=start(5);
  const saved=pauseAdaptive(state,1300);
  assert.equal(adaptiveState(JSON.parse(JSON.stringify(saved))).carry,1300);
  assert.deepEqual(saved.prompt,state.prompt);
  assert.equal(solve(saved,400).ms,1700);
  assert.equal(adaptiveState({...saved,version:2}),null);
  const filtered=readyAdaptive(saved,{maxWords:1},random);
  assert.equal(item(filtered).words,1);
  assert.equal(filtered.carry,0);
  assert.equal(readyAdaptive(saved,{maxWords:0}),null);
  const played=new Set();
  for(let i=0;i<30;i++){
    if(i<adaptiveLongTexts.length)assert.ok(!played.has(state.prompt.id));
    played.add(state.prompt.id);
    state=solve(state,10000).state;
  }
  assert.equal(state.solved,30);
  assert.equal(state.activeMs,adaptiveGoal);
  assert.equal(state.finished,true);
  assert.equal(solve(state).kind,'ignore');
  assert.equal(gameRoute('reto-lectura/dinamico').page.restart,false);
  assert.equal(speedRoute(speedGame,{adaptiveReading:{...state,finished:true}}).view,'niveles');
});

test('the last prompt stays in place after five active minutes, across retries and resume',()=>{
  const state={...start(1),activeMs:adaptiveGoal-500};
  const retry=answerAdaptive(state,(item(state).correct+1)%4,600,settings,random);
  assert.equal(retry.kind,'retry');
  assert.equal(retry.state.finished,false);
  assert.equal(adaptiveElapsed(retry.state),adaptiveGoal+100);
  const resumed=adaptiveState(JSON.parse(JSON.stringify(pauseAdaptive(retry.state,200))));
  assert.equal(speedRoute(speedGame,{adaptiveReading:resumed,lastGame:'reto-lectura/dinamico'}).view,'dinamico');
  const done=solve(resumed,500);
  assert.equal(done.kind,'done');
  assert.equal(done.ms,1300);
  assert.equal(done.misses,1);
  assert.equal(done.state.activeMs,adaptiveGoal+800);
  assert.equal(done.state.solved,1);
  assert.deepEqual(done.state.prompt,state.prompt);
  assert.deepEqual(done.state.recent,state.recent);
});

test('stats keep dynamic volume, deduplicate a retried save and optionally exclude choosing a drawing',()=>{
  const now=new Date(2026,11,9,10),at=now.getTime();
  const first={type:'reading.timed',mode:'dynamic',run:'a',turn:1,at,words:5,letters:20,ms:4500};
  const profile={events:[first,first,{...first,turn:2,misses:1,ms:4200}]};
  const samples=globalReadingSamples(profile);
  const day=globalReadingDays(samples,{now,mode:'dynamic'}).at(-1);
  assert.equal(day.words,10);
  assert.equal(dayPace(day,'words'),0.9);
  const excluded=globalReadingDays(samples,{now,readingOnly:true}).at(-1);
  assert.equal(excluded.words,10);
  assert.equal(dayPace(excluded,'words'),null);
});

test('dynamic mode shares advanced prompts and places expressions by their actual word count',()=>{
  const pool=adaptivePool({});
  for(const word of ['Pirata','Genio','Unicornio','Arcoíris','Camaleón'])
    assert.ok(pool[0].some(item=>item.text===word&&item.words===1),word);
  const clock=pool[1].find(item=>item.text==='Reloj de arena');
  assert.equal(clock.words,3);
  assert.equal(clock.letters,12);
  assert.ok(!adaptivePool({maxWords:1}).flat().some(item=>item.id===clock.id));
  const resumed={...start(1),prompt:{id:clock.id,order:[0,1,2,3]},recent:[clock.id]};
  assert.deepEqual(adaptiveState(structuredClone(resumed)),resumed);
  assert.equal(solve(resumed,10000).state.words,3);
});

test('a saved dynamic session skips a retired pictogram without losing completed readings',()=>{
  const state={...start(0),prompt:{id:'vocabulario-orca',order:[0,1,2,3]},recent:['vocabulario-orca'],
    solved:3,words:4,activeMs:12000,carry:1000,misses:[1]};
  assert.deepEqual(adaptiveState(structuredClone(state)),state);
  const resumed=readyAdaptive(state,settings,random);
  assert.notEqual(resumed.prompt.id,state.prompt.id);
  assert.equal(resumed.activeMs,state.activeMs);
  assert.equal(resumed.words,state.words);
  assert.equal(resumed.carry,0);
  assert.deepEqual(resumed.misses,[]);
  assert.equal(solve(state).kind,'ignore');
});

test('the chosen minute goal is fixed per session; older sessions still use five',()=>{
  const {minutes:_unused,...legacy}=start(0);
  assert.deepEqual(adaptiveState(structuredClone(legacy)),legacy);
  assert.equal(adaptiveGoalFor(legacy),300000);
  for(const minutes of [1,6,10]){
    const initial=startAdaptive(settings,'duration-'+minutes,0,random,minutes);
    const goal=minutes*60000;
    assert.equal(adaptiveGoalFor(initial),goal);
    assert.deepEqual(adaptiveState(structuredClone(initial)),initial);
    const ongoing={...initial,activeMs:goal-2000};
    const near=solve(ongoing,1500);
    assert.equal(near.kind,'correct');
    assert.equal(solve(near.state,1200).kind,'done');
    assert.equal(adaptiveGoalFor(near.state),goal);
  }
  assert.equal(startAdaptive(settings,'bad',0,random,0),null);
  assert.equal(adaptiveState({...legacy,minutes:11}),null);
});
