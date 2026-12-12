import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureCards} from '../src/learning-catalog.js';
import {storyCollections,storyCollectionGroups} from '../src/story-collections.js';
import {familyBookPages} from '../src/family-book-content.js';
import {countWords} from '../src/metrics.js';

test('collection groups retain every adventure exactly once, with three Classics and three distinct series seeds',()=>{
  const cards=adventureCards().map(({entries,id})=>({id,entry:entries[0]}));
  const groups=storyCollectionGroups(cards);
  assert.deepEqual(groups.flatMap(g=>g.cards.map(c=>c.id)).sort(),cards.map(c=>c.id).sort());
  assert.equal(storyCollections.length,5);
  const classics=groups.find(g=>g.id==='clasicos');
  assert.deepEqual(classics.cards.map(c=>c.id),['tren-paraguas','tres-cerditos','caperucita']);
  const starters=groups.find(g=>g.id==='aventuras').cards;
  assert.equal(new Set(starters.map(c=>c.seriesTitle)).size,3);
  assert.deepEqual(starters.map(c=>c.entry.series),['rulo','mara','teo']);
  for(const {entry} of classics.cards){
    assert.equal(entry.chapters.length,6);
    assert.ok(entry.optionalQuestions);
    for(const [index,page] of familyBookPages(entry).entries()){
      const child=entry.chapters[index];
      assert.ok(countWords(child.text)<=22);
      assert.ok(child.options[child.correct]);
      assert.ok(page.text.includes(page.sharedLine));
    }
  }
});

test('Alba groups the untouched first story with three new six-page editions',()=>{
  const cards=adventureCards().map(({entries,id})=>({id,entry:entries[0]}));
  const alba=storyCollectionGroups(cards).find(group=>group.id==='alba');
  assert.equal(alba.target,4);
  assert.deepEqual(alba.cards.map(c=>c.id),['arcoiris','alba-jardin','alba-castillo','alba-cielo']);
  assert.equal(alba.cards[0].entry.saveKey,'rainbowStory');
  assert.equal(alba.cards[0].entry.chapters.length,8);
  for(const {entry} of alba.cards.slice(1)){
    assert.equal(entry.chapters.length,6);
    assert.ok(entry.optionalQuestions);
    const pages=familyBookPages(entry);
    for(const [index,page] of pages.entries()){
      const child=entry.chapters[index];
      assert.ok(countWords(child.text)<=20,entry.id+'/'+child.id);
      assert.ok(child.options[child.correct]);
      assert.ok(page.text.includes(page.sharedLine));
      assert.ok(countWords(page.sharedLine)<=7);
    }
  }
});
