import test from 'node:test';
import assert from 'node:assert/strict';
import {dictation} from '../src/dictation-content.js';
import {advanceDictation,availableDictations,dictationState,hasDictationToResume,startDictation} from '../src/dictation.js';
import {summarize,countWords} from '../src/metrics.js';
import {openProfileStore,legacyProfileKey,storageKey} from '../src/profile-storage.js';

test('short packs use stable IDs and an explicit review cue on each item',()=>{
  const {packs}=dictation;
  assert.equal(new Set(packs.map(p=>p.id)).size,packs.length);
  for(const p of packs){
    assert.match(p.id,/^[a-z0-9-]+$/);
    assert.ok(p.items.length>=3&&p.items.length<=5);
    assert.equal(new Set(p.items.map(i=>i.id)).size,p.items.length);
    for(const i of p.items){
      assert.match(i.id,/^[a-z0-9-]+$/);
      assert.ok(i.cue.trim());
      assert.ok(p.level===1?countWords(i.text)===1:countWords(i.text)<=6&&/^\p{Lu}.*\.$/u.test(i.text));
    }
  }
});

test('each step requires review before advancing, and completion cannot advance twice',()=>{
  const pack=dictation.packs[0];
  let state=startDictation(pack,'one-run');
  for(const item of pack.items){
    assert.equal(state.item,item.id);
    assert.equal(state.phase,'write');
    state=advanceDictation(dictation,state);
    assert.equal(state.item,item.id);
    assert.equal(state.phase,'review');
    state=advanceDictation(dictation,state);
  }
  assert.equal(state.phase,'done');
  assert.deepEqual(advanceDictation(dictation,state),state);
  assert.equal(dictationState(dictation,{...state,version:2}),null);
  assert.equal(dictationState(dictation,{...state,item:'missing'}),null);
});

test('settings pause a pack without changing saved progress',()=>{
  const state=startDictation(dictation.packs[0],'one-run');
  const profile={dictationGame:state,settings:{avoid:'queso',maxWords:100}};
  assert.deepEqual(availableDictations(dictation,profile.settings).map(p=>p.id),['palabras-s','frases-punto']);
  assert.equal(hasDictationToResume(dictation,profile),false);
  assert.equal(hasDictationToResume(dictation,{...profile,settings:{maxWords:1}}),true);
  assert.equal(profile.dictationGame,state);
});

test('a dictation checkpoint and event round-trip without changing legacy settings or reading state',()=>{
  const profile={id:'old',name:'Zorro',world:'pirates',reading:{font:'andika'},model:{},
    readingGames:{practice:{readingId:'r-0',step:2}},events:[{type:'completed',words:3}]};
  const data=new Map([[legacyProfileKey,JSON.stringify({version:2,profiles:[profile]})]]);
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const first=openProfileStore(storage),child=first.household.profiles[0];
  const next=advanceDictation(dictation,startDictation(dictation.packs[0],'new-run'));
  child.dictationGame=next;
  assert.equal(first.save(),true);
  assert.ok(data.has(storageKey));
  const result=openProfileStore(storage).household.profiles[0];
  for(const field of ['name','world','reading','readingGames','events'])assert.deepEqual(result[field],profile[field]);
  assert.deepEqual(result.dictationGame,next);
  assert.deepEqual(JSON.parse(data.get(legacyProfileKey)).profiles[0],profile);
});

test('family reports reviewed dictations separately without counting writing as reading or scoring',()=>{
  const event={type:'dictado.completed',run:'one',at:10};
  const result=summarize({events:[event,event,{...event,run:'two'}]},[]);
  assert.equal(result.dictations,2);
  assert.equal(result.words,0);
  assert.equal(result.readings,0);
  assert.equal(summarize({events:[event]},[],'today',new Date(2026,0,1)).dictations,0);
});
