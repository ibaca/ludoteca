import test from 'node:test';
import assert from 'node:assert/strict';
import {speedGame as game} from '../src/speed-content.js';
import {answerSpeed,canRunSpeed,pauseSpeed,penaltyMs,speedLength,speedEdition,speedState,speedSummary,startSpeed,upgradeSpeedRound,hasRetiredTurns} from '../src/speed-engine.js';
import {pictogramKey} from '../src/speed-word-content.js';
import {emojiArt} from '../src/speed-figures.js';
import {speedChart,speedRoute} from '../src/speed-game.js';
import {screenFromHash} from '../src/navigation.js';
import {countWords,readingTextSize} from '../src/metrics.js';

test('banks provide short, single sentences and four visually distinct, labelled options',()=>{
  const questions=game.levels.flatMap(level=>level.items);
  assert.equal(game.levels.filter(level=>level.id!=='vocabulario').flatMap(level=>level.items).length,112);
  assert.equal(new Set(questions.map(x=>x.id)).size,questions.length);
  for(const level of game.levels){
    assert.ok(level.items.length>=10);
    for(const row of level.items){
      assert.match(row.text,/^[A-ZÁÉÍÓÚ]/);
      assert.equal(row.text.match(/[.!?]/g)?.length??0,level.unit?0:level.id==='4'?2:level.id==='5'?3:1);
      assert.ok(countWords(row.text)<=(level.unit==='palabra'?1:level.unit?3:Number(level.id)>3?15:12),row.text);
      assert.equal(row.choices.length,4);
      assert.equal(new Set(row.choices.map(ch=>ch.art.join('|'))).size,4,row.id);
      assert.equal(new Set(row.choices.map(ch=>ch.label)).size,4);
      assert.ok(row.choices.every(ch=>ch.art.length===row.choices[0].art.length&&ch.layout===row.choices[0].layout));
    }
  }
  assert.deepEqual(questions.find(x=>x.id==='forma-0-rojo').choices.map(ch=>ch.label),
    ['Círculo rojo','Cuadrado rojo','Círculo azul','Cuadrado azul']);
  assert.equal(questions.find(x=>x.id==='dado-abajo').choices[0].art.join(''),'📦🎲');
  assert.equal(questions.find(x=>x.id==='fila-rana').choices[0].art.join(''),'🐸🐱🦆');
  assert.equal(questions.find(x=>x.id==='tres-rana').choices[0].art.join(''),'🐸🍐🔑');
});

test('ten unique phrases, stable shuffled options on reload, and no changing content under filters',()=>{
  const level=game.levels[1],state=startSpeed(level,{},'demo',()=>0);
  assert.equal(state.round.length,speedLength);
  assert.equal(new Set(state.round.map(x=>x.id)).size,speedLength);
  assert.deepEqual(state.round[0].order,[1,2,3,0]);
  assert.deepEqual(speedState(level,JSON.parse(JSON.stringify(state))),state);
  const avoid=level.items.find(x=>x.id===state.round[0].id).text;
  assert.equal(canRunSpeed(level,state,{avoid}),false);
  assert.equal(startSpeed(level,{maxWords:1},'none'),null);
  assert.equal(speedState(level,{...state,version:2}),null);
  assert.equal(speedState(level,{...state,misses:[0]}),null);
  assert.equal(screenFromHash('#reto-lectura/jugar/3'),'reto-lectura/jugar/3');
  assert.equal(screenFromHash('#reto-lectura/jugar/6'),null);
});

