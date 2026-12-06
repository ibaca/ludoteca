import test from 'node:test';
import assert from 'node:assert/strict';
import {readingLevelBadge,readingRunMeta} from '../src/reading-level.js';
import {catalogProgress} from '../src/catalog.js';
import {gameScreen,screenOnLoad} from '../src/navigation.js';
import {summarize} from '../src/metrics.js';

test('a passage and a chapter use the same accessible difficulty label',()=>{
  assert.match(readingRunMeta('Reto 1 de 5',1),/Reto 1 de 5.*Nivel 1/);
  assert.match(readingRunMeta('Capítulo 2 de 5',2),/Capítulo 2 de 5.*Nivel 2/);
  assert.equal(readingLevelBadge('2'),'');
});

test('both elf levels can be resumed separately and still count in family totals',()=>{
  const trail='start/lounge/sofa/tree/basket';
  const events=[{type:'elves.chapter',chapter:'start',words:26},
    {type:'elves-short.chapter',chapter:'start',words:9},
    {type:'elves-short.chapter',chapter:'lounge',words:10},
    {type:'elves-short.hint'},{type:'elves-short.completed'},
    {type:'elves-short.routeFinished',route:trail}];
  const progress=catalogProgress(events);
  assert.equal(screenOnLoad('#elfos-breve','elfos'),'elfos-breve');
  assert.equal(gameScreen('elfos-breve'),true);
  assert.equal(progress.chapters.get('elves-short/lounge'),3);
  assert.equal(progress.chapters.has('elves/lounge'),false);
  assert.equal(progress.routes.get('elves-short/'+trail),1);
  assert.equal(progress.routes.has('elves/'+trail),false);
  const family=summarize({events},[]);
  assert.equal(family.elves,1);
  assert.equal(family.readings,3);
  assert.equal(family.words,45);
  assert.equal(family.hints,1);
});
