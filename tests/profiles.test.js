import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfile, readProfiles, key} from '../src/profiles.js';
import {update, readingLevel, select} from '../src/engine.js';
import {items} from '../src/content.js';

test('practice changes the level of one profile only, and the next reading follows it',()=>{
  const a=createProfile('a',' Luz ','🦊'),b=createProfile('b','Nube','🐼');
  for(let n=0;n<8;n++)a.model=update(a.model,items[n],{first:true,correct:true,help:false});
  assert.equal(a.name,'Luz');
  assert.equal(readingLevel(a.model),3);
  assert.equal(select(items,a.model,[],a.settings).level,3);
  assert.equal(readingLevel(b.model),1);
  assert.equal(select(items,b.model,[],b.settings).level,1);
});
test('old progress and settings are migrated only when no new profiles are stored',()=>{
  const profile=createProfile('a','Estrella');
  const legacy={...profile,version:1,events:[{type:'started',item:'es-2'}],settings:{maxWords:7,avoid:'gato'}};
  const data=new Map([['ludoteca-v1',JSON.stringify(legacy)]]);
  const storage={getItem:k=>data.get(k)};
  const migrated=readProfiles(storage);
  assert.deepEqual(migrated.profiles[0].events,legacy.events);
  assert.deepEqual(migrated.profiles[0].settings,legacy.settings);
  data.set(key,JSON.stringify({version:2,profiles:[profile]}));
  assert.deepEqual(readProfiles(storage).profiles,[profile]);
});
