import test from 'node:test';
import assert from 'node:assert/strict';
import {speedGame as game} from '../src/speed-content.js';
import {answerSpeed,canRunSpeed,pauseSpeed,penaltyMs,speedLength,speedState,speedSummary,startSpeed} from '../src/speed-engine.js';
import {speedChart,speedRoute} from '../src/speed-game.js';
import {screenFromHash} from '../src/navigation.js';
import {countWords} from '../src/metrics.js';

test('banks provide short, single sentences and four visually distinct, labelled options',()=>{
  const questions=game.levels.flatMap(level=>level.items);
  assert.equal(questions.length,48);
  assert.equal(new Set(questions.map(x=>x.id)).size,questions.length);
  for(const level of game.levels){
    assert.equal(level.items.length,16);
    for(const row of level.items){
      assert.match(row.text,/^[A-ZÁÉÍÓÚ].+\.$/);
      assert.equal(row.text.match(/[.!?]/g).length,1);
      assert.ok(countWords(row.text)<=12,row.text);
      assert.equal(row.choices.length,4);
      assert.equal(new Set(row.choices.map(ch=>ch.art.join('|'))).size,4,row.id);
      assert.equal(new Set(row.choices.map(ch=>ch.label)).size,4);
      assert.ok(row.choices.every(ch=>ch.art.length===row.choices[0].art.length&&ch.layout===row.choices[0].layout));
    }
  }
  assert.deepEqual(questions.find(x=>x.id==='forma-0-rojo').choices.map(ch=>ch.label),
    ['Círculo rojo','Cuadrado rojo','Círculo azul','Cuadrado azul']);
  assert.equal(questions.find(x=>x.id==='dado-abajo').choices[0].art.join(''),'📦🎲');
  assert.equal(questions.find(x=>x.id==='orden-pato').choices[0].art.join(''),'🦆🐶');
  assert.equal(questions.find(x=>x.id==='no-pizza').choices[0].art.join(''),'🏴‍☠️🔑');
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
  assert.equal(screenFromHash('#reto-lectura/jugar/4'),null);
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
  assert.deepEqual(pass.state.results,[{ms:2500,misses:3}]);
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
  assert.deepEqual(speedSummary(state.results),{first:9,mean:1300,adjusted:1500,stars:2,errors:1});
  assert.equal(speedSummary(Array.from({length:10},()=>({ms:24000,misses:0}))).stars,3);
  assert.match(speedChart(state.results),/Media: 1,3 s/);
  assert.match(speedChart(state.results),/--mean:[\d.]+%/);
  assert.equal((speedChart(state.results).match(/<li>/g)||[]).length,10);
  const profile={speedLastLevel:'3',speedRuns:{'3':state}};
  assert.deepEqual(speedRoute(game,profile),{view:'niveles'});
  assert.deepEqual(speedRoute(game,profile,true),{view:'jugar',key:'3'});
});
