import test from 'node:test';
import assert from 'node:assert/strict';
import {storyArt,storyArtStyle} from '../src/story-pages.js';
import {countWords,dayKey} from '../src/metrics.js';
import {drumStory,rainbowStory,illustratedStories} from '../src/illustrated-story-content.js';
import {illustratedState,illustratedAdvance,illustratedActive,illustratedAvailable,illustratedJump,illustratedReadPages} from '../src/illustrated-story.js';
import {gameRoute} from '../src/navigation.js';
import {planRestart} from '../src/session-restart.js';
import {globalReadingDays,globalReadingSamples,globalReadingModes} from '../src/global-reading.js';

test('illustrated story is discoverable, short, and has independent progress and filters',()=>{
  const entry=gameRoute('tambor-perdido').game;
  assert.equal(entry.level,2);
  assert.equal(entry.chapters.length,6);
  assert.equal(new Set(entry.chapters.map(c=>c.id)).size,6);
  assert.equal(new Set(entry.chapters.map(c=>c.image)).size,6);
  assert.ok(entry.chapters.every(c=>[2,3].includes((c.text.match(/[.!?](?=\s|$)/gu)??[]).length)));
  assert.ok(entry.chapters.every(c=>countWords(c.text)<=36&&c.alt&&c.options.length===3&&c.options[c.correct]));
  const profile={drumStory:{version:1,index:2,phase:'correct'},events:[{type:'other'}],songStory:{version:1},settings:{maxWords:100}};
  assert.equal(illustratedActive(entry,profile),true);
  assert.equal(illustratedAvailable(entry,{settings:{maxWords:10}}),false);
  assert.equal(illustratedState(entry,{...profile.drumStory,index:7}).index,0);
  assert.equal(illustratedState(entry,JSON.parse(JSON.stringify(profile.drumStory))).phase,'correct');
  planRestart(entry,profile)();
  assert.equal(profile.drumStory,undefined);
  assert.equal(profile.events.length,1);
  assert.deepEqual(profile.songStory,{version:1});
  assert.equal(planRestart(entry,{drumStory:{version:3}}),null);
});

test('each illustrated page must be read and answered before advancing; finishing cannot be repeated',()=>{
  let state=illustratedState(drumStory);
  for(const [i,chapter] of drumStory.chapters.entries()){
    assert.equal(state.index,i);
    assert.equal(state.phase,'reading');
    assert.equal(illustratedAdvance(drumStory,state,'next'),state);
    state=illustratedAdvance(drumStory,state,'reveal');
    assert.equal(state.phase,'question');
    assert.equal(illustratedAdvance(drumStory,state,'answer',(chapter.correct+1)%3),state);
    state=illustratedAdvance(drumStory,state,'answer',chapter.correct);
    assert.equal(state.phase,'correct');
    assert.equal(illustratedAdvance(drumStory,state,'reveal'),state);
    state=illustratedAdvance(drumStory,state,'next');
  }
  assert.equal(state.phase,'done');
  assert.equal(illustratedAdvance(drumStory,state,'next'),state);
});

test('the story feeds global reading stats once, not again when chapter is solved',()=>{
  const now=new Date(2026,11,10,12),at=now.getTime();
  const mode=drumStory.id;
  assert.equal(globalReadingModes[mode],drumStory.title);
  const samples=globalReadingSamples({events:[
    {type:'reading.timed',at,mode,ms:6000,words:28,letters:100},
    {type:mode+'.chapter',at,words:28},
    {type:'reading.timed',at,mode,ms:6000,words:24,letters:90,assisted:true,audioPlays:2},
  ]});
  const day=globalReadingDays(samples,{mode,now}).find(row=>row.day===dayKey(now));
  assert.equal(day.words,52);
  assert.equal(day.usable,1);
  assert.equal(day.excluded,1);
});

