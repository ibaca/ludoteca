import test from 'node:test';
import assert from 'node:assert/strict';
import {dictation} from '../src/dictation-content.js';
import {advanceDictation,availableDictations,dictationRoute,dictationState,hasDictationToResume,startDictation} from '../src/dictation.js';
import {summarize,countWords} from '../src/metrics.js';
import {openProfileStore,legacyProfileKey,storageKey} from '../src/profile-storage.js';

test('short packs use stable IDs and an explicit review cue on each item',()=>{
  const {packs}=dictation;
  assert.equal(new Set(packs.map(p=>p.id)).size,packs.length);
  for(const p of packs){
    assert.match(p.id,/^[a-z0-9-]+$/);
    assert.ok(p.items.length===8);
    assert.equal(new Set(p.items.map(i=>i.id)).size,p.items.length);
    for(const i of p.items){
      assert.match(i.id,/^[a-z0-9-]+$/);
      assert.ok(i.cue.trim());
      assert.ok(p.level===0?countWords(i.text)===1:countWords(i.text)>=(p.level===1?3:6)&&countWords(i.text)<=(p.level===1?5:10)&&/^[¿¡]?\p{Lu}.*[.!?]$/u.test(i.text));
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
  assert.equal(dictationState(dictation,{...state,version:3}),null);
  assert.equal(dictationState(dictation,{...state,item:'missing'}),null);
});

test('filters skip blocked examples in new rounds but pause an existing round unchanged',()=>{
  const pack=dictation.packs.find(p=>p.id==='palabras-c-qu');
  const state=startDictation(pack,'one-run');
  const settings={avoid:'queso',maxWords:100};
  const profile={dictationGame:state,settings};
  assert.ok(availableDictations(dictation,settings).includes(pack));
  assert.equal(hasDictationToResume(dictation,profile),false);
  assert.equal(hasDictationToResume(dictation,{...profile,settings:{maxWords:1}}),true);
  assert.equal(profile.dictationGame,state);
  assert.equal(startDictation(pack,'two',8,settings).items.length,6);
  assert.ok(!startDictation(pack,'two',8,settings).items.includes('queso'));
  assert.equal(startDictation(pack,'short',4,settings).items.length,4);
  assert.equal(startDictation(dictation.packs.find(p=>p.level===1),'impossible',8,{maxWords:1}),null);
});

test('V1 rounds stay at four and preserve the exact review step and run ID',()=>{
  const old={version:1,pack:'frases-punto',item:'luna',phase:'review',run:'original'};
  const state=dictationState(dictation,old);
  assert.deepEqual(state.items,['gato','luna','rana','pato']);
  assert.equal(state.phase,'review');
  assert.equal(state.item,'luna');
  assert.equal(state.run,'original');
  assert.deepEqual(dictationRoute(dictation,{dictationGame:old}),{view:'jugar',key:'frases-punto'});
  assert.equal(advanceDictation(dictation,{...old,item:'pato'}).phase,'done');
});

test('the most recently chosen valid pack resumes without locking levels',()=>{
  const [a,b]=dictation.packs;
  const progressA=startDictation(a,'a',6);
  const progressB=startDictation(b,'b',8);
  const profile={dictationLastPack:b.id,dictationRuns:{[a.id]:progressA,[b.id]:progressB},
    dictationOptions:{masteredWords:true,length:4}};
  assert.deepEqual(dictationRoute(dictation,profile),{view:'jugar',key:b.id});
  assert.equal(progressA.items.length,6);
  assert.equal(progressB.items.length,8);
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

test('two tabs saving separate series preserve both checkpoints and last independent options',()=>{
  const data=new Map([[storageKey,JSON.stringify({version:3,profiles:[{id:'one',name:'Zorro',events:[]}]})]]);
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const first=openProfileStore(storage),second=openProfileStore(storage);
  const a=first.household.profiles[0],b=second.household.profiles[0];
  const [packA,packB]=dictation.packs;
  a.dictationRuns={[packA.id]:startDictation(packA,'run-a',4)};
  b.dictationRuns={[packB.id]:startDictation(packB,'run-b',6)};
  a.dictationOptions={length:4};
  b.dictationOptions={masteredWords:true};
  assert.ok(first.save());assert.ok(second.save());
  const view=openProfileStore(storage).household.profiles[0];
  assert.deepEqual(Object.keys(view.dictationRuns),[packA.id,packB.id]);
  assert.deepEqual(view.dictationOptions,{length:4,masteredWords:true});
});
