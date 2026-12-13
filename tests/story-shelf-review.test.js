import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureCards} from '../src/learning-catalog.js';
import {storyShelfMarkup,homeStoryShelf} from '../src/story-shelf.js';

test('only the two revised stories have a seal on their Cuentos cover',()=>{
  const cards=adventureCards().map(({id,entries})=>({
    id,entry:entries[0],variants:entries,action:'Leer',available:true
  }));
  const markup=storyShelfMarkup(cards);
  const links=[...markup.matchAll(/<a class="story-cover"[^>]*\sid="([^"]+)"([^>]*)>(.*?)<\/a>/g)];
  assert.equal(links.length,cards.length);
  const revised=links.filter(([,id,attrs,content])=>content.includes('Revisado en familia'));
  assert.deepEqual(revised.map(([,id])=>id).sort(),['alba-cielo','bruja-arcoiris']);
  for(const [,id,attrs,content] of revised){
    assert.ok(attrs.includes('aria-label="Leer: '));
    assert.ok(attrs.includes('aria-describedby="'+id+'-family-review"'));
    assert.ok(content.includes('id="'+id+'-family-review"'));
  }
  assert.doesNotMatch(homeStoryShelf({covers:cards.slice(0,3),count:cards.length}),/Revisado en familia/);
});
