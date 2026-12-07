import test from 'node:test';
import assert from 'node:assert/strict';
import {planRestart} from '../src/session-restart.js';
import {gameByScreen} from '../src/learning-catalog.js';
import {startSpeed} from '../src/speed-engine.js';
import {startDictation,resetDictation} from '../src/dictation.js';
import {resetSpeed} from '../src/speed-game.js';

test('route reset leaves the ordinary story and unrelated route checkpoints intact',()=>{
  const entry=gameByScreen('farol'),route=entry.routes[0],ordinary={node:'river'};
  const profile={[entry.saveKey]:ordinary,branchPreviews:{[entry.id]:{route:route.id,state:{node:'old'}},elves:{route:'elsewhere'}},events:[{}]};
  const reset=planRestart(entry,profile,{route});
  assert.ok(reset);
  assert.ok(profile.branchPreviews[entry.id]); // planning is not a reset
  reset();
  assert.equal(profile[entry.saveKey],ordinary);
  assert.ok(profile.branchPreviews.elves);
  assert.equal(profile.branchPreviews[entry.id],undefined);
  assert.equal(profile.events.length,1);
});

test('restart removes only the chosen recipe, story or word checkpoint',()=>{
  const profile={pizzaGame:{index:4},pizzaPreview:{route:'r2'},wordBuilding:{phase:'result'},events:[1]};
  planRestart(gameByScreen('pizza'),profile)();
  assert.equal(profile.pizzaPreview.route,'r2');
  assert.equal(profile.pizzaGame,undefined);
  planRestart(gameByScreen('palabras'),profile)();
  assert.equal(profile.wordBuilding,undefined);
  assert.deepEqual(profile.events,[1]);
});

test('trace goes back to guidance for the same glyph without losing preferences or stars',()=>{
  const profile={tracePlace:{key:'5',phase:2,guide:true},traceStars:{5:3},traceFont:'andika'};
  planRestart(gameByScreen('trazos'),profile)();
  assert.deepEqual(profile.tracePlace,{key:'5',phase:0,guide:false});
  assert.deepEqual(profile.traceStars,{5:3});
  assert.equal(profile.traceFont,'andika');
});

test('restart of one dictation preserves order, duration, other packs and history',()=>{
  const entry=gameByScreen('dictado'),[a,b]=entry.packs;
  const initial=startDictation(a,'first',6);
  const other=startDictation(b,'second',4);
  const profile={dictationRuns:{[a.id]:{...initial,item:initial.items[2],phase:'review'},[b.id]:other},events:[42]};
  assert.ok(planRestart(entry,profile,{key:a.id}));
  assert.equal(resetDictation(entry,profile,a.id,'again'),true);
  assert.deepEqual(profile.dictationRuns[a.id],{...initial,run:'again'});
  assert.equal(profile.dictationRuns[b.id],other);
  assert.equal(profile.events[0],42);
  assert.equal(planRestart(entry,{dictationRuns:{[a.id]:{version:3}}},{key:a.id}),null);
});

test('restarting speed cannot overwrite another level or the last completed chart and best',()=>{
  const entry=gameByScreen('reto-lectura'),[a,b]=entry.levels;
  const old=startSpeed(a,{},'old');
  const other=startSpeed(b,{},'b');
  const finished={...old,results:Array.from({length:10},()=>({ms:1100,misses:0}))};
  const best={run:'old',mean:1100};
  const profile={speedRuns:{'1':finished,'2':other},speedBests:{'1':best},events:[12]};
  assert.ok(planRestart(entry,profile,{key:'1'}));
  assert.equal(resetSpeed(entry,profile,'1','new'),true);
  assert.equal(profile.speedRuns['1'].run,'new');
  assert.equal(profile.speedRuns['1'].results.length,0);
  assert.equal(profile.speedRuns['2'],other);
  assert.equal(profile.speedResults['1'],finished);
  assert.equal(profile.speedBests['1'],best);
  assert.deepEqual(profile.events,[12]);
});
