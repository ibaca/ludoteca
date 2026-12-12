import test from 'node:test';
import assert from 'node:assert/strict';
import {countWords} from '../src/metrics.js';
import {islandStory as island} from '../src/island-story.js';
import {familyBookPages} from '../src/family-book-content.js';
import {familyBookCaption} from '../src/family-book.js';
import {illustratedAdvance,illustratedState,illustratedReadPages,illustratedSeenPages,illustratedJump} from '../src/illustrated-story.js';
import {rainbowStory} from '../src/illustrated-story-content.js';

test('Teo has eight easy scenes and one contiguous sentence to read together in each',()=>{
  const keys=island.chapters.map(scene=>scene.id);
  assert.equal(new Set(keys).size,8);
  assert.deepEqual(Object.keys(island.sharedLines),keys);
  for(const [i,page] of familyBookPages(island).entries()){
    assert.ok(page.text.includes(page.sharedLine));
    assert.ok(countWords(page.sharedLine)<=6);
    assert.ok(countWords(island.chapters[i].text)<=22);
    assert.ok(island.chapters[i].options[island.chapters[i].correct]);
    assert.match(familyBookCaption(page.text,page.sharedLine),/<mark class="family-book-turn">/);
    assert.doesNotMatch(familyBookCaption(page.text,null),/<mark /);
  }
  assert.match(familyBookCaption('<x> Una frase & algo','Una frase'),/&lt;x&gt; .*Una frase<\/mark> &amp; algo/);
});

test('skipping is opt-in, persisted separately and never credits a deliberate jump',()=>{
  const initial=illustratedState(island);
  assert.equal(illustratedAdvance(rainbowStory,initial,'skip'),initial);
  const skipped=illustratedAdvance(island,initial,'skip');
  assert.deepEqual(illustratedReadPages(skipped),[]);
  assert.deepEqual(illustratedSeenPages(skipped),[0]);
  assert.deepEqual(illustratedState(island,structuredClone(skipped)),skipped);
  const jumped=illustratedJump(island,skipped,7);
  const ended=illustratedAdvance(island,jumped,'skip');
  assert.equal(ended.phase,'done');
  assert.deepEqual(illustratedSeenPages(ended),[0,7]);
  let revisit=illustratedJump(island,skipped,0);
  revisit=illustratedAdvance(island,revisit,'reveal');
  revisit=illustratedAdvance(island,revisit,'answer',island.chapters[0].correct);
  revisit=illustratedAdvance(island,revisit,'next');
  assert.equal(revisit.skipped,undefined);
  assert.deepEqual(illustratedReadPages(revisit),[0]);
});
