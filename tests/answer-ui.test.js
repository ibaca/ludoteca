import test from 'node:test';
import assert from 'node:assert/strict';
import {stepsMarkup} from '../src/answer-ui.js';

test('segmented progress distinguishes correct, retry, skipped and pending without relying on colour',()=>{
  const html=stepsMarkup(['correct','retry','skip','pending'],1,'Capítulo');
  assert.match(html,/Capítulo 1: correcto/);
  assert.match(html,/Capítulo 2: para reintentar/);
  assert.match(html,/Capítulo 3: saltado/);
  assert.match(html,/Capítulo 4: pendiente/);
  assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
  assert.match(html,/✓/);
  assert.match(html,/↻/);
  assert.match(html,/↪/);
  assert.match(html,/step-pending[^>]*><span[^>]*>Capítulo 4: pendiente<\/span><span aria-hidden="true"><\/span>/);
  assert.ok(!stepsMarkup(['correct','skip'],-1).includes('aria-current'));
});
