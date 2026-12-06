import test from 'node:test';
import assert from 'node:assert/strict';
import {wordBuildingWords} from '../src/word-building-content.js';
import {buildTiles,readWordBuilding,wordBuildingStep} from '../src/word-building.js';

function complete(word){
  const pool=buildTiles(word);
  return word.chunks.reduce((state,value)=>wordBuildingStep(state,'pick',
    pool.findIndex((part,i)=>part===value&&!state.picked.includes(i))),
    readWordBuilding({id:word.id,phase:'build',picked:[]}));
}
test('descriptor list supplies ordered syllables and one exact target in a short Spanish phrase',()=>{
  assert.ok(wordBuildingWords.length>=4);
  const ids=new Set();
  for(const word of wordBuildingWords) {
    assert.ok(!ids.has(word.id));ids.add(word.id);
    assert.ok(word.icon&&word.clue&&word.focus&&word.level>=1);
    assert.equal(word.chunks.join(''),word.target);
    assert.equal(word.phrase.toLocaleLowerCase('es').match(/[\p{L}\p{M}]+/gu).filter(part=>part===word.target).length,1);
    const tiles=buildTiles(word);
    assert.deepEqual(tiles,buildTiles(word));
    assert.deepEqual([...tiles].sort(),[...word.chunks,...word.distractors].sort());
    assert.notDeepEqual(tiles.slice(0,word.chunks.length),word.chunks);
  }
  assert.equal(wordBuildingWords[0].phrase,'El elfo come queso.');
  assert.deepEqual(wordBuildingWords[0].chunks,['que','so']);
});
test('wrong order can be changed without replacing the word; unused distractors do not count',()=>{
  const initial=readWordBuilding();
  const tiles=buildTiles(wordBuildingWords[0]);
  const first=wordBuildingStep(initial,'pick',tiles.indexOf('so'));
  assert.equal(wordBuildingStep(first,'pick',tiles.indexOf('so')),first);
  const wrong=wordBuildingStep(first,'pick',tiles.indexOf('que'));
  assert.equal(wordBuildingStep(wrong,'check'),wrong);
  const undone=wordBuildingStep(wordBuildingStep(wrong,'undo'),'undo');
  assert.deepEqual(undone,initial);
  const distractor=wordBuildingStep(first,'pick',tiles.indexOf('qui'));
  assert.equal(wordBuildingStep(distractor,'check'),distractor);
});
test('selection, hint, revealed phrase, and result reload without mixing profiles',()=>{
  const initial=readWordBuilding();
  const resumed=readWordBuilding(JSON.parse(JSON.stringify(wordBuildingStep(initial,'clue'))));
  assert.equal(resumed.clue,true);
  assert.equal(readWordBuilding().clue,false);
  for(const word of wordBuildingWords) {
    const picked=complete(word);
    assert.equal(picked.picked.length,word.chunks.length);
    assert.deepEqual(readWordBuilding(JSON.parse(JSON.stringify(picked))),picked);
    const reveal=wordBuildingStep(picked,'check');
    assert.equal(reveal.phase,'reveal');
    assert.deepEqual(readWordBuilding(reveal),reveal);
    assert.equal(wordBuildingStep(reveal,'identify','palabra falsa'),reveal);
    const result=wordBuildingStep(reveal,'identify',word.target.toLocaleUpperCase('es'));
    assert.equal(result.phase,'result');
    assert.deepEqual(readWordBuilding(result),result);
    assert.equal(wordBuildingStep(result,'restart').id,word.id);
    assert.equal(wordBuildingStep(result,'restart').phase,'build');
    assert.notEqual(wordBuildingStep(result,'next').id,word.id);
  }
});
test('invalid saved selections fall back to the same descriptor or the first if absent',()=>{
  assert.deepEqual(readWordBuilding({id:'sapo',phase:'reveal',picked:[0]}),
    {id:'sapo',phase:'build',picked:[],clue:false});
  assert.deepEqual(readWordBuilding({id:'sapo',phase:'build',picked:[1e5]}),
    {id:'sapo',phase:'build',picked:[],clue:false});
  assert.equal(readWordBuilding({id:'unknown',phase:'result',picked:[]}).id,'queso');
});

test('word audio starts on intentional entry to a build, never on a reload or an unfinished sentence',async()=>{
  const {shouldSpeakWord}=await import('../src/word-building.js');
  assert.equal(shouldSpeakWord({phase:'build'},true,true),true);
  assert.equal(shouldSpeakWord({phase:'build'},false,true),false);
  assert.equal(shouldSpeakWord({phase:'build'},true,false),false);
  assert.equal(shouldSpeakWord({phase:'reveal'},true,true),false);
  assert.equal(shouldSpeakWord({phase:'result'},true,true),false);
});
