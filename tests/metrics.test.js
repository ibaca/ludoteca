import test from 'node:test';
import assert from 'node:assert/strict';
import {countWords, gameClock, summarize, duration, recordTime} from '../src/metrics.js';

test('counts completed readings in both modes and does not duplicate previously measured time',()=>{
  const at=new Date(2026,11,5,12).getTime();
  const profile={events:[
    {type:'completed',item:'x',at:at-86400000,elapsedMs:9000,visibleMs:5000},
    {type:'completed',item:'x',at,words:5,timeSource:'clock',visibleMs:99999,elapsedMs:99999},
    {type:'pizza.chapter',at,words:12},{type:'pizza.completed',at},
    {type:'session.completed',at},{type:'skipped',at},{type:'pizza.hint',at}
  ]};
  recordTime(profile,at,at+8000,true);recordTime(profile,at+8000,at+12000,false);
  const items=[{id:'x',text:'Hola, ¿cómo estás?'}];
  assert.deepEqual(summarize(profile,items,'today',new Date(at)),{
    dictations:0,games:2,practice:1,pizza:1,lantern:0,elves:0,readings:2,words:17,totalMs:12000,visibleMs:8000,hints:1,skips:1
  });
  const all=summarize(profile,items,'week',new Date(at));
  assert.equal(all.words,20);assert.equal(all.totalMs,21000);assert.equal(all.visibleMs,13000);
  assert.equal(countWords('¿Dos? ¡Tres! 10.'),3);
  assert.equal(duration(3720000),'1 h 2 min');
});
test('clock counts partial games, splits dates and never counts time in menus or suspended pages',()=>{
  let t=new Date(2026,11,4,23,59,58).getTime(), show=true;
  const a={events:[]},b={events:[]};
  const clock=gameClock({now:()=>t,visible:()=>show,persist:()=>{}});
  clock.change(a,'pizza');t+=3000;
  show=false;clock.visibility();t+=4000;
  clock.suspend();t+=10000;show=true;clock.resume();t+=2000;
  clock.change(a,null);t+=8000;clock.change(b,'practice');t+=1000;clock.flush();
  assert.equal(summarize(a,[]).visibleMs,5000);
  assert.equal(summarize(a,[]).totalMs,9000);
  assert.equal(summarize(a,[],'today',new Date(t)).visibleMs,3000);
  assert.equal(summarize(b,[]).visibleMs,1000);
  assert.equal(summarize(b,[]).games,0);
});
