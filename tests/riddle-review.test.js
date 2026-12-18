import test from 'node:test';
import assert from 'node:assert/strict';
import {riddleReviewMarkup} from '../src/riddle-review.js';

test('parent review exposes the right order and solved destinations as readable text',()=>{
  const text=riddleReviewMarkup([{id:'1',title:'Primeras pistas',puzzles:[
    {kind:'order',text:'¿Luna < sol?',answer:['luna','sol']},
    {kind:'place',text:'Pon la estrella dentro.',board:'caja',slots:[['above',null],['inside','estrella']]}
  ]}]);
  assert.match(text,/Nivel 1/);
  assert.match(text,/Luna &lt; sol/);
  assert.match(text,/Orden correcto.*Luna.*Sol/);
  assert.match(text,/Referencia:.*Caja/i);
  assert.match(text,/Dentro:<\/strong>.*Estrella/i);
  assert.doesNotMatch(text,/Encima:/);
});
