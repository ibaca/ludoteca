import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureCatalog,activities,adventureCards,gameByScreen,readingItems,readingSkills} from '../src/learning-catalog.js';
import {readingLevels} from '../src/reading-level.js';
import {screenFromHash} from '../src/navigation.js';
import {sentences} from '../src/reading-format.js';
import {catalogProgress} from '../src/catalog.js';
import {summarize} from '../src/metrics.js';
import {composeWordSet,wordBuildingSets,wordBuildingWords} from '../src/word-building-content.js';

test('registration carries stable IDs, valid levels, skills and authored evidence',()=>{
  const levels=new Set(readingLevels.map(x=>x.id));
  const all=[...readingItems,...adventureCatalog,...activities];
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  for(const entry of all){
    assert.match(entry.id,/^[a-z0-9-]+$/);
    if(entry.level)assert.ok(levels.has(entry.level),entry.id);
    if(entry.skill)assert.ok(Object.hasOwn(readingSkills,entry.skill),entry.id);
  }
  assert.ok(readingItems.every(item=>item.answers.includes(item.correct)));
  for(const entry of readingItems)assert.ok(Number.isInteger(entry.evidence)&&
    entry.evidence>=0&&entry.evidence<sentences(entry.text).length,entry.id);
  assert.deepEqual(readingItems.filter(x=>x.id.startsWith('es-')).map(x=>x.id),
    Array.from({length:14},(_,i)=>'es-'+(i+1)));
});
test('screen resolution and grouped variants are generated from the same declared entries',()=>{
  const entries=[...adventureCatalog,...activities];
  assert.equal(new Set(entries.map(entry=>entry.screen)).size,entries.length);
  for(const entry of entries){
    assert.equal(screenFromHash('#'+entry.screen),entry.screen);
    assert.equal(gameByScreen(entry.screen),entry);
  }
  const elves=adventureCards().find(group=>group.id==='elfos');
  assert.deepEqual(elves.entries.map(entry=>entry.saveKey),['elves-short','elves']);
  assert.deepEqual(elves.entries.map(entry=>entry.level),[1,2]);
});
test('a new adventure descriptor participates in route and family summaries without another switch',()=>{
  const events=[{type:'maya.chapter',chapter:'start',words:8},{type:'maya.completed'}];
  assert.equal(catalogProgress(events,['maya']).chapters.get('maya/start'),3);
  const family=summarize({events},[],'all',new Date(),[{id:'maya'}]);
  assert.equal(family.games,1);
  assert.equal(family.readings,1);
  assert.equal(family.words,8);
});

test('a set reorders shared examples without changing their IDs',()=>{
  const ordered=composeWordSet(wordBuildingSets[0],[...wordBuildingWords].reverse());
  assert.deepEqual(ordered.map(word=>word.id),wordBuildingSets[0].wordIds);
  assert.throws(()=>composeWordSet({id:'invalid',wordIds:['missing']}),/Palabra desconocida/);
});
