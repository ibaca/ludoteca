import test from 'node:test';
import assert from 'node:assert/strict';
import {drawings,drawingGame} from '../src/drawing-content.js';
import {restoreDrawing,linePath,guideModes,paintTools,drawingViewBox} from '../src/drawing-game.js';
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
  assert.deepEqual(restoreDrawing({step:99,penOnly:true,lines:[{step:1,points:[[3,5],[-5000,0],[420,380]]},{step:99,points:[[1,1]]}]},5),
    {step:5,penOnly:true,lines:[{step:1,points:[[3,5],[420,380]]}],guide:'step',paint:[],color:'',tool:'color',finished:false});
  assert.equal(linePath([[3,4],[5,6]]),'M3 4 L5 6 l.01 0');
});

test('palettes and construction hints are lesson-specific, and old checkpoints stay usable',()=>{
  assert.deepEqual(guideModes,['none','step','ghost']);
  assert.ok(paintTools.shadow.opacity<paintTools.color.opacity);
  for(const d of drawings){
    assert.ok(d.palette.length>=6);
    assert.ok(d.palette.every(c=>/^#[0-9A-F]{6}$/.test(c.hex)&&c.name));
    assert.ok(d.sketch.paths.length>=2&&d.sketch.until<d.steps.length);
  }
  assert.notDeepEqual(drawings[0].palette,drawings[1].palette);
  const palette=drawings[0].palette,color=palette[1].hex;
  const state=restoreDrawing({step:16,guide:'ghost',tool:'shadow',color,finished:true,paint:[
    {color,tool:'shadow',points:[[12,12],[13,13]]},
    {color:'javascript:bad',tool:'color',points:[[0,0]]},
    {color,tool:'invalid',points:[[0,0]]},
    {color,tool:'color',points:[[-5000,5]]}
  ]},16,palette);
  assert.equal(state.finished,true);
  assert.equal(state.guide,'ghost');
  assert.equal(state.color,color);
  assert.deepEqual(state.paint,[{color,tool:'shadow',points:[[12,12],[13,13]]}]);
  assert.equal(restoreDrawing({step:16},16,palette).finished,false);
  assert.equal(restoreDrawing({step:3,finished:true},16,palette).finished,false);
});

test('landscape canvas uses all width without stretching and fits existing strokes after rotating',()=>{
  const wide=drawingViewBox(1000,400);
  assert.equal(wide[2]/wide[3],2.5);
  assert.ok(wide[0]<0&&wide[0]+wide[2]>420);
  const portrait=drawingViewBox(400,800,[{points:[[-230,30],[620,330]]}]);
  assert.equal(portrait[2]/portrait[3],.5);
  assert.ok(portrait[0]<=-230&&portrait[0]+portrait[2]>=620);
  assert.ok(portrait[1]<=0&&portrait[1]+portrait[3]>=380);
});
