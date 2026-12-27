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
  assert.ok(curiosities.length>=74);
  assert.equal(new Set(curiosities.map(c=>c.id)).size,curiosities.length);
  assert.equal(new Set(curiosities.map(c=>c.image)).size,curiosities.length);
  assert.equal(gameByScreen(curiosityGame.screen),curiosityGame);
  for(const card of curiosities){
    assert.ok(readingTextSize(card.text).words>=10&&readingTextSize(card.text).words<=100,card.id);
    assert.ok(card.text.includes('\n\n'),card.id);
    assert.equal(card.options.length,3);
    assert.ok(card.options[card.correct],card.id);
    assert.equal(new Set(card.options).size,3);
    assert.match(card.source,/^https:\/\//);
    assert.ok(card.alt&&card.question&&card.topic);
    assert.ok([1,2,3].includes(card.conceptLevel),card.id);
  }
  assert.ok(curiosities.filter(c=>practiceEligible(c,{maxWords:30})).length<curiosities.length);
});
test('shuffle bag cycles across the catalog without repeats, and does not immediately repeat on reset',()=>{
  let deck={},previous,seen=[];
  for(let i=0;i<2*curiosities.length;i++){
    deck=nextCuriosity(curiosities,deck,()=>0);
    assert.notEqual(deck.current,previous);
    seen.push(deck.current);
    previous=deck.current;
    deck={...deck,seen:[...deck.seen,deck.current]};
  }
  assert.equal(new Set(seen.slice(0,curiosities.length)).size,curiosities.length);
  assert.equal(new Set(seen.slice(curiosities.length)).size,curiosities.length);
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
  assert.doesNotMatch(reviewButton({...curiosityReviewControl,iconOnly:true}),/aria-haspopup="dialog"/);
  assert.equal((markup.match(/<details class="ui-review-entry">/g)??[]).length,curiosities.length);
  assert.match(reviewButton({...curiosityReviewControl,iconOnly:true}),/aria-label="Ver todas las curiosidades"/);
});

test('difficulty combines calculated text size with conceptual vocabulary and comprehension',async()=>{
  const {curiosityDifficulty}=await import('../src/curiosity-difficulty.js');
  const short=curiosityDifficulty({text:'El sol da luz.'});
  const longerWords=curiosityDifficulty({text:'Astronomía, constelaciones, planetario, telescopio.'});
  assert.equal(short.words,longerWords.words);
  assert.ok(short.letters<longerWords.letters);
  assert.ok(short.level<longerWords.level);
  const get=id=>curiosityDifficulty(curiosities.find(c=>c.id===id));
  // These two passages are nearly the same size, but their ideas are not.
  assert.equal(get('elefante-salto').level,1);
  assert.equal(get('hierro-oxido').textLevel,1);
  assert.equal(get('hierro-oxido').level,3);
  assert.equal(get('diamante-grafito').conceptLevel,3);
  assert.ok(curiosities.filter(c=>curiosityDifficulty(c).level===1).length>=12);
  assert.ok(curiosities.filter(c=>curiosityDifficulty(c).level===1).every(c=>readingTextSize(c.text).words<=20));
});

test('selection starts simple, calibrates to actual letters and gives slow readers shorter texts',async()=>{
  const {chooseCuriosity,curiosityReadingProfile,curiosityDifficulty}=await import('../src/curiosity-difficulty.js');
  const build=(rate,misses=0)=>({events:Array.from({length:3},(_,i)=>[
    {type:'reading.timed',mode:'curiosidades',chapter:'sample-'+i,at:i*10+1,ms:140*rate,words:28,letters:140},
    {type:'curiosidades.outcome',chapter:'sample-'+i,at:i*10+2,firstTry:i>=misses}
  ]).flat()});
  const size=card=>curiosityDifficulty(card).letters;
  assert.equal(curiosityDifficulty(chooseCuriosity(curiosities,{},()=>.5)).level,1);
  const slow=build(850),fast=build(400),mistakes=build(400,2);
  assert.equal(curiosityReadingProfile(slow).msPerLetter,850);
  assert.equal(curiosityReadingProfile(mistakes).struggling,true);
  assert.ok(size(chooseCuriosity(curiosities,slow,()=>.5))<size(chooseCuriosity(curiosities,fast,()=>.5)));
  assert.ok(size(chooseCuriosity(curiosities,mistakes,()=>.5))<=size(chooseCuriosity(curiosities,fast,()=>.5)));
  const latestSlow={events:[{type:'reading.timed',mode:'curiosidades',at:10,ms:120_000,words:28,letters:140}]};
  assert.equal(curiosityReadingProfile(latestSlow).lastSlow,true);
  assert.ok(size(chooseCuriosity(curiosities,latestSlow,()=>.5))<140);
  const shortSlow={events:[{type:'reading.timed',mode:'curiosidades',at:10,ms:120_000,words:14,letters:65}]};
  assert.equal(globalReadingSamples(shortSlow)[0].exclusion,'too-long');
  assert.equal(curiosityReadingProfile(shortSlow).lastSlow,true);
  assert.equal(curiosityReadingProfile(shortSlow).comfortableLetters,65*.85);
  const one=build(400,1);
  assert.equal(curiosityReadingProfile(one).struggling,false);
  const interrupted={events:[...fast.events,{type:'reading.timed',mode:'curiosidades',at:100,ms:999999,words:28,letters:140}]};
  assert.equal(curiosityReadingProfile(interrupted).msPerLetter,400);
  const onlyHard=curiosities.filter(c=>curiosityDifficulty(c).level>1);
  const deck={current:curiosities[0].id,seen:curiosities.filter(c=>!onlyHard.includes(c)).map(c=>c.id)};
  assert.ok(onlyHard.some(c=>c.id===nextCuriosity(curiosities,deck,()=>.5,slow).current));
  assert.equal(nextCuriosity([],deck,()=>.5,fast),null);
  // A filtered cycle must not discard completed facts outside the filter.
  const filtered=curiosities.slice(0,2);
  const seen=curiosities.map(c=>c.id);
  const newDeck=nextCuriosity(filtered,{seen,current:filtered[0].id},()=>.5,fast);
  assert.equal(newDeck.current,filtered[1].id);
  assert.equal(newDeck.seen.length,curiosities.length-2);
});

