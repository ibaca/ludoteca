import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../src/engine.js';
import {openProfileStore,storageKey,backupKey,legacyProfileKey} from '../src/profile-storage.js';

import {withoutSpeedRound} from '../src/speed-history-removal.js';
import {speedLevels} from '../src/speed-content.js';
import {startSpeed} from '../src/speed-engine.js';

const v1Key='ludoteca-v1';
const stamp=1796544000000;
const fixture=()=>({
  version:2, activeProfile:'cometa', screen:'lectura',
  futureHouseholdSetting:{format:'test',list:[true,false]},
  profiles:[{
    id:'cometa',name:'Cometa',avatar:'🦊',world:'pirates',
    reading:{font:'andika',size:'large',spacing:'roomy',punctuation:'marked'},
    cast:{mode:'custom',names:['Alba','Teo','']},settings:{maxWords:24,avoid:'hielo'},
    model:{...initial(),literal:{a:6,b:3,n:5}},events:[{type:'completed',at:stamp,item:'es-1',words:6}],
    playTime:{'2026-12-05':{visibleMs:2500,totalMs:3000}},
    lastGame:'lectura',lastReading:'practice',
    readingGames:{practice:{readingId:'es-2',step:1,marks:['correct','pending','pending','pending','pending'],
      order:[2,0,1],attempt:1,help:false,hintShown:false,pendingFeedback:1,
      selectedVote:1,questionOpen:true,pendingCorrect:true,replay:false,scroll:120}},
    lantern:{node:'shed',phase:'reading',marks:['correct','correct','pending','pending','pending'],
      trail:['start','garden','shed'],questionOpen:true},
    branchPreviews:{lantern:{route:'river/bridge/workshop/tower',state:{node:'bridge',phase:'reading',
      marks:['correct','correct','pending','pending','pending'],trail:['start','river','bridge']}}},
    tracePlace:{key:'5',phase:1,guide:false},traceFont:'opendyslexic',traceStars:{5:3,s:1},
    wordBuilding:{id:'queso',phase:'build',picked:[1],clue:true},
    futureProfileSetting:{keep:[5,{hidden:true}]}
  }]
});

function memory(entries={}, {denyReads=new Set(),denyWrites=new Set()}={}) {
  const values=new Map(Object.entries(entries));
  const writes=[];
  const read=key=>values.get(key)??null;
  return {writes,read,parsed:key=>JSON.parse(read(key)),
    getItem(key){
      if(denyReads.has(key))throw new Error('Storage read blocked');
      return read(key);
    },
    setItem(key,value){
      if(denyWrites.has(key))throw new Error('Storage write blocked');
      const string=String(value); writes.push([key,string]); values.set(key,string);
    },
    removeItem(key){writes.push([key,null]); values.delete(key);}
  };
}
const json=JSON.stringify;

test('V2 profile migration preserves identity, preferences, data, checkpoints and unknown fields',()=>{
  const original=fixture(), before=json(original);
  const storage=memory({[legacyProfileKey]:before});
  const first=openProfileStore(storage);
  assert.deepEqual(first.household.profiles,original.profiles);
  assert.deepEqual(first.household.futureHouseholdSetting,original.futureHouseholdSetting);
  assert.equal(first.household.screen,original.screen);
  assert.equal(first.household.activeProfile,original.activeProfile);
  assert.equal(storage.read(legacyProfileKey),before);
  // Whether promotion is immediate or on the first change, neither a reload
  // nor startup housekeeping may erase an untouched profile.
  const second=openProfileStore(storage);
  assert.deepEqual(second.household.profiles,original.profiles);
  assert.equal(second.save(),true);
  assert.deepEqual(openProfileStore(storage).household.profiles,original.profiles);
  assert.equal(storage.read(legacyProfileKey),before);
  assert.ok(storage.writes.every(([key])=>[storageKey,backupKey].includes(key)));
});

test('V1 migration keeps the legacy profile identity, progression, settings and events',()=>{
  const profile=fixture().profiles[0];
  const old={version:1,model:profile.model,events:profile.events,settings:profile.settings};
  const before=json(old), storage=memory({[v1Key]:before});
  const store=openProfileStore(storage), migrated=store.household.profiles[0];
  assert.equal(store.household.profiles.length,1);
  assert.equal(migrated.id,'legacy');
  assert.equal(migrated.name,'Mi perfil');
  for(const field of ['model','events','settings'])assert.deepEqual(migrated[field],old[field]);
  assert.equal(store.save(),true);
  assert.deepEqual(openProfileStore(storage).household.profiles,[migrated]);
  assert.equal(storage.read(v1Key),before);
});