test('penalties escalate, duplicate picks are ignored, and time is kept separately',()=>{
  const level=game.levels[0],state=startSpeed(level,{},'one',()=>0);
  const first=answerSpeed(level,state,1,800);
  const repeat=answerSpeed(level,first.state,1,300);
  const second=answerSpeed(level,first.state,2,300);
  const third=answerSpeed(level,second.state,3,170);
  assert.deepEqual([first.penalty,second.penalty,third.penalty],[2000,4000,6000]);
  assert.equal(repeat.kind,'ignore');
  assert.equal(repeat.state,first.state);
  const paused=pauseSpeed(third.state,730);
  const pass=answerSpeed(level,paused,0,500);
  assert.equal(pass.kind,'correct');
  const text=level.items.find(item=>item.id===state.round[0].id).text;
  assert.deepEqual(pass.state.results,[{ms:2500,misses:3,...readingTextSize(text)}]);
  assert.equal(pass.state.carry,0);
  assert.deepEqual(pass.state.misses,[]);
  assert.equal(penaltyMs(3),12000);
});

test('one completion after ten, raw mean and adjusted mean remain different',()=>{
  const level=game.levels[2];
  let state=startSpeed(level,{},'round',()=>0);
  state=answerSpeed(level,state,1,1000).state;
  for(let i=0;i<10;i++){
    const step=answerSpeed(level,state,0,1200);
    assert.equal(step.kind,i===9?'done':'correct');
    state=step.state;
  }
  assert.equal(answerSpeed(level,state,0,100).kind,'ignore');
  assert.deepEqual(speedSummary(state.results),{first:9,mean:1300,adjusted:1500,total:13000,stars:2,errors:1});
  assert.equal(speedSummary(Array.from({length:10},()=>({ms:24000,misses:0}))).stars,3);
  assert.match(speedChart(state.results),/Media: 1,3 s/);
  assert.match(speedChart(state.results),/--mean:[\d.]+%/);
  assert.equal((speedChart(state.results).match(/<li>/g)||[]).length,10);
  const profile={speedLastLevel:'3',speedRuns:{'3':state}};
  assert.deepEqual(speedRoute(game,profile),{view:'niveles'});
  assert.deepEqual(speedRoute(game,profile,true),{view:'jugar',key:'3'});
});

test('each basic puzzle has exactly two matching shapes and two matching colors',()=>{
  const level=game.levels[0];
  const words=['círculo','cuadrado','corazón','rombo'];
  for(const puzzle of level.items){
    const {shape,color}=puzzle.choices[puzzle.correct];
    assert.equal(new Set(puzzle.choices.map(x=>x.art[0])).size,4,puzzle.id);
    for(const choice of puzzle.choices){
      assert.match(choice.art[0],/\p{Extended_Pictographic}/u);
      assert.doesNotMatch(emojiArt(choice),/<svg/);
    }
    assert.match(puzzle.text.toLowerCase(),new RegExp(words[shape]));
    assert.match(puzzle.text.toLowerCase(),new RegExp(color.replace(/o$/,'[oa]')));
    assert.equal(puzzle.choices.filter(x=>x.shape===shape).length,2,puzzle.id);
    assert.equal(puzzle.choices.filter(x=>x.color===color).length,2,puzzle.id);
    assert.equal(puzzle.choices.filter(x=>x.shape===shape&&x.color===color).length,1,puzzle.id);
  }
});

test('each basic round mixes all four silhouettes without changing old checkpoints',()=>{
  const level=game.levels[0];
  for(const offset of [0,.3,.7,.9999]){
    const state=startSpeed(level,{},'mix',()=>offset);
    const groups=state.round.map(turn=>level.items.find(x=>x.id===turn.id).group);
    assert.deepEqual([...new Set(groups)].sort(),[0,1,2,3]);
    const [initial,repeat]=[groups.slice(0,4),groups.slice(4,8)];
    assert.equal(new Set(initial).size,4);
    assert.equal(new Set(repeat).size,4);
  }
  const legacy={...startSpeed(level,{},'old'),round:level.items.slice(0,10).map(item=>({id:item.id,order:[2,0,3,1]})),
    misses:[3],carry:510};
  assert.deepEqual(speedState(level,legacy),legacy);
  assert.equal(level.items[0].choices[3].label,'Cuadrado azul');
});

