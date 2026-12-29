import test from 'node:test';
import assert from 'node:assert/strict';
import {adaptiveElapsed,adaptiveGoal,adaptiveGoalFor,adaptiveItem,adaptivePool,adaptiveState,answerAdaptive,pauseAdaptive,readyAdaptive,startAdaptive} from '../src/adaptive-reading.js';
import {adaptiveLongTexts,speedGame} from '../src/speed-content.js';
import {speedRoute} from '../src/speed-game.js';
import {gameRoute} from '../src/navigation.js';
import {dynamicPromptEvents,roundHistoryMarkup} from '../src/reading-history.js';
import {adaptiveReadingSummary,adaptivePaceCard} from '../src/adaptive-reading-game.js';
import {adjustReadings,choiceReadingKey} from '../src/reading-adjustments.js';
import {globalReadingDays,globalReadingSamples,dayPace} from '../src/global-reading.js';

const settings={}, random=()=>0.4;
const start=band=>startAdaptive(settings,'run',band,random);
const item=state=>adaptiveItem(state.prompt.id);
const solve=(state,ms=2000)=>answerAdaptive(state,item(state).correct,ms,settings,random);

test('starts with three distinct single words, then expressions, then sentences',()=>{
  let state=start(0);
  const words=new Set();
  for(let turn=0;turn<3;turn++){
    assert.match(item(state).id,/^palabra-/);
    assert.equal(item(state).words,1);
    assert.ok(item(state).letters<=5);
    words.add(state.prompt.id);
    const next=solve(state);
    assert.equal(next.shift,turn===2?1:0);
    state=next.state;
  }
  assert.equal(words.size,3);
  assert.equal(item(state).band,1);
  assert.equal(item(state).kind,'vocabulary');
  for(let turn=0;turn<3;turn++)state=solve(state).state;
  assert.equal(item(state).band,2);
  assert.notEqual(item(state).kind,'vocabulary');
  assert.equal(adaptivePool(settings).length,7);
  assert.ok(adaptiveLongTexts.every(prompt=>prompt.text.match(/\./g).length===4&&
    prompt.choices.length===4&&new Set(prompt.choices.map(ch=>ch.art.join('|'))).size===4));
});

test('three valid timings guide the pace; long distractions do not enter the average',()=>{
  const state=start(3);
  const firstSlow=solve(state,14000);
  assert.equal(firstSlow.shift,0);
  const distracted=solve(firstSlow.state,90000);
  assert.equal(distracted.shift,0);
  assert.deepEqual(distracted.state.pace,[14000]);
  assert.equal(distracted.state.activeMs,firstSlow.state.activeMs+90000);
  const slow=solve(distracted.state,12000);
  assert.equal(slow.shift,0);
  assert.equal(solve(slow.state,12000).shift,-1);
  const varied=[2000,17000,10000].reduce((round,ms)=>solve(round.state,ms),{state});
  assert.equal(varied.shift,0);
  assert.equal(item(varied.state).band,3);
});

test('two retries can lower a band, but one retry does not',()=>{
  const state=start(3);
  const retry=answerAdaptive(state,(item(state).correct+1)%4,1400,settings,random);
  assert.equal(retry.kind,'retry');
  assert.equal(answerAdaptive(retry.state,retry.state.misses[0],2500,settings).kind,'ignore');
  const corrected=solve(retry.state);
  assert.equal(corrected.misses,1);
  assert.equal(corrected.state.solved,1);
  assert.equal(corrected.shift,0);
  const secondWrong=answerAdaptive(corrected.state,(item(corrected.state).correct+1)%4,1500,settings,random);
  assert.equal(solve(secondWrong.state).shift,-1);
});