test('a fresh unchanged startup never creates empty disk data',()=>{
  const storage=memory();
  assert.equal(openProfileStore(storage).household.profiles.length,0);
  openProfileStore(storage).save();
  assert.deepEqual(storage.writes,[]);
});

test('corrupt primary restores a valid backup or legacy without touching older keys',()=>{
  const original=fixture(), before=json(original), intactBackup=json({...original,version:3});
  for(const key of [backupKey,legacyProfileKey]){
    const intact=key===backupKey?intactBackup:before;
    const storage=memory({[storageKey]:'{"truncated"', [key]:intact});
    const recovered=openProfileStore(storage);
    assert.deepEqual(recovered.household.profiles,original.profiles);
    assert.equal(recovered.household.activeProfile,original.activeProfile);
    assert.equal(recovered.household.screen,original.screen);
    recovered.household.profiles[0].name='Luna';
    assert.equal(recovered.save(),true);
    assert.equal(openProfileStore(storage).household.profiles[0].name,'Luna');
    if(key===legacyProfileKey)assert.equal(storage.read(key),intact);
    if(key===backupKey)assert.doesNotThrow(()=>storage.parsed(backupKey));
  }
});

test('a newer envelope or a failed primary read prevents all writes even with a legacy copy',()=>{
  const legacy=json(fixture()), newer=json({...fixture(),version:4});
  const cases=[
    memory({[storageKey]:newer,[legacyProfileKey]:legacy}),
    memory({[storageKey]:newer,[legacyProfileKey]:legacy},{denyReads:new Set([storageKey])})
  ];
  for(const storage of cases){
    const store=openProfileStore(storage);
    store.household.profiles.push({...fixture().profiles[0],id:'test'});
    assert.equal(store.save(),false);
    assert.deepEqual(storage.writes,[]);
    assert.equal(storage.read(storageKey),newer);
    assert.equal(storage.read(legacyProfileKey),legacy);
  }
});

test('a late write from V2 cannot replace a current V3 profile or checkpoint',()=>{
  const old=fixture(), storage=memory({[legacyProfileKey]:json(old)});
  const current=openProfileStore(storage);
  current.household.profiles[0].name='Estrella';
  current.household.profiles[0].readingGames.practice.pendingFeedback=null;
  assert.equal(current.save(),true);
  // An old/service-worker-cached app continues saving in its own V2 key.
  old.profiles[0].name='Anterior';
  storage.setItem(legacyProfileKey,json(old));
  const next=openProfileStore(storage);
  assert.equal(next.household.profiles[0].name,'Estrella');
  assert.equal(next.household.profiles[0].readingGames.practice.pendingFeedback,null);
  assert.equal(storage.parsed(legacyProfileKey).profiles[0].name,'Anterior');
});

test('concurrent V3 stores preserve different preferences and statistics without duplicating events',()=>{
  const storage=memory({[legacyProfileKey]:json(fixture())});
  const first=openProfileStore(storage), second=openProfileStore(storage);
  const firstProfile=first.household.profiles[0], secondProfile=second.household.profiles[0];
  const left={type:'completed',at:stamp+100,item:'es-2',words:5};
  const right={type:'hint',at:stamp+101,item:'es-2'};
  firstProfile.reading.font='opendyslexic';
  firstProfile.events.push(left);
  firstProfile.playTime['2026-12-05'].visibleMs+=400;
  firstProfile.playTime['2026-12-05'].totalMs+=500;
  assert.equal(first.save(),true);
  secondProfile.reading.size='larger';
  secondProfile.events.push(right);
  secondProfile.playTime['2026-12-05'].visibleMs+=100;
  secondProfile.playTime['2026-12-05'].totalMs+=150;
  secondProfile.playTime['2026-12-06']={visibleMs:900,totalMs:1100};
  assert.equal(second.save(),true);
  const profile=openProfileStore(storage).household.profiles[0];
  assert.equal(profile.reading.font,'opendyslexic');
  assert.equal(profile.reading.size,'larger');
  assert.deepEqual(profile.playTime,{
    '2026-12-05':{visibleMs:3000,totalMs:3650},
    '2026-12-06':{visibleMs:900,totalMs:1100}
  });
  assert.equal(profile.events.length,3);
  assert.ok(profile.events.some(event=>json(event)===json(left)));
  assert.ok(profile.events.some(event=>json(event)===json(right)));
  // The active game keeps a reference to its selected profile while it renders.
  secondProfile.traceStars.s=2;
  assert.equal(second.save(),true);
  const final=openProfileStore(storage).household.profiles[0];
  assert.equal(final.traceStars.s,2);
  assert.equal(final.events.length,3);
  assert.equal(final.reading.font,'opendyslexic');
});

