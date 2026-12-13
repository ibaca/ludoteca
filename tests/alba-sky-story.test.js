import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {skyStory as story} from '../src/alba-sky-story.js';
import {familyBookPages} from '../src/family-book-content.js';
import {storyArt} from '../src/story-pages.js';
import {illustratedActive} from '../src/illustrated-story.js';

test('Alba hides what is on the last island through page fourteen',async()=>{
  assert.equal(story.chapters.length,15);
  assert.equal(new Set(story.chapters.map(({id})=>id)).size,15);
  const family=familyBookPages(story);
  const spoilers=/drag[oó]|\bnidos?\b|huevos/i;
  assert.doesNotMatch(story.description,spoilers);
  for(const [i,page] of story.chapters.slice(0,-1).entries()){
    assert.doesNotMatch([page.title,page.alt,page.text,page.question,...page.options,family[i].text,family[i].sharedLine].join(' '),spoilers,page.id);
  }
  assert.match(story.chapters.at(-1).text,/^«¡Es un nido de dragoncitos!/);
  assert.match(family.at(-1).text,/^«¡Es un nido de dragoncitos!/);
  assert.match(family.at(-1).text,/Ayudarnos nos ha hecho felices/);
  const hashes=new Set();
  for(const page of story.chapters){
    const art=await readFile(storyArt(story,page).src);
    assert.equal(art.toString('ascii',8,12),'WEBP',page.id);
    hashes.add(createHash('sha256').update(art).digest('hex'));
  }
  assert.equal(hashes.size,15);
});

test('the three stops repeat the invitation; the searchers return Alba’s words',()=>{
  const texts=story.chapters.map(c=>c.text);
  assert.equal(texts.filter(text=>text.includes('Ahora no. Alguien necesita ayuda')).length,3);
  assert.match(texts[12],/Alguien necesitaba ayuda/);
  assert.match(texts[13],/¿Seguimos, Alba\?/);
  assert.ok(story.optionalQuestions);
  const legacy={events:[{game:'alba-cielo'}],albaSkyStory:{version:1,index:5,phase:'reading'}};
  assert.equal(illustratedActive(story,legacy),false);
  assert.deepEqual(legacy.events,[{game:'alba-cielo'}]);
});
