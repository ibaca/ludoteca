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
test('a wrong final tile clears the slots immediately, and a partial choice is removable',()=>{
  const initial=readWordBuilding();
  const tiles=buildTiles(wordBuildingWords[0]);
  const first=wordBuildingStep(initial,'pick',tiles.indexOf('so'));
  assert.equal(wordBuildingStep(first,'pick',tiles.indexOf('so')),first);
  assert.deepEqual(wordBuildingStep(first,'pick',tiles.indexOf('que')),initial);
  assert.deepEqual(wordBuildingStep(first,'pick',tiles.indexOf('qui')),initial);
  assert.deepEqual(wordBuildingStep(first,'remove',0),initial);
  const withClue=wordBuildingStep(first,'clue');
  assert.equal(wordBuildingStep(withClue,'pick',tiles.indexOf('que')).clue,true);
});
test('correct builds move straight to the phrase and a success advances to a fresh word',()=>{
  for(const word of wordBuildingWords) {
    const reveal=complete(word);
    assert.equal(reveal.picked.length,word.chunks.length);
    assert.equal(reveal.phase,'reveal');
    assert.deepEqual(readWordBuilding(JSON.parse(JSON.stringify(reveal))),reveal);
    assert.equal(wordBuildingStep(reveal,'identify','palabra falsa'),reveal);
    const result=wordBuildingStep(reveal,'identify',word.target.toLocaleUpperCase('es'));
    assert.equal(result.phase,'result');
    const next=wordBuildingStep(result,'next');
    assert.notEqual(next.id,word.id);
    assert.equal(next.phase,'build');
    assert.deepEqual(next.picked,[]);
    assert.deepEqual(readWordBuilding(result),next);
  }
});
test('saved partial picks and hints survive; old full builds resume without the check button',()=>{
  const initial=readWordBuilding();
  const pool=buildTiles(wordBuildingWords[0]);
  const pick=wordBuildingStep(initial,'clue');
  const partial=wordBuildingStep(pick,'pick',pool.indexOf('que'));
  assert.deepEqual(readWordBuilding(JSON.parse(JSON.stringify(partial))),partial);
  assert.equal(readWordBuilding().clue,false);
  const legacy={...complete(wordBuildingWords[0]),phase:'build',clue:true};
  assert.deepEqual(readWordBuilding(legacy),{...legacy,phase:'reveal'});
  assert.deepEqual(readWordBuilding({...legacy,picked:[...legacy.picked].reverse()}),{...initial,clue:true});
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