test('a late scroll update from another tab does not roll back a newer reading step',()=>{
  const storage=memory({[legacyProfileKey]:json(fixture())});
  const first=openProfileStore(storage), second=openProfileStore(storage);
  const a=first.household.profiles[0].readingGames.practice;
  a.step=2;a.readingId='es-3';a.marks[1]='correct';a.pendingFeedback=null;a.pendingCorrect=false;
  assert.equal(first.save(),true);
  second.household.profiles[0].readingGames.practice.scroll=50;
  assert.equal(second.save(),true);
  assert.deepEqual(openProfileStore(storage).household.profiles[0].readingGames.practice,a);
});

test('removing a test round updates history and best without touching a newer or other profile',()=>{
  const level=speedLevels.find(level=>level.id==='palabras'), id=level.id;
  const run=(run,ms)=>({...startSpeed(level,{maxWords:100,avoid:''},run,()=>0.5),
    results:Array.from({length:10},()=>({ms,misses:0}))});
  const event=(run,mean)=>({type:'speed.completed',at:stamp,level:id,run,mean,first:10});
  const clean=fixture(), profile=clean.profiles[0];
  const testRun=run('test',300);
  const real=event('real',2000), trial=event('test',300), other=profile.events[0];
  profile.events.push(real,trial,trial);
  profile.speedResults={[id]:testRun};
  profile.speedRuns={[id]:testRun};
  profile.speedBests={[id]:{run:'test',mean:300}};
  clean.profiles.push({...profile,id:'other'});
  const storage=memory({[storageKey]:json({...clean,version:3})});
  const here=openProfileStore(storage), there=openProfileStore(storage);
  const thisProfile=here.household.profiles[0], thatProfile=there.household.profiles[0];
  thatProfile.speedRuns[id]=startSpeed(level,{maxWords:100,avoid:''},'in-progress',()=>0.5);
  thatProfile.events.push(event('concurrent',1500));
  assert.equal(there.save(),true);
  Object.assign(thisProfile,withoutSpeedRound(thisProfile,level,'test'));
  assert.equal(thisProfile.speedBests[id].run,'real');
  assert.equal(here.save(),true);
  thatProfile.events.push({...other,at:stamp+1});
  assert.equal(there.save(),true);
  const [saved,unaffected]=openProfileStore(storage).household.profiles;
  assert.deepEqual(saved.events,[other,real,event('concurrent',1500),{...other,at:stamp+1}]);
  assert.equal(saved.speedBests[id].run,'concurrent');
  assert.equal(saved.speedRuns[id].run,'in-progress');
  assert.equal(saved.speedResults[id],undefined);
  assert.equal(unaffected.speedBests[id].run,'test');
  assert.equal(unaffected.events.length,4);
});


test('reading history decisions persist independently across tabs and profiles',()=>{
  const storage=memory({[legacyProfileKey]:json(fixture())});
  const a=openProfileStore(storage),b=openProfileStore(storage),pa=a.household.profiles[0],pb=b.household.profiles[0];
  pa.readingAdjustments={one:'removed'};assert.equal(a.save(),true);
  pb.readingAdjustments={two:'include'};assert.equal(b.save(),true);
  pa.readingAdjustments.three='exclude';assert.equal(a.save(),true);
  assert.deepEqual(openProfileStore(storage).household.profiles[0].readingAdjustments,{one:'removed',two:'include',three:'exclude'});
});

test('removing a sample wins over a stale automatic-filter reset',()=>{
  const storage=memory({[legacyProfileKey]:json(fixture())});
  const base=openProfileStore(storage);base.household.profiles[0].readingAdjustments={one:'include'};assert.equal(base.save(),true);
  const a=openProfileStore(storage),b=openProfileStore(storage);
  a.household.profiles[0].readingAdjustments.one='removed';assert.equal(a.save(),true);
  delete b.household.profiles[0].readingAdjustments.one;assert.equal(b.save(),true);
  assert.equal(openProfileStore(storage).household.profiles[0].readingAdjustments.one,'removed');
});
