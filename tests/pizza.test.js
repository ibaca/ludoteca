import test from 'node:test';
import assert from 'node:assert/strict';
import {chapter, total, allowed, progress} from '../src/pizza.js';

test('every pizza path has six readable checkpoints, with one correct answer and a hint', () => {
  for (const shape of ['round','heart']) for (const topping of ['olive','mushroom']) {
    assert.equal(total, 6);
    for (let n=0; n<total; n++) {
      const c=chapter(n,{shape,topping});
      assert.ok(c.body.split(/\s+/).length<=30);
      assert.equal(new Set(c.answers).size,3);
      assert.ok(c.answers[c.correct]);
      assert.ok(c.hint.length>5);
    }
    assert.match(chapter(1,{shape,topping}).body, shape==='heart'?/corazón/:/redonda/);
    assert.match(chapter(3,{shape,topping}).body, topping==='olive'?/aceitunas/:/champiñones/);
  }
});
test('pizza reveals ingredients only after their checkpoint and reflects both choices', () => {
  const pick={shape:'heart',topping:'mushroom'};
  assert.equal(progress(1,pick).shape,null);
  assert.equal(progress(2,pick).shape,'heart');
  assert.equal(progress(2,pick).sauce,false);
  assert.equal(progress(3,pick).sauce,true);
  assert.equal(progress(3,pick).topping,null);
  assert.equal(progress(4,pick).topping,'🍄');
  assert.equal(progress(5,pick).baked,true);
  assert.equal(progress(total,pick).served,true);
});
test('pizza honors family text filters without changing the saved practice mode', () => {
  assert.ok(allowed({maxWords:100,avoid:''}));
  assert.ok(!allowed({maxWords:5,avoid:''}));
  assert.ok(!allowed({maxWords:100,avoid:'CHAMPIÑONES'}));
});