test('occasional easier words or expressions do not change the main band or timing window',()=>{
  for(const [sample,expected] of [[0.4,0],[0.8,1]]){
    const rng=()=>sample;
    let state=startAdaptive(settings,'review',2,rng,10);
    for(let i=0;i<5;i++){
      assert.equal(item(state).band,2);
      state=answerAdaptive(state,item(state).correct,10000,settings,rng).state;
    }
    assert.equal(item(state).band,expected);
    assert.equal(state.reviewFrom,2);
    const paced=state.pace;
    state=adaptiveState(structuredClone(pauseAdaptive(state,350)));
    const resumed=answerAdaptive(state,item(state).correct,1800,settings,rng);
    assert.equal(resumed.ms,2150);
    assert.equal(resumed.shift,0);
    assert.deepEqual(resumed.state.pace,paced);
    assert.equal(resumed.state.reviewGap,0);
    assert.equal(resumed.state.reviewFrom,undefined);
    assert.equal(item(resumed.state).band,2);
  }
  let state=startAdaptive({maxWords:1},'filtered',0,random,10);
  for(let i=0;i<9;i++){
    assert.equal(item(state).words,1);
    assert.equal(state.reviewFrom,undefined);
    state=answerAdaptive(state,item(state).correct,2000,{maxWords:1},random).state;
  }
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
  for(const id of ['vocabulario-orca','forma-3-azul']){
    const state={...start(0),prompt:{id,order:[0,1,2,3]},recent:[id],
      solved:3,words:4,activeMs:12000,carry:1000,misses:[1]};
    assert.deepEqual(adaptiveState(structuredClone(state)),state);
    const resumed=readyAdaptive(state,settings,random);
    assert.notEqual(resumed.prompt.id,state.prompt.id);
    assert.equal(resumed.activeMs,state.activeMs);
    assert.equal(resumed.words,state.words);
    assert.equal(resumed.carry,0);
    assert.deepEqual(resumed.misses,[]);
    assert.equal(solve(state).kind,'ignore');
  }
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

test('dynamic short phrases mix scenes, facts, positions and easier vocabulary',()=>{
  let seed=8123;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
  const counts={};
  for(let run=0;run<50;run++){
    let state=startAdaptive(settings,'mix-'+run,2,rng,10);
    const sequence=[];
    for(let i=0;i<60;i++){
      const current=item(state);
      sequence.push(current.kind);
      counts[current.kind]=(counts[current.kind]??0)+1;
      if(current.kind==='figures')assert.ok(!sequence.slice(-5,-1).includes('figures'));
      if(current.kind==='position')assert.notDeepEqual(sequence.slice(-3),['position','position','position']);
      if(current.kind==='position'){
        assert.equal(current.choices.length,4);
        const answer=current.choices[current.correct].art;
        assert.ok(current.choices.some(option=>option.art.join('|')===[...answer].reverse().join('|')));
      }
      state=answerAdaptive(state,current.correct,10000,settings,rng).state;
    }
  }
  assert.ok(counts.figures>0&&counts.figures<600);
  assert.ok(counts.position>counts.figures);
  assert.ok(counts.vocabulary>counts.figures);
  assert.ok(counts.facts>counts.figures&&counts.scene>counts.figures);
});

test('new position captions keep the clues literal and older paused cards still work',()=>{
  const all=adaptivePool({}).flat(), added=all.filter(card=>card.id.startsWith('dinamico-posicion-natural-'));
  assert.ok(added.length>=25);
  assert.ok(new Set(added.map(card=>card.frame)).size>=15);
  for(const card of added){
    assert.ok(card.choices.every(choice=>choice.art.length===2&&choice.art.every(Boolean)),card.id);
    assert.equal(new Set(card.choices.map(ch=>ch.art.join('|'))).size,4,card.id);
  }
  const scenes=all.filter(card=>card.id.startsWith('dinamico-escena-'));
  assert.ok(scenes.length>=10);
  assert.ok(scenes.every(card=>card.band===3&&
    card.choices.every(choice=>choice.art.length===2&&choice.art.every(Boolean))&&
    new Set(card.choices.map(ch=>ch.art.join('|'))).size===4));
  const id='dinamico-posicion-pelota-abajo';
  const old={...start(0),prompt:{id,order:[0,1,2,3]},recent:[id]};
  assert.ok(!all.some(card=>card.id===id));
  assert.equal(readyAdaptive(old,settings,random),old);
  assert.equal(item(old).text,'Pelota abajo, caja arriba.');
  assert.equal(solve(old).kind,'correct');
});

test('history records shown prompts without counting attempts or inventing old details',()=>{
  const at=new Date(2026,11,18,8).getTime();
  const shown={type:'dynamic.prompt',run:'a',turn:1,at,promptId:'new',text:'La pelota <la caja>',kind:'position'};
  const answer={type:'reading.timed',mode:'dynamic',run:'a',turn:1,at:at+2100,promptId:'new',words:5,letters:15,ms:2100};
  const next={...shown,turn:2,promptId:'next',text:'Reloj de arena',kind:'vocabulary'};
  const old={...answer,run:'old',at:at-10000,promptId:undefined};
  const profile={events:[shown,shown,answer,next,old]};
  assert.equal(dynamicPromptEvents(profile).length,2);
  const markup=roundHistoryMarkup(profile,[]);
  assert.match(markup,/Ver qué retos salieron \(2\)/);
  assert.match(markup,/Posición: 1/);
  assert.match(markup,/La pelota &lt;la caja&gt;/);
  assert.match(markup,/Reloj de arena.*Sin resolver/);
  assert.match(markup,/sesión antigua no se guardó/);
  assert.equal(globalReadingSamples(profile).length,2);
});

test('thematic pair prompts read literally, with one answer and both cues among the alternatives',()=>{
  const facts=adaptivePool({}).flat().filter(item=>item.kind==='facts');
  assert.equal(facts.length,10);
  const hen=facts.find(item=>item.id==='dinamico-tema-gallina');
  assert.deepEqual(hen.choices[hen.correct].art,['🐔','🥚']);
  for(const item of facts){
    assert.ok(item.words>=4&&item.words<=6);
    const [first,second]=item.choices[item.correct].art;
    assert.equal(new Set(item.choices.map(ch=>ch.art.join('|'))).size,4,item.id);
    assert.ok(item.choices.every(ch=>ch.art.length===2&&ch.art.every(Boolean)),item.id);
    assert.equal(item.choices.filter(ch=>ch.art[0]===first).length,2,item.id);
    assert.equal(item.choices.filter(ch=>ch.art[1]===second).length,2,item.id);
  }
});

test('dynamic result words per minute is identical to its seconds per word, comparing only previous valid dynamic turns',()=>{
  const base=(run,turn,at,words,ms,extra={})=>({type:'reading.timed',mode:'dynamic',run,turn,at,words,ms,...extra});
  const old=base('old',1,100,2,6000);
  const removed=base('old',2,101,5,5000);
  let profile={events:[old,old,removed,base('old',3,102,4,12000),
    base('old',4,103,10,1000,{misses:1}),base('old',5,104,5,1000,{assisted:true}),
    base('old',6,105,1,100000),base('now',1,200,3,6000),base('now',2,201,3,6000),
    base('now',3,202,2,5000,{misses:1}),
    base('later',1,300,9,1800),{...base('story',1,110,8,2000),mode:'curiosidades'}]};
  profile=adjustReadings(profile,[choiceReadingKey('dynamic',null,'old',2)],'removed');
  const summary=adaptiveReadingSummary(profile,'now');
  assert.equal(summary.total,17000);
  assert.equal(summary.valid.length,2);
  assert.equal(summary.pace,30);
  assert.equal(summary.reference,20);
  assert.match(adaptivePaceCard(summary),/30,0.*Media anterior: 20,0.*↑ 10,0 más/);
  assert.match(adaptivePaceCard({pace:15,reference:20}),/↓ 5,0 menos/);
  assert.match(adaptivePaceCard({pace:20,reference:20}),/En tu media/);
  assert.match(adaptivePaceCard({pace:30,reference:null}),/Sin media anterior/);
  assert.match(adaptivePaceCard({pace:null,reference:20}),/Sin medida/);
  assert.equal(adaptiveReadingSummary({events:[base('first',1,100,3,6000)]},'first').reference,null);
});
