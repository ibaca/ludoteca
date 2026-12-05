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

test('completion waits for the full five, accepts two strokes and does not grade the mirror',async()=>{
  const {readyToCompare}=await import('../src/trace-coverage.js');
  const top=[[155,31],[135,31],[115,31],[91,31]];
  const base=[[91,31],[83,94],[109,87],[135,91],[155,106],[161,125],[154,146],[134,163],[106,163],[78,150]];
  const model=[[...top,...base.slice(1)]];
  assert.equal(readyToCompare([top],model,'5'),false);
  assert.equal(readyToCompare([base],model,'5'),false);
  assert.equal(readyToCompare([[[150,31],[150,31]]],model,'5'),false);
  assert.equal(readyToCompare(model,model,'5'),true);
  assert.equal(readyToCompare([base,top],model,'5'),true);
  assert.equal(readyToCompare(model.map(s=>s.map(([x,y])=>[240-x,y])),model,'5'),true);
});

test('a b needs a bowl and stem while seven does not require the optional bar',async()=>{
  const {readyToCompare}=await import('../src/trace-coverage.js');
  const stem=[[88,30],[88,60],[88,90],[88,120],[88,164]];
  const bowl=[[88,107],[115,84],[145,89],[161,120],[153,147],[130,164],[105,159],[88,146]];
  assert.equal(readyToCompare([bowl],[stem,bowl],'b'),false);
  assert.equal(readyToCompare([stem],[stem,bowl],'b'),false);
  assert.equal(readyToCompare([stem,bowl],[stem,bowl],'b'),true);
  const seven=[[78,32],[110,32],[140,32],[163,32],[148,62],[132,98],[117,131],[101,165]];
  assert.equal(readyToCompare([seven],[seven,[[105,99],[132,99],[152,99]]],'7'),true);
});

test('font override follows reading by default and changes the lowercase s guide',async()=>{
  const {tracingFont,traceGlyph}=await import('../src/tracing.js');
  assert.equal(tracingFont('reading',{font:'andika'}),'andika');
  assert.equal(tracingFont('opendyslexic',{font:'andika'}),'opendyslexic');
  assert.equal(tracingFont('unsupported',{}),'system');
  const variants=['system','andika','opendyslexic'].map(font=>traceGlyph('s',font).strokes[0].d);
  assert.equal(new Set(variants).size,3);
  assert.equal(traceGlyph('b','andika'),glyphs.b);
});
test('only the best stars count, independently for each symbol',async()=>{
  const {traceBests,withTraceBest}=await import('../src/tracing.js');
  const old={s:2,S:1,foo:999};
  assert.deepEqual(withTraceBest(old,'s',1),traceBests(old));
  assert.equal(withTraceBest(old,'s',3).s,3);
  assert.equal(withTraceBest(old,'s',3).S,1);
  assert.equal(withTraceBest(old,'s',4).s,2);
  assert.equal(withTraceBest(old,'foo',3).foo,undefined);
  assert.equal(old.s,2);
});
