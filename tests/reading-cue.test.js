import test from 'node:test';
import assert from 'node:assert/strict';
import {readingHintMarkup,showReadingHint} from '../src/reading-cue.js';

test('cues start hidden, then stay near the text and take focus without jumping to the top',()=>{
  const html=readingHintMarkup('cue');
  assert.match(html,/class="reader-hint"/);
  assert.match(html,/role="status" hidden/);
  const calls=[];
  const node={
    hidden:true,ownerDocument:{createElement:()=>({}),createTextNode:text=>({text})},
    replaceChildren:(...children)=>calls.push(children),
    focus:x=>calls.push(x),scrollIntoView:x=>calls.push(x)
  };
  showReadingHint(node,'Mira la última frase.');
  assert.equal(node.hidden,false);
  assert.equal(calls[0][1].text,'Mira la última frase.');
  assert.deepEqual(calls[1],{preventScroll:true});
  assert.deepEqual(calls[2],{block:'nearest'});
});
