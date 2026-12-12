import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureCatalog} from '../src/learning-catalog.js';
import {familyBookAvailable,familyBookPages} from '../src/family-book-content.js';
import {familyBookPath,familyBookEntry,screenFromHash,gameScreen} from '../src/navigation.js';

test('every adventure and variant has a full separate adult edition',()=>{
  for(const entry of adventureCatalog){
    assert.ok(familyBookAvailable(entry),entry.id);
    assert.equal(familyBookEntry(familyBookPath(entry)),entry);
    assert.equal(screenFromHash('#'+familyBookPath(entry)),familyBookPath(entry));
    assert.equal(gameScreen(familyBookPath(entry)),false);
    for(const route of entry.routes??[undefined]){
      const pages=familyBookPages(entry,route);
      assert.equal(pages.length,entry.total,entry.id);
      if(entry.kind==='branch')assert.deepEqual(pages.map(page=>page.id),route.chapters);
      assert.equal(new Set(pages.map(page=>page.id)).size,pages.length);
      for(const page of pages){
        assert.ok(page.text?.split(/\s+/).length>=30,entry.id+'/'+page.id);
        assert.doesNotMatch(page.text,/\{\{/);
        assert.ok(page.scene||page.art);
      }
    }
  }
  assert.equal(familyBookEntry('leer-en-familia/reto-lectura'),null);
  assert.equal(familyBookEntry('leer-en-familia/bruja-arcoiris/abc'),null);
});

test('family variants use the original choices and character resolver',()=>{
  const entry=adventureCatalog.find(book=>book.id==='pizza');
  const pages=familyBookPages(entry,entry.routes.find(route=>route.id==='heart/mushroom'),{mode:'custom',names:['Luna','Nico','Ana']});
  assert.match(pages[1].text,/con forma de corazón/);
  assert.match(pages[3].text,/champiñones/);
  assert.match(pages[0].text,/Luna/);
  assert.doesNotMatch(pages[3].text,/aceitunas/);
});

test('the forest family chapter has continuous prose independent from the game turns',()=>{
  const entry=adventureCatalog.find(book=>book.id==='bosque-cancion');
  const pages=familyBookPages(entry);
  assert.match(pages[0].text,/Ni un grillo. Ni una hoja\./);
  assert.notEqual(pages[0].text,entry.chapters[0].turns.map(([,text])=>text).join('\n\n'));
  assert.equal(pages[0].art,'forest-'+entry.chapters[0].scene);
});

test('each family book with turns cues exactly one literal phrase per page',()=>{
  for(const entry of adventureCatalog.filter(book=>book.sharedLines)){
    for(const page of familyBookPages(entry)){
      const key=entry.id+'/'+page.id;
      assert.ok(page.sharedLine,key);
      assert.equal(page.text.split(page.sharedLine).length,2,key);
      assert.ok(page.text.split(/\n\s*\n/u).some(part=>part.includes(page.sharedLine)),key);
    }
  }
});
