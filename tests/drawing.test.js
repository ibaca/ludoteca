import test from 'node:test';
import assert from 'node:assert/strict';
import {drawings,drawingGame} from '../src/drawing-content.js';
import {restoreDrawing,linePath} from '../src/drawing-game.js';
import {gameRoute} from '../src/navigation.js';
test('each lesson has small distinct authored gestures and registered route',()=>{
  assert.equal(drawings.length,2);
  for(const d of drawings){
    assert.ok(d.steps.length>=12);
    for(const s of d.steps){
      assert.equal((s.d.match(/M/g)||[]).length,1);
      assert.ok(s.x>=0&&s.x<=420&&s.y>=0&&s.y<=380);
      assert.ok(s.instruction.length<100);
    }
    assert.equal(gameRoute('dibujar/taller/'+d.id).game,drawingGame);
  }
  assert.equal(gameRoute('dibujar/taller/nope'),null);
});
test('drawing checkpoint retains only bounded valid data',()=>{
  assert.deepEqual(restoreDrawing({step:99,penOnly:true,lines:[{step:1,points:[[3,5],[-1,0],[420,380]]},{step:99,points:[[1,1]]}]},5),
    {step:5,penOnly:true,lines:[{step:1,points:[[3,5],[420,380]]}]});
  assert.equal(linePath([[3,4],[5,6]]),'M3 4 L5 6 l.01 0');
});