test('science collection filters the catalogue by umbrella or topic without changing the full set',async()=>{
  const {curiosityCatalogueCards,curiosityReviewMarkup}=await import('../src/curiosity-game.js');
  const science=curiosityCatalogueCards('science');
  assert.equal(curiosityCatalogueCards('all').length,curiosities.length);
  assert.equal(curiosityCatalogueCards('Física').length,8);
  assert.equal(curiosityCatalogueCards('Química').length,8);
  assert.equal(science.length,25);
  assert.ok(science.every(c=>['Ciencia','Física','Química'].includes(c.topic)));
  assert.equal(new Set(curiosities.map(c=>c.text)).size,curiosities.length);
  assert.equal((curiosityReviewMarkup(science).match(/<details class="ui-review-entry">/g)??[]).length,science.length);
});

test('recommendations are unique, adapt to reading time and do not consume the bag',async()=>{
  const {suggestedCuriosities,completedCuriosities}=await import('../src/curiosity-game.js');
  const profile={curiosityDeck:{current:'pulpo',seen:['pulpo']},events:[
    {type:'curiosidades.chapter',chapter:'velcro'},
    {type:'reading.timed',mode:'curiosidades',chapter:'pulpo',at:10,ms:120_000,...readingTextSize(curiosities[0].text)}
  ]};
  const before=JSON.stringify(profile);
  const choices=suggestedCuriosities(curiosities,profile,()=>0);
  assert.equal(choices.length,3);
  assert.equal(new Set(choices.map(c=>c.id)).size,3);
  assert.ok(choices.every(c=>c.id!=='pulpo'&&readingTextSize(c.text).words<21));
  assert.equal(JSON.stringify(profile),before);
  assert.deepEqual(completedCuriosities(profile),new Set(['pulpo','velcro']));
  const oneRemaining={curiosityDeck:{current:'pulpo',seen:curiosities.filter(c=>c.id!=='velcro').map(c=>c.id)}};
  assert.deepEqual(suggestedCuriosities(curiosities,oneRemaining).map(c=>c.id),['velcro']);
  oneRemaining.curiosityDeck.seen.push('velcro');
  const afterCycle=suggestedCuriosities(curiosities,oneRemaining);
  assert.ok(afterCycle.every(c=>c.id!=='pulpo'));
});

test('selected level is strict, defaults to 1, and its bag repeats only after exhausting it',async()=>{
  const {curiosityLevelCards,preferredCuriosityLevel,suggestedCuriosities}=await import('../src/curiosity-game.js');
  const {curiosityDifficulty}=await import('../src/curiosity-difficulty.js');
  assert.equal(preferredCuriosityLevel({}),'1');
  assert.equal(preferredCuriosityLevel({curiosityOptions:{level:'invalid'}}),'1');
  assert.equal(preferredCuriosityLevel({curiosityOptions:{level:'3'}}),'3');
  assert.equal(curiosityLevelCards(curiosities,'all').length,curiosities.length);
  for(const level of ['1','2','3']){
    const cards=curiosityLevelCards(curiosities,level);
    assert.ok(cards.length>0);
    assert.ok(cards.every(c=>curiosityDifficulty(c).level===Number(level)));
    const other=curiosities.filter(c=>!cards.includes(c)).map(c=>c.id);
    let deck={seen:other};const visited=new Set();
    for(let i=0;i<cards.length;i++){
      const profile={curiosityDeck:deck};
      assert.ok(suggestedCuriosities(cards,profile,()=>.9).every(c=>!visited.has(c.id)));
      deck=nextCuriosity(cards,deck,()=>.9,profile);
      assert.ok(!visited.has(deck.current));visited.add(deck.current);
      deck={...deck,seen:[...deck.seen,deck.current]};
    }
    const last=deck.current;
    deck=nextCuriosity(cards,deck,()=>.9);
    assert.notEqual(deck.current,last);
    assert.ok(other.every(id=>deck.seen.includes(id)));
  }
});