test('retired figure slots only replace unanswered turns',()=>{
  const level=game.levels[0];
  const state=startSpeed(level,{},'old-figures',()=>.4);
  state.round[0].id='forma-3-azul';
  state.round[1].id='forma-2-verde';
  state.results=[{ms:3500,misses:0,words:4,letters:17}];
  state.misses=[1];
  state.carry=250;
  assert.equal(speedState(level,state),state);
  const updated=upgradeSpeedRound(level,state,{},()=>.4);
  assert.deepEqual(updated.results,state.results);
  assert.deepEqual(updated.round[0],state.round[0]);
  assert.deepEqual(updated.round.slice(2),state.round.slice(2));
  assert.ok(level.items.some(item=>item.id===updated.round[1].id));
  assert.deepEqual([updated.misses,updated.carry],[[],0]);
});

test('in the new level 3 each answer contains three clues and any two leave two cards',()=>{
  const level=game.levels[2];
  for(const item of level.items){
    const correct=item.choices[item.correct].art;
    assert.equal(correct.length,3);
    assert.doesNotMatch(item.text,/\b(?:no|tampoco|excepto|sino)\b/i);
    assert.equal(item.choices.filter(choice=>correct.every((icon,i)=>choice.art[i]===icon)).length,1);
    for(const skipped of [0,1,2])
      assert.equal(item.choices.filter(choice=>correct.every((icon,i)=>i===skipped||choice.art[i]===icon)).length,2,item.id);
    assert.deepEqual(item.choices.slice(1).map(choice=>choice.art.map((icon,i)=>icon===correct[i]?null:i).filter(i=>i!==null)),
      [[0],[1],[2]],item.id);
  }
  const state=startSpeed(level,{},'fresh',()=>.5);
  const families=state.round.map(({id})=>level.items.find(x=>x.id===id).group);
  assert.equal(families.filter(x=>x==='orden').length,5);
  assert.equal(families.filter(x=>x==='escena').length,5);
});

test('legacy level 3 preserves resolved times and only replaces pending retired prompts',()=>{
  const level=game.levels[2];
  const old={...startSpeed(level,{},'original'),round:level.retired.slice(0,10).map(id=>({id,order:[2,1,0,3]})),
    results:[{ms:2412,misses:1},{ms:1111,misses:0}],misses:[3],carry:5103};
  assert.ok(speedState(level,old));
  assert.equal(canRunSpeed(level,old,{}),true);
  assert.equal(canRunSpeed(level,old,{maxWords:1}),false);
  assert.equal(upgradeSpeedRound(level,old,{maxWords:1}),old);
  const migrated=upgradeSpeedRound(level,old,{},()=>.5);
  assert.deepEqual(migrated.results,old.results);
  assert.deepEqual(migrated.round.slice(0,2),old.round.slice(0,2));
  assert.ok(migrated.round.slice(2).every(turn=>level.items.some(x=>x.id===turn.id)));
  assert.equal(migrated.carry,0);
  assert.equal(migrated.misses.length,0);
  assert.equal(migrated.run,old.run);
  assert.equal(hasRetiredTurns(level,migrated),true);
  assert.equal(upgradeSpeedRound(level,migrated,{}),migrated);
  const finished={...old,results:Array.from({length:10},()=>({ms:2000,misses:0})),misses:[],carry:0};
  assert.equal(upgradeSpeedRound(level,finished,{}),finished);
});

test('two and three sentence riddles have an unambiguous three-clue scene',()=>{
  for(const id of ['4','5']){
    const level=game.levels.find(x=>x.id===id);
    for(const row of level.items){
      const truth=row.choices[row.correct].art;
      for(const omitted of [0,1,2])
        assert.equal(row.choices.filter(choice=>truth.every((icon,i)=>i===omitted||choice.art[i]===icon)).length,2);
    }
    assert.ok(startSpeed(level,{},'multi'));
  }
  assert.equal(screenFromHash('#reto-lectura/jugar/palabras'),'reto-lectura/jugar/palabras');
  assert.equal(screenFromHash('#reto-lectura/historial'),'reto-lectura/historial');
});


