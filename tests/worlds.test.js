import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,select,update} from '../src/engine.js';
import {items} from '../src/content.js';
import {getWorld,worlds,worldItems,readingsFor} from '../src/worlds.js';

test('each themed world has two unique valid readings at each level',()=>{
  const all=[...items,...worldItems];
  assert.equal(new Set(all.map(i=>i.id)).size,all.length);
  for(const w of worlds.slice(1)) {
    for(const level of [1,2,3])assert.equal(worldItems.filter(i=>i.world===w.id&&i.level===level).length,2);
  }
  for(const item of worldItems) {
    assert.equal(item.answers.filter(a=>a===item.correct).length,1);
    assert.equal(new Set(item.answers).size,3);
    assert.ok(item.hint);
  }
});
test('switching worlds changes practice at the current level without resetting progress or bypassing filters',()=>{
  let model=initial();
  for(let i=0;i<4;i++)model=update(model,items[i],{first:true,correct:true,help:false});
  const all=[...items,...worldItems];
  for(const w of worlds.slice(1)) {
    const pool=readingsFor(w.id,all);
    assert.ok(pool.every(i=>!i.world||i.world===w.id));
    const first=select(pool,model,[],{world:w.id});
    assert.equal(first.world,w.id);
    assert.equal(first.level,2);
    assert.notEqual(select(pool,model,[{type:'started',item:first.id}],{world:w.id}).id,first.id);
    const short=select(pool,model,[],{world:w.id,maxWords:7});
    assert.ok(short.text.split(/\s+/).length<=7);
  }
  assert.ok(readingsFor(undefined,all).every(i=>!i.world));
  assert.equal(getWorld('invalid').id,'forest');
});