test('the rainbow story has eight easy independent chapters and counts toward Mi lectura',()=>{
  const entry=gameRoute(rainbowStory.screen).game;
  assert.equal(entry.level,2);
  assert.equal(entry.chapters.length,8);
  assert.equal(new Set(entry.chapters.map(({image})=>image)).size,8);
  assert.equal(new Set(entry.chapters.map(({id})=>id)).size,8);
  assert.ok(entry.chapters.every(c=>countWords(c.text)<=16&&c.alt&&c.options.length===3&&c.options[c.correct]));
  assert.ok(entry.chapters.every(c=>{
    const sentences=c.text.split(/[.!?]/).filter(t=>t.trim());
    return [2,3].includes(sentences.length)&&sentences.every(t=>countWords(t)<=9);
  }));
  assert.equal(globalReadingModes[entry.id],entry.title);
  assert.notEqual(entry.saveKey,drumStory.saveKey);
});

test('every illustrated story uses the same catalog metadata in routes and reading stats',()=>{
  for(const {id,screen,title} of illustratedStories){
    assert.equal(gameRoute(screen).game.id,id);
    assert.equal(globalReadingModes[id],title);
  }
  assert.equal(new Set(illustratedStories.map(s=>s.id)).size,illustratedStories.length);
  assert.equal(new Set(illustratedStories.map(s=>s.saveKey)).size,illustratedStories.length);
});

test('Mara inherits the shared reader and keeps ten easy, independent chapters',()=>{
  const entry=gameRoute('bruja-arcoiris').game;
  assert.equal(entry.level,2);
  assert.equal(entry.chapters.length,10);
  assert.equal(new Set(entry.chapters.map(c=>c.id)).size,10);
  assert.equal(new Set(entry.chapters.map(c=>c.image)).size,10);
  for(const chapter of entry.chapters){
    const sentences=chapter.text.split(/[.!?]/).filter(t=>t.trim());
    assert.ok([2,3].includes(sentences.length),chapter.id);
    assert.ok(sentences.every(t=>countWords(t)<=10),chapter.id);
    assert.ok(countWords(chapter.text)<=22,chapter.id);
    assert.ok(chapter.alt&&new Set(chapter.options).size===3&&chapter.options[chapter.correct],chapter.id);
  }
  assert.equal(globalReadingModes[entry.id],entry.title);
  const profile={witchRainbowStory:{version:1,index:9,phase:'correct'},rainbowStory:{version:1,index:4,phase:'reading'}};
  assert.ok(illustratedActive(entry,profile));
  planRestart(entry,profile)();
  assert.equal(profile.witchRainbowStory,undefined);
  assert.equal(profile.rainbowStory.index,4);
});

test('jumping can revisit a page but never credits unread pages or destroys earned ones',()=>{
  const entry=gameRoute('bruja-arcoiris').game;
  const legacy=illustratedState(entry,{version:1,index:2,phase:'question'});
  assert.deepEqual(illustratedReadPages(legacy),[0,1]);
  assert.equal(illustratedJump(entry,legacy,2).phase,'reading');
  assert.equal(illustratedJump(entry,legacy,-1),legacy);
  const last=illustratedJump(entry,legacy,9);
  assert.deepEqual(illustratedReadPages(illustratedState(entry,last)),[0,1]);
  const done=illustratedAdvance(entry,{...last,phase:'correct'},'next');
  assert.equal(done.phase,'done');
  assert.deepEqual(illustratedReadPages(done),[0,1,9]);
  const again=illustratedJump(entry,done,0);
  assert.equal(again.phase,'reading');
  assert.deepEqual(illustratedReadPages(again),[0,1,9]);
});

test('art styles are descriptor-driven and keep the old path for single-style books',()=>{
  const entry=gameRoute('bruja-arcoiris').game;
  assert.equal(storyArtStyle(entry,'acuarela').id,'carboncillo');
  assert.equal(storyArt(entry,entry.chapters[5],'carboncillo').src,'./art/bruja-arcoiris/carboncillo/06.webp');
  assert.equal(storyArt(entry,entry.chapters[5]).src,'./art/bruja-arcoiris/carboncillo/06.webp');
  assert.equal(storyArtStyle(rainbowStory,'carboncillo'),undefined);
  assert.equal(storyArt(rainbowStory,rainbowStory.chapters[0]).src,'./art/arcoiris/01.webp');
});

