import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureCatalog} from '../src/learning-catalog.js';
import {storyBackground,storyBackgrounds} from '../src/story-backgrounds.js';
import {storyBackgroundMarkup} from '../src/story-background-view.js';

test('every adventure has a complete canon; elf levels share it rather than copy it',()=>{
  const keys=new Set();
  for(const entry of adventureCatalog){
    const fiche=storyBackground(entry);
    assert.ok(fiche,entry.id);
    keys.add(entry.family??entry.id);
    for(const field of ['purpose','world','before','after','art','talk'])
      assert.ok(fiche[field]?.trim(),entry.id+' '+field);
    assert.ok(fiche.cast.length>=2&&fiche.cast.every(([name,motive])=>name&&motive));
    assert.equal(fiche.depth.split('\n\n').length,2);
    assert.ok(fiche.beats.length>=3&&fiche.beats.every(beat=>beat.trim()));
  }
  assert.deepEqual([...keys].sort(),Object.keys(storyBackgrounds).sort());
  const elves=adventureCatalog.filter(entry=>entry.family==='elfos').map(storyBackground);
  assert.equal(elves.length,2);
  assert.equal(elves[0],elves[1]);
});

test('the shared family view labels spoilers and escapes the whole canon',()=>{
  const content='<p>Texto & prueba</p>';
  const markup=storyBackgroundMarkup({purpose:content,world:content,before:content,after:content,art:content,talk:content,
    cast:[[content,content]],beats:[content]});
  assert.match(markup,/Contiene el final/);
  assert.equal(markup.split('&lt;p&gt;Texto &amp; prueba&lt;/p&gt;').length-1,9);
  assert.ok(!markup.includes(content));
});

test('all three Mara books share one model sheet, outside the collapsed world',()=>{
  let model;
  const mara=adventureCatalog.filter(entry=>entry.series==='mara');
  assert.equal(mara.length,3);
  for(const entry of mara){
    const markup=storyBackgroundMarkup(storyBackground(entry),entry.series);
    const match=markup.match(/<figure class="ui-story-reference">.*?<\/figure>/);
    assert.ok(match,entry.id);
    assert.ok(markup.indexOf(match[0])<markup.indexOf('<details>'),entry.id);
    assert.match(match[0],/art\/referencias\/mara-lia-nico-coleta\.webp/);
    if(model)assert.equal(match[0],model);
    model=match[0];
  }
  for(const entry of adventureCatalog.filter(entry=>entry.series!=='mara'))
    assert.doesNotMatch(storyBackgroundMarkup(storyBackground(entry),entry.series),/ui-story-reference/);
});
