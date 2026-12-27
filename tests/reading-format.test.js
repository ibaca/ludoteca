import test from 'node:test';
import assert from 'node:assert/strict';
import {applyReadingStyle, readingOptions, readingTokens, readingUnits, sentences} from '../src/reading-format.js';

test('marks starts and terminal punctuation in Spanish without changing the text',()=>{
  const text='Mía lleva un farol. La luz brilla. ¿Qué verá? ¡Dice «hola»!';
  const groups=readingTokens(text,true);
  assert.equal(groups.flat().map(x=>x.text).join(''),text);
  assert.deepEqual(groups.flat().filter(x=>x.start).map(x=>x.text),['Mía','La','Qué','Dice']);
  assert.deepEqual(groups.flat().filter(x=>x.end).map(x=>x.text),['.','.','?','!']);
  assert.equal(readingTokens(text,false).length,1);
  assert.ok(!readingTokens(text,false).flat().some(x=>x.start||x.end));
});
test('a decimal is not a sentence boundary and older profiles keep the neutral defaults',()=>{
  assert.equal(sentences('Hay 3.5 litros. Ya está.').length,2);
  assert.equal(readingOptions({font:'opendyslexic'}).punctuation,'natural');
  assert.equal(readingOptions({font:'not-a-font',size:'larger'}).font,'system');
});

test('closing punctuation stays in the word or number unit without adding spaces',()=>{
  const text='Él vio «luz», dijo «sí». ¿Y 12? ¡Va!';
  for(const marked of [false,true]){
    const groups=readingTokens(text,marked,true).map(readingUnits);
    const units=groups.flat();
    assert.equal(units.map(unit=>unit.text+(unit.suffix??[]).map(x=>x.text).join('')).join(''),text);
    assert.deepEqual(units.filter(unit=>unit.suffix).map(unit=>[unit.text,unit.suffix.map(x=>x.text).join('')]),
      [['luz','»,'],['sí','».'],['12','?'],['Va','!']]);
  }
});

test('letter case is independent of font and punctuation and older profiles stay natural',()=>{
  const target={dataset:{}};
  assert.equal(readingOptions({font:'andika'}).letterCase,'natural');
  assert.equal(readingOptions({letterCase:'lowercase'}).letterCase,'natural');
  const format=applyReadingStyle(target,{font:'andika',letterCase:'uppercase',punctuation:'lines'});
  assert.equal(target.dataset.readCase,'uppercase');
  assert.equal(target.dataset.readFont,'andika');
  assert.equal(format.punctuation,'lines');
  const text='Mía vio una cigüeña. ¿Qué hará?';
  assert.equal(readingTokens(text,true).flat().map(token=>token.text).join(''),text);
  applyReadingStyle(target,{});
  assert.equal(target.dataset.readCase,'natural');
});
