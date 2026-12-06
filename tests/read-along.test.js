import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureById} from '../src/learning-catalog.js';
import {advanceReadAlong,readAlongAvailable,readAlongState,hasReadAlongToResume} from '../src/read-along.js';
import {countWords,summarize} from '../src/metrics.js';
import {sentences} from '../src/reading-format.js';
import {openProfileStore,storageKey} from '../src/profile-storage.js';

const entry=adventureById('bosque-cancion');
test('the first-level adventure has sixteen short child turns and two narrator sentences per turn',()=>{
  assert.equal(entry.level,1);
  assert.equal(entry.total,4);
  assert.equal(new Set(entry.chapters.map(c=>c.id)).size,4);
  assert.ok(entry.chapters.every(c=>c.turns.length===4));
  for (const chapter of entry.chapters)for (const [child,narrator] of chapter.turns){
    assert.equal(sentences(child).length,1,child);
    assert.ok(countWords(child)>=3&&countWords(child)<=6,child);
    assert.equal(sentences(narrator).length,2,narrator);
  }
  assert.ok(readAlongAvailable(entry,{maxWords:6,avoid:''}));
  assert.ok(!readAlongAvailable(entry,{maxWords:4,avoid:''}));
  assert.ok(!readAlongAvailable(entry,{maxWords:100,avoid:'tarro'}));
  assert.ok(readAlongAvailable(entry,{maxWords:100,avoid:'espagueti'}));
});
test('advancing saves narrator vs child turns and only counts child-read words, once per chapter',()=>{
  let state;
  const events=[];
  for(const [index,chapter] of entry.chapters.entries())for(const [turn] of chapter.turns.entries()){
    const narration=advanceReadAlong(entry,state);
    assert.deepEqual(narration,{state:{version:1,index,turn,phase:'narration'},events:[]});
    const restored=readAlongState(entry,JSON.parse(JSON.stringify(narration.state)));
    const next=advanceReadAlong(entry,restored);
    state=next.state;
    events.push(...next.events.map(e=>({...e,type:entry.id+'.'+e.type})));
  }
  assert.equal(state.phase,'done');
  assert.equal(advanceReadAlong(entry,state).events.length,0);
  assert.equal(events.length,5);
  const family=summarize({events},[],'all',new Date(),[entry]);
  assert.equal(family.games,1);
  assert.equal(family.readings,4);
  assert.equal(family.words,entry.chapters.flatMap(c=>c.turns).reduce((sum,[child])=>sum+countWords(child),0));
});
test('profiles keep their own resume phase and unrelated progress survives reading aloud',()=>{
  const data=new Map([[storageKey,JSON.stringify({version:3,profiles:[
    {id:'a',name:'A',reading:{font:'andika'},traceStars:{s:3},events:[]},
    {id:'b',name:'B',events:[]}]})]]);
  const disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const first=openProfileStore(disk);
  first.household.profiles[0][entry.saveKey]=advanceReadAlong(entry).state;
  assert.ok(first.save());
  const [a,b]=openProfileStore(disk).household.profiles;
  assert.equal(a.reading.font,'andika');
  assert.equal(a.traceStars.s,3);
  assert.ok(hasReadAlongToResume(entry,a));
  assert.ok(!hasReadAlongToResume(entry,b));
  assert.equal(readAlongState(entry,a[entry.saveKey]).phase,'narration');
  assert.equal(readAlongState(entry,{...a[entry.saveKey],phase:'done'}).phase,'child');
});