test('the expanded Mara text is tied to the same ten pages and the clues do not contradict the art',()=>{
  const entry=gameRoute('bruja-arcoiris').game;
  assert.deepEqual(Object.keys(entry.readAloud),entry.chapters.map(c=>c.id));
  for(const chapter of entry.chapters)
    assert.ok(countWords(entry.readAloud[chapter.id])>countWords(chapter.text),chapter.id);
  const chapter=Object.fromEntries(entry.chapters.map(page=>[page.id,page]));
  for(const [id,pattern] of Object.entries({
    lluvia:/Ñico.*vol(?:aba|ó)|Ñico.*vuela/i,capa:/trueno/i,busqueda:/hacia el río/i,puente:/alguien está llorando/i,
    rocas:/trueno le dio|trueno le había dado/i,secreto:/sac(?:a|an|ó) la lengua/i,
    miedo:/no quería dejarte a oscuras, Ñico\. Voy a darte luz/i,todos:/charco/i
  })){
    assert.match(chapter[id].text,pattern,id);
    assert.match(entry.readAloud[id],pattern,id);
  }
  assert.doesNotMatch(Object.values(entry.readAloud).join(' '),/\b(?:pip|reflejo)\b/i);
  for(const text of [chapter.todos.text,entry.readAloud.todos]) assert.doesNotMatch(text,/nariz/i);
  assert.equal(chapter.puente.options[chapter.puente.correct],'De las rocas');
  assert.equal(chapter.rocas.options[chapter.rocas.correct],'El trueno');
  assert.deepEqual(entry.chapters.slice(5,10).map(({id,image})=>[id,image]),[
    ['rocas','06'],['miedo','08'],['luz','09'],['secreto','07'],['todos','10']
  ]);
  assert.match(chapter.luz.text,/cruza el río/);
  assert.match(entry.readAloud.secreto,/aterrizó junto a Lía/);
  assert.equal(Object.keys(gameRoute(rainbowStory.screen).game.readAloud).length,rainbowStory.chapters.length);
});

test('Alba’s garden shares nine story beats, readable paragraphs and an independent checkpoint',()=>{
  const entry=gameRoute('alba-jardin').game;
  assert.equal(entry.chapters.length,9);
  assert.equal(illustratedActive(entry,{albaGardenStory:{version:1,index:3,phase:'reading'}}),false);
  for(const chapter of entry.chapters){
    const adult=entry.readAloud[chapter.id], cue=entry.sharedLines[chapter.id];
    assert.equal(chapter.text.split('\n\n').length,2,chapter.id);
    assert.ok(countWords(chapter.text)<=26,chapter.id);
    assert.ok(countWords(adult)>countWords(chapter.text),chapter.id);
    assert.ok(chapter.text.includes(cue)&&adult.includes(cue),chapter.id);
    assert.equal(chapter.options.length,3,chapter.id);
  }
  assert.match(entry.chapters[7].text,/No le faltaba agua.*Solo había que esperar/s);
  assert.match(entry.chapters[8].text,/Te guardo sitio/);
  assert.equal(globalReadingModes[entry.id],entry.title);
});

test('all illustrated books can defer on page one and present every question in order',()=>{
  for(const entry of illustratedStories){
    const original=illustratedState(entry);
    let state=illustratedAdvance(entry,original,'defer');
    assert.equal(state.version,2);
    assert.deepEqual(illustratedReadPages(state),[0]);
    assert.equal(illustratedAdvance(entry,state,'defer'),state);
    while(state.phase==='reading'){
      if(state.index<entry.chapters.length-1)assert.equal(illustratedJump(entry,state,entry.chapters.length-1),state);
      state=illustratedAdvance(entry,state,'read-next');
    }
    assert.equal(state.phase,'review');
    assert.equal(illustratedReadPages(state).length,entry.chapters.length);
    assert.equal(illustratedJump(entry,state,0),state);
    for(const [i,page] of entry.chapters.entries()){
      assert.equal(state.questionIndex,i);
      assert.equal(illustratedAdvance(entry,state,'answer',(page.correct+1)%page.options.length),state);
      state=illustratedAdvance(entry,state,'answer',page.correct);
      assert.equal(state.phase,'review-correct');
      state=illustratedState(entry,JSON.parse(JSON.stringify(state)));
      assert.equal(state.questionIndex,i);
      state=illustratedAdvance(entry,state,'next');
    }
    assert.equal(state.phase,'done');
    assert.equal(illustratedAdvance(entry,state,'next'),state);
  }
});
