import test from 'node:test';
import assert from 'node:assert/strict';
import {glyphs,glyphOrder,padMarkup,padPoint} from '../src/tracing.js';

test('rounds offer separate letters and numbers with a paper transfer task',()=>{
  assert.deepEqual(glyphOrder,['S','s','b','d','2','3','5','7']);
  for(const key of glyphOrder) {
    const {strokes,paper,label}=glyphs[key];
    assert.match(paper,/papel/);assert.ok(label);
    for(const {d,arrow,x,y} of strokes) {
      assert.match(d,/^M\d/);assert.match(arrow,/^M\d/);
      assert.ok(x>0&&x<240&&y>0&&y<200);
    }
  }
  assert.notDeepEqual(glyphs.b.strokes,glyphs.d.strokes);
});

test('memory starts with only one dot, with optional model, and compare has no drawing cues',()=>{
  const guided=padMarkup(glyphs.b,0);
  assert.match(guided,/trace-order">2/);
  const memory=padMarkup(glyphs.b,1);
  assert.match(memory,/class="trace-model" hidden/);
  assert.match(memory,/class="trace-arrows" hidden/);
  assert.equal((memory.match(/class="trace-start"/g)||[]).length,1);
  assert.doesNotMatch(padMarkup(glyphs.b,1,true),/class="trace-model" hidden/);
  const compare=padMarkup(glyphs.b,2);
  assert.match(compare,/trace-compare/);assert.doesNotMatch(compare,/class="trace-start"/);
});

test('pointer samples map screen coordinates to a bounded, device-independent pad',()=>{
  const svg={getScreenCTM:()=>({inverse:()=>({unscale:2})}),
    createSVGPoint:()=>({matrixTransform(matrix){return {x:(this.x-20)/matrix.unscale,y:(this.y-40)/matrix.unscale};}})};
  assert.deepEqual(padPoint(svg,{clientX:240,clientY:180}),[110,70]);
  assert.deepEqual(padPoint(svg,{clientX:-50,clientY:900}),[0,200]);
  assert.equal(padPoint({getScreenCTM:()=>null},{}),null);
});
