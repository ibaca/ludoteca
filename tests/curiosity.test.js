import test from 'node:test';
import assert from 'node:assert/strict';
import {curiosities,curiosityGame} from '../src/curiosity-content.js';
import {nextCuriosity,curiosityActive} from '../src/curiosity-game.js';
import {planRestart} from '../src/session-restart.js';
import {gameByScreen} from '../src/learning-catalog.js';
import {readingTextSize} from '../src/metrics.js';
import {globalReadingSamples,globalReadingModes} from '../src/global-reading.js';
import {practiceEligible} from '../src/catalog.js';

test('curiosidades: independent illustrated nonfiction, source, answer and suitable length',()=>{
  assert.equal(curiosities.length,10);
  assert.equal(new Set(curiosities.map(c=>c.id)).size,10);
  assert.equal(new Set(curiosities.map(c=>c.image)).size,10);
  assert.equal(gameByScreen(curiosityGame.screen),curiosityGame);
  for(const card of curiosities){
    assert.ok(readingTextSize(card.text).words>=24&&readingTextSize(card.text).words<=43,card.id);
    assert.ok(card.text.includes('\n\n'),card.id);
    assert.equal(card.options.length,3);
    assert.ok(card.options[card.correct],card.id);
    assert.equal(new Set(card.options).size,3);
    assert.match(card.source,/^https:\/\//);
    assert.ok(card.alt&&card.question&&card.topic);
  }
  assert.ok(curiosities.filter(c=>practiceEligible(c,{maxWords:30})).length<10);
});
test('shuffle bag cycles across all ten without repeats, and does not immediately repeat on reset',()=>{
  let deck={},previous,seen=[];
  for(let i=0;i<20;i++){
    deck=nextCuriosity(curiosities,deck,()=>0);
    assert.notEqual(deck.current,previous);
    seen.push(deck.current);
    previous=deck.current;
    deck={...deck,seen:[...deck.seen,deck.current]};
  }
  assert.equal(new Set(seen.slice(0,10)).size,10);
  assert.equal(new Set(seen.slice(10)).size,10);
  assert.equal(nextCuriosity([],deck),null);
  assert.equal(nextCuriosity(curiosities.slice(0,1),deck,()=>0).current,'pulpo');
});
test('a started question can be resumed or reset without discarding earlier readings',()=>{
  const profile={settings:{},curiosityDeck:{current:'pulpo',seen:['velcro']},curiosityReading:{version:1,index:0,phase:'reading'},events:[{type:'curiosidades.completed'}]};
  assert.equal(curiosityActive(curiosityGame,profile),false);
  profile.curiosityReading.phase='question';
  assert.equal(curiosityActive(curiosityGame,profile),true);
  planRestart(curiosityGame,profile)();
  assert.equal(curiosityActive(curiosityGame,profile),false);
  assert.deepEqual(profile.curiosityDeck.seen,['velcro']);
  assert.equal(profile.events.length,1);
});
test('time and volume of a fact use the shared reading metrics',()=>{
  const card=curiosities[0],size=readingTextSize(card.text);
  const samples=globalReadingSamples({events:[{type:'reading.timed',mode:'curiosidades',chapter:card.id,at:1,ms:90_000,session:'one',...size}]});
  assert.equal(globalReadingModes.curiosidades,curiosityGame.title);
  assert.equal(samples.length,1);
  assert.equal(samples[0].words,size.words);
  assert.equal(samples[0].ms,90_000);
  assert.equal(samples[0].chapter,card.id);
});

test('family review uses the same illustrated question template with all facts and sources',async()=>{
  const {curiosityReviewMarkup,curiosityReviewControl}=await import('../src/curiosity-game.js');
  const {reviewButton}=await import('../src/review-dialog.js');
  const markup=curiosityReviewMarkup();
  assert.equal((markup.match(/<section>/g)??[]).length,curiosities.length);
  assert.equal((markup.match(/Respuesta: /g)??[]).length,curiosities.length);
  for(const card of curiosities){
    assert.ok(markup.includes(card.title));
    assert.ok(markup.includes(card.options[card.correct]));
    assert.ok(markup.includes(card.source));
  }
  assert.match(reviewButton({...curiosityReviewControl,iconOnly:true}),/aria-haspopup="dialog"/);
  assert.match(reviewButton({...curiosityReviewControl,iconOnly:true}),/aria-label="Ver todas las curiosidades"/);
});
