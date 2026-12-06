import test from 'node:test';
import assert from 'node:assert/strict';
import {elfShortStory,elfStory} from '../src/elves.js';
import {beginLantern,nextLantern,usableLantern} from '../src/lantern.js';
import {countWords} from '../src/metrics.js';
import {sentences} from '../src/reading-format.js';
import {characterResolver,characterDefaults,localizeCharacters} from '../src/character-names.js';

test('the first-level elfos story has short sentences and simple choices at every step',()=>{
  assert.equal(elfStory.level,2);
  assert.equal(elfShortStory.level,1);
  assert.equal(elfShortStory.title,elfStory.title);
  assert.equal(elfShortStory.id,'elves-short');
  assert.notEqual(elfShortStory.id,elfStory.id);
  assert.deepEqual(Object.keys(elfShortStory.nodes),Object.keys(elfStory.nodes));
  const resolve=characterResolver(undefined,characterDefaults(Object.values(elfShortStory.nodes)));
  for(const [id,raw] of Object.entries(elfShortStory.nodes)){
    const node=localizeCharacters(raw,resolve);
    assert.ok(sentences(node.text).length<=2,id);
    assert.ok(countWords(node.text)<=15,id);
    assert.ok(node.answers.every(answer=>countWords(answer)<=3),id);
    assert.equal(new Set(node.answers).size,3,id);
    assert.ok(node.answers[node.correct],id);
    assert.deepEqual(node.choices,elfStory.nodes[id].choices,id);
    assert.equal(node.next,elfStory.nodes[id].next,id);
  }
});

test('the first-level elfos story preserves both routes and saved checkpoints independently',()=>{
  for(const [first,second] of [['lounge','sofa'],['kitchen','cup']]){
    let state=beginLantern(elfShortStory);
    for(const [step,id] of ['start',first,second,'tree','basket'].entries()){
      assert.equal(state.node,id);
      assert.equal(elfShortStory.nodes[id].step,step);
      state=JSON.parse(JSON.stringify({...state,phase:'result'}));
      assert.ok(usableLantern(state,elfShortStory));
      state=nextLantern(state,undefined,elfShortStory);
      if(id==='start')state=nextLantern(state,first,elfShortStory);
    }
    assert.equal(state.phase,'finished');
  }
});
