import test from 'node:test';
import assert from 'node:assert/strict';
import {beginLantern,lanternNodes,usableLantern,lanternAllowed,nextLantern} from '../src/lantern.js';
import {summarize,countWords} from '../src/metrics.js';

test('both routes reach either ending after five distinct checkpoints',()=>{
  for(const [route,second] of [['river','bridge'],['garden','shed']])for(const ending of ['tower','plaza']){
    let s=beginLantern();
    const chapter=(id,step)=>{
      assert.equal(s.node,id);assert.equal(s.phase,'reading');assert.equal(lanternNodes[id].step,step);
      s={...s,phase:'result',marks:s.marks.map((x,i)=>i===step?'correct':x)};
      s=nextLantern(JSON.parse(JSON.stringify(s)));
    };
    chapter('start',0);
    assert.equal(nextLantern(s,'unknown'),null);
    s=nextLantern(s,route);chapter(route,1);chapter(second,2);chapter('workshop',3);
    s=nextLantern(s,ending);chapter(ending,4);
    assert.equal(s.phase,'finished');assert.equal(s.marks.filter(x=>x==='correct').length,5);
  }
  assert.notEqual(lanternNodes.tower.ending,lanternNodes.plaza.ending);
});
test('choices survive a round trip, reading filters and metrics apply',()=>{
  const state={...beginLantern(),phase:'choice'};
  const s=nextLantern(JSON.parse(JSON.stringify(state)),'garden');
  assert.ok(usableLantern(s));
  assert.equal(s.node,'garden');
  assert.ok(!usableLantern({...s,node:'__proto__'}));
  assert.ok(lanternAllowed());
  assert.ok(!lanternAllowed({maxWords:9}));
  assert.ok(!lanternAllowed({avoid:'BARRO'}));
  const result=summarize({events:[{type:'lantern.completed'},{type:'lantern.skipped'},{type:'lantern.chapter',words:countWords(lanternNodes.start.text)}]},[]);
  assert.equal(result.games,1);assert.equal(result.skips,1);assert.equal(result.readings,1);
});