test('word rounds repeat the same length mix without removing past or filtered play',()=>{
  const level=game.levels.find(x=>x.id==='palabras');
  function seed(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);}
  const signatures=new Set();
  for(let n=1;n<=64;n++){
    const run=startSpeed(level,{},'word-'+n,seed(n));
    const sizes=run.round.map(({id})=>level.items.find(i=>i.id===id).text.length);
    assert.deepEqual([sizes.filter(n=>n<=4).length,sizes.filter(n=>n===5).length,sizes.filter(n=>n>=6).length],[5,4,1]);
    assert.equal(speedEdition(level,run),level.edition);
    assert.equal(new Set(run.round.map(({id})=>id)).size,10);
    signatures.add(run.round.map(({id})=>id).join('|'));
  }
  assert.ok(signatures.size>1);
  const old=startSpeed({...level,lengthMix:undefined},{},'old',seed(1));
  assert.deepEqual(speedState(level,structuredClone(old)),old);
  assert.equal(speedEdition(level,old),'anterior');
  const filteredLevel={...level,items:level.items.filter(i=>i.text.length<=5)};
  const filtered=startSpeed(filteredLevel,{},'with-filters',seed(2));
  assert.equal(speedEdition(level,filtered),'filtros');
  assert.equal(filtered.round.length,10);
  assert.ok(filtered.round.every(({id})=>filteredLevel.items.some(i=>i.id===id)));
});

test('two-sentence rounds do not overlap; smaller banks repeat only what is needed',()=>{
  const level=game.levels.find(x=>x.id==='4');
  const short=game.levels.find(x=>x.id==='5');
  const ids=round=>round.round.map(({id})=>id);
  const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);
  for(let n=1;n<=64;n++){
    for(const [bank,overlap] of [[level,0],[short,8]]){
      const first=startSpeed(bank,{},'first',seed(n));
      const next=startSpeed(bank,{},'next',seed(n+100),first.round);
      assert.equal(new Set(ids(next)).size,10);
      assert.equal(ids(next).filter(id=>ids(first).includes(id)).length,overlap);
      assert.deepEqual(speedState(bank,structuredClone(first)),first);
    }
    const settings={avoid:'globo'};
    const first=startSpeed(level,settings,'filtered',seed(n));
    const next=startSpeed(level,settings,'next',seed(n+100),first.round);
    const eligible=level.items.filter(item=>!item.text.includes('globo')).map(item=>item.id);
    assert.ok(ids(next).every(id=>eligible.includes(id)));
    assert.equal(new Set(ids(next)).size,10);
    assert.equal(ids(next).filter(id=>ids(first).includes(id)).length,20-eligible.length);
  }
});

test('advanced vocabulary rotates all themes and records the real length of each expression',()=>{
  const level=game.levels.find(x=>x.id==='vocabulario');
  const ids=round=>round.round.map(({id})=>id);
  const first=startSpeed(level,{},'uno',()=>.4);
  const second=startSpeed(level,{},'dos',()=>.4,first.round);
  assert.equal(level.items.length,114);
  assert.equal(new Set(first.round.map(({id})=>level.items.find(item=>item.id===id).group)).size,10);
  assert.ok(ids(second).every(id=>!ids(first).includes(id)));
  for(const text of ['Zombi','Mago','Ninja','Astronauta','Nido con huevos','Galleta','Yoyó'])
    assert.ok(level.items.some(item=>item.text===text),text);
  const wordsOnly=startSpeed(level,{maxWords:1},'una-palabra',()=>.4);
  assert.ok(ids(wordsOnly).every(id=>countWords(level.items.find(item=>item.id===id).text)===1));
  assert.equal(screenFromHash('#reto-lectura/jugar/vocabulario'),'reto-lectura/jugar/vocabulario');
  const clock=level.items.find(item=>item.text==='Reloj de arena');
  const state={...first,round:[{id:clock.id,order:[0,1,2,3]},...first.round.filter(turn=>turn.id!==clock.id).slice(0,9)]};
  assert.deepEqual(speedState(level,structuredClone(state)),state);
  const result=answerSpeed(level,state,clock.correct,2500).state.results[0];
  assert.deepEqual(result,{ms:2500,misses:0,words:3,letters:12});
  for(const item of level.items)assert.equal(item.choices[item.correct].label,item.text);
  const camel=level.items.find(item=>item.text==='Camaleón');
  assert.match(emojiArt(camel.choices[camel.correct]),/🦎/);
});

