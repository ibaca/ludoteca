import test from 'node:test';
import assert from 'node:assert/strict';
import {elfStory} from '../src/elves.js';
import {beginLantern,usableLantern,nextLantern,lanternAllowed} from '../src/lantern.js';
import {summarize,countWords} from '../src/metrics.js';

test('both elf trails lead to their hiding place and each can resume',()=>{
  for(const [first,second] of [['lounge','sofa'],['kitchen','cup']]){
    let state=beginLantern(elfStory);
    for(const [index,id] of ['start',first,second,'tree','basket'].entries()){
      assert.equal(state.node,id);
      const n=elfStory.nodes[id];
      assert.equal(n.step,index);
      assert.equal(new Set(n.answers).size,3);
      assert.ok(n.answers[n.correct]);
      assert.ok(countWords(n.text)<=35);
      const restored=JSON.parse(JSON.stringify({...state,phase:'result'}));
      assert.ok(usableLantern(restored,elfStory));
      state=nextLantern(restored,undefined,elfStory);
      if(id==='start')state=nextLantern(state,first,elfStory);
    }
    assert.equal(state.phase,'finished');
  }
  assert.ok(lanternAllowed({maxWords:100},elfStory));
  assert.ok(!lanternAllowed({maxWords:12},elfStory));
});
test('elf chapters and completion appear in family metrics',()=>{
  const text=elfStory.nodes.start.text;
  const n=summarize({events:[{type:'elves.chapter',words:countWords(text)},{type:'elves.hint'},{type:'elves.completed'}]},[]);
  assert.equal(n.elves,1);
  assert.equal(n.games,1);
  assert.equal(n.words,countWords(text));
  assert.equal(n.hints,1);
});
