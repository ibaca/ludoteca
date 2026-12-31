import test from 'node:test';
import assert from 'node:assert/strict';
import {penPressure,naturalPressure,brushPoints,naturalTools} from '../src/drawing-brush.js';
import {restoreDrawing,linePath} from '../src/drawing-game.js';
test('pressure is retained for Pencil and neutral for finger or mouse; legacy strokes stay valid',()=>{
  assert.equal(penPressure({pointerType:'pen',pressure:.783}),.78);
  assert.equal(penPressure({pointerType:'touch',pressure:.99}),.5);
  assert.ok(naturalPressure(.9)>naturalPressure(.2));
  assert.equal(naturalPressure(undefined),naturalPressure(.5));
  const state=restoreDrawing({step:1,lines:[{step:0,points:[[3,5],[5,7,.82],[6,9,10]]}]},5);
  assert.deepEqual(state.lines[0].points,[[3,5],[5,7,.82],[6,9]]);
  assert.equal(linePath(state.lines[0].points),'M3 5 L5 7 L6 9 l.01 0');
});
test('p5 samples retain aspect, pressure, and work with one-point dabs',()=>{
  const {samples,scale}=brushPoints([[0,0,.2],[100,50,.8]],{x:0,y:0,width:100,height:50},200,100);
  assert.equal(scale,2);
  assert.deepEqual(samples.map(p=>p.slice(0,2)),[[0,0],[200,100]]);
  assert.ok(samples[1][2]>samples[0][2]);
  assert.equal(brushPoints([[1,2]],{x:0,y:0,width:100,height:50},200,100).samples.length,2);
  assert.equal(naturalTools.pencil.brush,'2B');
  assert.equal(naturalTools.color.brush,'crayon');
  assert.equal(naturalTools.shadow.brush,'pastel');
});