test('advanced vocabulary has one clue per Unicode pictogram, with feelings grouped together',()=>{
  const level=game.levels.find(x=>x.id==='vocabulario');
  const keys=level.items.map(item=>pictogramKey(item.choices[item.correct].art[0]));
  assert.equal(pictogramKey('☀️'),pictogramKey('☀︎'));
  assert.equal(new Set(keys).size,keys.length);
  assert.deepEqual(keys,[...keys].sort());
  assert.equal(new Set(level.items.map(item=>item.text.toLocaleLowerCase('es'))).size,level.items.length);
  const feelings=level.items.filter(item=>item.group==='emociones');
  const labels=feelings.map(item=>item.text).sort();
  assert.deepEqual(labels,['Asustado','Enfadado','Feliz','Sorprendido','Tranquilo','Triste']);
  assert.ok(feelings.every(item=>item.choices.every(choice=>labels.includes(choice.label))));
  assert.ok(level.items.every(item=>item.choices.every(choice=>!choice.art.includes('🫍'))));
  assert.ok(level.items.some(item=>item.text==='Pez globo'));
});

test('a saved vocabulary round keeps its times when a pictogram is retired',()=>{
  const level=game.levels.find(x=>x.id==='vocabulario');
  const round=startSpeed(level,{},'old-orca',()=>.4);
  round.round[1].id='vocabulario-orca';
  round.results=[{ms:2400,misses:0,words:1,letters:5}];
  round.carry=1000;
  assert.ok(speedState(level,structuredClone(round)));
  const resumed=upgradeSpeedRound(level,round,{},()=>.4);
  assert.deepEqual(resumed.results,round.results);
  assert.equal(resumed.carry,0);
  assert.notEqual(resumed.round[1].id,'vocabulario-orca');
});

test('shared chart shows real words per minute and a weighted included mean',async()=>{
  const {speedChartData}=await import('../src/speed-chart.js');
  const results=[
    {ms:2000,words:1,misses:0},
    {ms:10000,words:8,misses:0},
    {ms:30000,words:4,misses:1,excluded:true},
    {ms:5000,misses:0},
    {ms:0,words:2,misses:0}
  ];
  const pace=speedChartData(results,'wpm');
  assert.deepEqual(pace.rows.map(row=>row.value),[30,48,8,null,null]);
  assert.equal(pace.mean,45);
  assert.equal(speedChartData(results,'time').mean,4250);
  assert.equal(speedChartData([{ms:1000,words:1,excluded:true}],'wpm').mean,null);
  assert.equal(speedChartData([{ms:0,words:1}],'wpm').mean,null);
  const markup=speedChart(results,'wpm');
  assert.match(markup,/Media: 45,0 ppm/);
  assert.match(markup,/48,0 ppm/);
  assert.match(markup,/speed-time-excluded/);
  assert.match(markup,/Sin medida/);
  assert.doesNotMatch(markup,/Infinity|NaN/);
  assert.match(speedChart(results,'unknown'),/data-speed-chart="time"/);
});
