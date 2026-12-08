import test from 'node:test';
import assert from 'node:assert/strict';
import {nextReadingLevel,roundHistory,roundHistoryMarkup,readingSamples,visibleReadingClock} from '../src/reading-history.js';
import {speedLevels} from '../src/speed-content.js';

const at=new Date(2026,11,8,15,0).getTime();
const round=(level,run,mean,first,fields={})=>({type:'speed.completed',at,level,run,mean,first,...fields});
test('existing events give a dated round total, deduplicated and scoped to the profile and level',()=>{
  const [a,b,c]=speedLevels;
  const profile={events:[round('1','old',5000,10),round('1','old',5000,10),round('2','second',5000,9),
    round('1','today',4000,10,{at:at+3000,total:40000}),round('3','unknown',4000,10)]};
  assert.deepEqual(roundHistory(profile,a).map(row=>[row.run,row.total]),[['old',50000],['today',40000]]);
  assert.equal(roundHistory(profile,b).length,1);
  assert.equal(roundHistory(profile,c)[0].comparable,false);
  assert.equal(roundHistory(profile,a,'today',new Date(at+86400000)).length,0);
  assert.equal(roundHistory({events:[]},a).length,0);
  assert.match(roundHistoryMarkup(profile,[a]),/50,0 s/);
  assert.match(roundHistoryMarkup(profile,[c]),/Formato anterior o mixto/);
});

test('level suggestion uses two comparable accurate rounds below the target, never a one-off',()=>{
  const c=speedLevels[2];
  const options={edition:c.edition};
  const old=round('3','old',4000,10);
  const a=round('3','a',4890,9,options), b=round('3','b',4999,10,options);
  assert.equal(nextReadingLevel({events:[old,a]},c),null);
  assert.equal(nextReadingLevel({events:[old,a,b]},c),'4');
  assert.equal(nextReadingLevel({events:[old,a,{...b,mean:5000}]},c),null);
  assert.equal(nextReadingLevel({events:[old,a,{...b,first:8}]},c),null);
  assert.equal(nextReadingLevel({events:[old,a,a]},c),null);
});

test('reading timer excludes hidden intervals, is one-shot and lets abandoned reads be dropped',()=>{
  const doc=new EventTarget();
  doc.hidden=false;
  let now=0;
  const timer=visibleReadingClock(doc,()=>now);
  now=1500;doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
  now=9300;doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
  now=9900;
  assert.equal(timer.finish(),2100);
  assert.equal(timer.finish(),null);
  const abandoned=visibleReadingClock(doc,()=>now);
  now+=2000;abandoned.cancel();
  assert.equal(abandoned.finish(),null);
  assert.equal(readingSamples({events:[{type:'reading.timed',at,mode:'practice',ms:2100,words:5},
    {type:'reading.timed',at,mode:'not-a-game',ms:2100,words:5},round('1','x',5000,10)]}).length,1);
});
