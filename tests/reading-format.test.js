import test from 'node:test';
import assert from 'node:assert/strict';
import {readingOptions, readingTokens, sentences} from '../src/reading-format.js';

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
