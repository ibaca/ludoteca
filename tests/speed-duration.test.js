import test from 'node:test';
import assert from 'node:assert/strict';
import {speedLevels} from '../src/speed-content.js';
import {answerSpeed,speedComplete,speedState,speedSummary,startSpeed} from '../src/speed-engine.js';
import {estimateSpeedRound,roundHistory,speedPaceReferences,speedRoundTextSize} from '../src/reading-history.js';
import {globalReadingSamples} from '../src/global-reading.js';
import {withoutSpeedRound} from '../src/speed-history-removal.js';
import {readingTextSize} from '../src/metrics.js';

const basic=speedLevels.find(level=>level.id==='palabras');
const now=Date.now();
const random=()=>.31;

test('new round lengths finish exactly, preserve historical volume and delete every recorded turn',()=>{
  for(const count of [5,6,10,12,15,17,20]){
    let state=startSpeed(basic,{},'run-'+count,random,[],count);
    assert.equal(state.round.length,count);
    assert.equal(new Set(state.round.map(item=>item.id)).size,count);
    assert.deepEqual(speedState(basic,structuredClone(state)),state);
    const events=[];
    for(let i=0;i<count;i++){
      const answer=answerSpeed(basic,state,0,3200);
      assert.equal(answer.kind,i===count-1?'done':'correct');
      state=answer.state;
      events.push({type:'speed.reading',at:now,level:basic.id,run:state.run,turn:i+1,...state.results.at(-1)});
    }
    assert.equal(speedComplete(state),true);
    assert.equal(speedSummary(state.results).stars,3);
    const size=speedRoundTextSize(basic,state.results,null,count);
    const completed={type:'speed.completed',at:now,level:basic.id,run:state.run,count,mean:3200,first:count,...size,turns:state.results};
    events.push(completed);
    const profile={speedRuns:{[basic.id]:state},events};
    const [row]=roundHistory(profile,basic);
    assert.equal(row.count,count);
    assert.equal(row.total,count*3200);
    assert.equal(row.words,count);
    assert.equal(row.turns.length,count);
    assert.equal(globalReadingSamples(profile).length,count);
    assert.equal(globalReadingSamples({...profile,events:[completed]}).length,count);
    const removed=withoutSpeedRound(profile,basic,state.run);
    assert.equal(removed.speedRuns[basic.id],undefined);
    assert.equal(removed.events.length,0);
  }
  assert.equal(startSpeed({...basic,items:basic.items.slice(0,20)},{avoid:'a'},'too-many',random,[],20),null);
  assert.equal(startSpeed(basic,{},'unsupported',random,[],30),null);
});

test('preview uses the actual planned letters with the same pace as the latest point in Mi evolución',()=>{
  const plan=startSpeed(basic,{},'preview',random,[],20);
  const old={type:'speed.completed',at:now-1700,level:basic.id,run:'old',mean:5000,words:10,letters:50,first:9};
  const recent={...old,at:now,run:'recent',mean:4200,letters:60};
  const profile={events:[old,recent]};
  const pace=speedPaceReferences(profile,speedLevels).get(basic.id);
  assert.equal(pace,7);
  const total=plan.round.reduce((n,turn)=>n+readingTextSize(basic.items.find(item=>item.id===turn.id).text).letters,0);
  assert.ok(Math.abs(estimateSpeedRound(basic,plan.round,pace)-total*.7)<1e-8);
  const advanced=speedLevels.find(level=>level.id==='vocabulario');
  assert.equal(speedPaceReferences(profile,speedLevels).get(advanced.id),pace);
  assert.equal(speedPaceReferences({events:[]},speedLevels).get(basic.id),null);
});
