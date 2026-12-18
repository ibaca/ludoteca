import test from 'node:test';
import assert from 'node:assert/strict';
import {riddlePiece,riddlePuzzles,riddlesGame,slotLabels} from '../src/riddle-content.js';
import {riddleStep} from '../src/riddle-game.js';
import {countWords} from '../src/metrics.js';
import {screenFromHash} from '../src/navigation.js';

test('Acertijos are standalone with distinct logic levels and more text at either level',()=>{
  assert.equal(screenFromHash('#acertijos'),riddlesGame.screen);
  assert.equal(new Set(riddlePuzzles.map(p=>p.id)).size,riddlePuzzles.length);
  for(const clues of [1,2]){
    const deck=riddlePuzzles.filter(p=>p.clues===clues);
    assert.ok(deck.length>=4);
    assert.deepEqual(new Set(deck.map(p=>p.kind)),new Set(['order','place']));
    for(const puzzle of deck){
      assert.ok(countWords(puzzle.text.long)>countWords(puzzle.text.short),puzzle.id);
      assert.equal(new Set(puzzle.choices).size,puzzle.choices.length);
      puzzle.choices.forEach(id=>assert.ok(riddlePiece(id),id));
      const sequence=puzzle.kind==='order'?puzzle.answer.map(x=>[null,x]):puzzle.slots.filter(([,id])=>id);
      if(puzzle.kind==='place'){
        assert.equal(new Set(puzzle.slots.map(([key])=>key)).size,puzzle.slots.length);
        puzzle.slots.forEach(([key])=>assert.ok(slotLabels[key]));
      }
      assert.equal(new Set(sequence.map(([,id])=>id)).size,sequence.length);
      let placed={};
      sequence.forEach(([slot,id],i)=>{
        const result=riddleStep(puzzle,placed,id,slot);
        assert.equal(result.solved,i===sequence.length-1,puzzle.id);
        placed=result.placed;
      });
    }
  }
});

test('wrong taps do not remove correct placements and independent slots can be solved in either order',()=>{
  const {placed}=riddleStep(riddlePuzzles.find(p=>p.id==='fila'),{},'tortuga');
  const incorrect=riddleStep(riddlePuzzles.find(p=>p.id==='fila'),placed,'conejo');
  assert.equal(incorrect.placed,placed);
  assert.match(incorrect.feedback,/prueba otra vez/);
  const two=riddlePuzzles.find(p=>p.id==='llave');
  const first=riddleStep(two,{},'llave','inside');
  assert.equal(first.solved,false);
  assert.equal(riddleStep(two,first.placed,'flor','above').solved,true);
});
