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

test('all three Mara books share one art reference, outside the collapsed world',()=>{
  let model;
  const mara=adventureCatalog.filter(entry=>entry.series==='mara');
  assert.equal(mara.length,3);
  for(const entry of mara){
    const markup=storyBackgroundMarkup(storyBackground(entry),entry.series);
    const match=markup.match(/<figure class="ui-story-reference">.*?<\/figure>/);
    assert.ok(match,entry.id);
    assert.ok(markup.indexOf(match[0])<markup.indexOf('<details>'),entry.id);
    assert.match(match[0],/art\/referencias\/mara-carboncillo-original\.webp/);
    if(model)assert.equal(match[0],model);
    model=match[0];
  }
  const alba=adventureCatalog.filter(entry=>entry.series==='alba');
  assert.equal(alba.length,4);
  for(const entry of alba){
    const markup=storyBackgroundMarkup(storyBackground(entry),entry.series);
    assert.match(markup,/art\/referencias\/alba-acuarela-original\.webp/);
    assert.doesNotMatch(markup,/mara-carboncillo-original/);
  }
  for(const entry of adventureCatalog.filter(entry=>!['mara','alba'].includes(entry.series)))
    assert.doesNotMatch(storyBackgroundMarkup(storyBackground(entry),entry.series),/ui-story-reference/);
});

test('series background and episode context are separate, without inventing a world for Classics',()=>{
  const render=id=>{
    const entry=adventureCatalog.find(entry=>entry.id===id);
    return storyBackgroundMarkup(storyBackground(entry),entry.series);
  };
  const shared=markup=>markup.slice(0,markup.indexOf('aria-label="Este cuento"'));
  const mara=render('bruja-arcoiris');
  assert.equal(shared(mara),shared(render('mara-capa')));
  assert.equal(shared(mara),shared(render('mara-eco')));
  assert.match(shared(mara),/Personajes de la serie/);
  assert.doesNotMatch(shared(mara),/Guion y giros|Qué hacen los personajes aquí/);
  assert.match(mara,/aria-label="Este cuento".*Qué hacen los personajes aquí.*Guion y giros/);
  assert.match(shared(render('caperucita')),/Estilo compartido/);
  assert.doesNotMatch(shared(render('caperucita')),/Personajes de la serie/);
  assert.doesNotMatch(render('pizza'),/aria-label="La serie"/);
});
