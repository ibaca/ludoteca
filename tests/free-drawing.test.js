import test from 'node:test';
import assert from 'node:assert/strict';
import {WORLD_LIMIT,worldPoint,cameraBox,moveCamera,zoomCamera,StrokeIndex,appendFreePoint,newScene} from '../src/free-drawing-model.js';
import {sceneGuides} from '../src/drawing-content.js';
import {gameRoute} from '../src/navigation.js';

test('free drawing is routed independently and guides reuse lesson descriptors',()=>{
  assert.equal(gameRoute('dibujar/libre').view,'libre');
  assert.equal(gameRoute('dibujar/libre/nope'),null);
  assert.equal(sceneGuides.length,6);
  assert.equal(new Set(sceneGuides.map(x=>x.id)).size,6);
  assert.ok(sceneGuides.every(g=>g.steps.length&&g.steps.every(s=>s.d&&s.instruction&&Number.isFinite(s.x))));
});
test('camera translates and zooms without allocating world space',()=>{
  const base={x:0,y:0,zoom:1};
  assert.deepEqual(cameraBox(base,1000,500),{x:-500,y:-250,width:1000,height:500});
  const moved=moveCamera(base,-50000,25000);
  assert.deepEqual(moved,{x:50000,y:-25000,zoom:1});
  assert.equal(zoomCamera(moved,100).zoom,4);
  assert.equal(zoomCamera(moved,.001).zoom,.25);
  assert.equal(moveCamera(base,-9e9,0).x,WORLD_LIMIT);
  assert.deepEqual(worldPoint([9e9,-9e9,2]),[WORLD_LIMIT,-WORLD_LIMIT,1]);
});
test('spatial index returns only visible marks, including boundary and long strokes',()=>{
  const near={points:[[0,0],[20,20]]},far={points:[[50000,50000],[50100,50100]]},long={points:[[-90000,0],[90000,0]]};
  const index=new StrokeIndex([near,far,long]);
  const first=cameraBox(newScene().camera,1000,500);
  assert.deepEqual(index.visible(first),[near,long]);
  assert.deepEqual(index.visible({x:49900,y:49900,width:250,height:250}),[far]);
  index.remove(near);assert.deepEqual(index.visible(first),[long]);
  const crossing={points:[[510,20],[515,30]]};index.add(crossing);
  assert.deepEqual(index.visible({x:520,y:0,width:20,height:30}),[long,crossing]);
});
test('individual stroke sampling is bounded while retaining full extent',()=>{
  const points=[];for(let i=0;i<10000;i++)appendFreePoint(points,[i,0,.5]);
  assert.ok(points.length<=1200);assert.deepEqual(points[0],[0,0,.5]);assert.deepEqual(points.at(-1),[9999,0,.5]);
});

test('reload journal retains all uncommitted changes and newest metadata, acknowledges only completed writes',async()=>{
  const {journalAppend,journalAcknowledge}=await import('../src/free-drawing-model.js');
  const first=journalAppend(null,{camera:{x:4},guide:{id:'montana',placing:true}},{add:{id:1}},'a');
  const second=journalAppend(first,{camera:{x:8},guide:{id:'montana',placing:false}},{remove:1},'b');
  const third=journalAppend(second,{camera:{x:0},guide:{id:'pajaro',placing:false}},null,'c');
  assert.deepEqual(third.pending.map(x=>x.id),['a','b']);
  const acknowledged=journalAcknowledge(third,['a']);
  assert.deepEqual(acknowledged.pending.map(x=>x.id),['b']);
  assert.deepEqual(acknowledged.metadata,third.metadata);
});
