import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureCards} from '../src/learning-catalog.js';
import {storyCollections,storyCollectionGroups} from '../src/story-collections.js';
import {familyBookPages} from '../src/family-book-content.js';
import {countWords} from '../src/metrics.js';
import {storySeriesWorld} from '../src/story-series-worlds.js';
import {storyBackground} from '../src/story-backgrounds.js';
import {storyBackgroundMarkup} from '../src/story-background-view.js';
import {storyArt} from '../src/story-pages.js';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

function gallery(){
  return storyCollectionGroups(adventureCards().map(({entries,id})=>({id,entry:entries[0]})));
}

test('the gallery has five distinct series, with every adventure exactly once',()=>{
  const groups=gallery();
  assert.deepEqual(groups.flatMap(g=>g.cards.map(c=>c.id)).sort(),adventureCards().map(c=>c.id).sort());
  assert.deepEqual(storyCollections.map(({id})=>id),['clasicos','alba','rulo','mara','teo']);
  assert.deepEqual(groups.map(g=>g.id),['clasicos','alba','rulo','mara','teo','otros']);
  const classics=groups.find(g=>g.id==='clasicos');
  assert.deepEqual(classics.cards.map(c=>c.id),['tren-paraguas','tres-cerditos','caperucita']);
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

test('Alba groups the unchanged first story with three adaptations',()=>{
  const cards=adventureCards().map(({entries,id})=>({id,entry:entries[0]}));
  const alba=storyCollectionGroups(cards).find(group=>group.id==='alba');
  assert.equal(alba.target,4);
  assert.deepEqual(alba.cards.map(c=>c.id),['arcoiris','alba-jardin','alba-castillo','alba-cielo']);
  assert.equal(alba.cards[0].entry.saveKey,'rainbowStory');
  assert.equal(alba.cards[0].entry.chapters.length,8);
  for(const {entry} of alba.cards.slice(1)){
    assert.equal(entry.chapters.length,({'alba-jardin':9,'alba-castillo':6,'alba-cielo':15}[entry.id]));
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

test('each recurring universe keeps its first book and has two complete new editions',async()=>{
  const hashes=new Set();
  for(const [series,original,saveKey,pages] of [
    ['rulo','tambor-perdido','drumStory',6],
    ['mara','bruja-arcoiris','witchRainbowStory',10],
    ['teo','isla-huellas','islandStory',8]
  ]){
    const group=gallery().find(section=>section.id===series);
    assert.equal(group.cards.length,3,series);
    const first=group.cards[0].entry;
    assert.equal(first.id,original);
    assert.equal(first.saveKey,saveKey);
    assert.equal(first.chapters.length,pages);
    const canon=storySeriesWorld(series);
    assert.ok(canon.places&&canon.rules&&canon.cast.length>=3,series);
    for(const {entry} of group.cards){
      assert.ok(storyBackgroundMarkup(storyBackground(entry),entry.series).includes(canon.premise));
    }
    for(const {entry} of group.cards.slice(1)){
      assert.equal(entry.chapters.length,6);
      assert.equal(entry.level,2);
      assert.ok(entry.optionalQuestions);
      assert.equal(new Set(entry.chapters.map(scene=>scene.id)).size,6);
      for(const [i,page] of familyBookPages(entry).entries()){
        const scene=entry.chapters[i],key=entry.id+'/'+scene.id;
        assert.ok(countWords(scene.text)<=20,key);
        assert.equal(new Set(scene.options).size,3,key);
        assert.ok(scene.options[scene.correct],key);
        assert.ok(page.text.includes(page.sharedLine)&&countWords(page.sharedLine)<=7,key);
        assert.ok(countWords(page.text)>=40&&countWords(page.text)<=62,key);
        const art=await readFile(storyArt(entry,scene).src);
        assert.equal(art.toString('ascii',8,12),'WEBP',key);
        const hash=createHash('sha256').update(art).digest('hex');
        assert.ok(!hashes.has(hash),key);
        hashes.add(hash);
      }
    }
  }
  assert.equal(hashes.size,36);
});
