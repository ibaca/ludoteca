import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreTrace,readyToCompare} from '../src/trace-coverage.js';

const top=[[155,31],[135,31],[115,31],[91,31]];
const base=[[91,31],[83,94],[109,87],[135,91],[155,106],[161,125],[154,146],[134,163],[106,163],[78,150]];
const model=[[...top,...base.slice(1)]];
const reflect=paths=>paths.map(path=>path.map(([x,y])=>[240-x,y]));

test('blank and taps earn no stars; an incomplete attempt earns one',()=>{
  assert.deepEqual(scoreTrace([],model,'5'),{stars:0,orientation:'unknown'});
  assert.deepEqual(scoreTrace([[[150,31],[150,31]],[[100,90]]],model,'5'),{stars:0,orientation:'unknown'});
  assert.deepEqual(scoreTrace([base],model,'5'),{stars:1,orientation:'unknown'});
  assert.deepEqual(scoreTrace([top],model,'5'),{stars:1,orientation:'unknown'});
});

test('a clearly matching five earns three stars regardless of stroke count or order',()=>{
  assert.deepEqual(scoreTrace(model,model,'5'),{stars:3,orientation:'forward'});
  assert.deepEqual(scoreTrace([base,top],model,'5'),{stars:3,orientation:'forward'});
  assert.deepEqual(scoreTrace([base,top].map(s=>s.map(([x,y])=>[x*.8+40,y*.8+15])),model,'5'),
    {stars:3,orientation:'forward'});
});
test('a clearly mirrored five counts as complete, not correctly oriented',()=>{
  assert.equal(readyToCompare(reflect(model),model,'5'),true);
  assert.deepEqual(scoreTrace(reflect(model),model,'5'),{stars:2,orientation:'mirror'});
  assert.deepEqual(scoreTrace(reflect([base,top]),model,'5'),{stars:2,orientation:'mirror'});
});
test('a symmetrical or confused mark does not get a definitive orientation',()=>{
  const symmetrical=[[[155,31],[92,31],[92,115],[92,164],[155,164],[155,115],[155,31],[92,31]]];
  assert.deepEqual(scoreTrace(symmetrical,symmetrical,'S'),{stars:2,orientation:'unknown'});
  const both=[...model,...reflect(model)];
  assert.equal(scoreTrace(both,model,'5').orientation,'unknown');
  assert.ok(scoreTrace(both,model,'5').stars<3);
});
test('the 7 earns orientation credit with or without the optional crossbar',()=>{
  const seven=[[78,32],[110,32],[140,32],[163,32],[148,62],[132,98],[117,131],[101,165]];
  const sevenModel=[seven,[[105,99],[132,99],[152,99]]];
  assert.deepEqual(scoreTrace([seven],sevenModel,'7'),{stars:3,orientation:'forward'});
  assert.deepEqual(scoreTrace(sevenModel,sevenModel,'7'),{stars:3,orientation:'forward'});
});
