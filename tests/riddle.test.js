import test from 'node:test';
import assert from 'node:assert/strict';
import {riddlePiece,riddleLevels,riddlesGame,preferredRiddleLevel,slotLabels} from '../src/riddle-content.js';
import {riddleStep} from '../src/riddle-game.js';
import {countWords} from '../src/metrics.js';
import {screenFromHash} from '../src/navigation.js';

const riddlePuzzles=riddleLevels.flatMap(level=>level.puzzles);
test('Acertijos has 3 standalone levels, progressive text and distinct valid problems',()=>{
  assert.equal(screenFromHash('#acertijos'),riddlesGame.screen);
  assert.equal(screenFromHash('#acertijos/niveles'),'acertijos/niveles');
  assert.equal(screenFromHash('#acertijos/jugar/3'),'acertijos/jugar/3');
  assert.equal(screenFromHash('#acertijos/jugar/4'),null);
  assert.equal(new Set(riddlePuzzles.map(p=>p.id)).size,riddlePuzzles.length);
  const average=level=>level.puzzles.reduce((sum,p)=>sum+countWords(p.text),0)/level.puzzles.length;
  assert.ok(average(riddleLevels[0])<average(riddleLevels[1]));
  assert.ok(average(riddleLevels[1])<average(riddleLevels[2]));
  for(const {puzzles} of riddleLevels){
    assert.equal(puzzles.length,4);
    assert.deepEqual(new Set(puzzles.map(p=>p.kind)),new Set(['order','place']));
    for(const puzzle of puzzles){
      assert.equal(new Set(puzzle.choices).size,puzzle.choices.length);
      puzzle.choices.forEach(id=>assert.ok(riddlePiece(id),id));
      const sequence=puzzle.kind==='order'?puzzle.answer.map(x=>[null,x]):puzzle.slots.filter(([,id])=>id);
      if(puzzle.kind==='place'){
        assert.ok(riddlePiece(puzzle.board));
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

test('older independent preferences migrate to the nearest single logic/reading level',()=>{
  assert.equal(preferredRiddleLevel(undefined),'1');
  assert.equal(preferredRiddleLevel({length:'long',clues:1}),'1');
  assert.equal(preferredRiddleLevel({length:'short',clues:2}),'2');
  assert.equal(preferredRiddleLevel({length:'long',clues:2}),'3');
  assert.equal(preferredRiddleLevel({level:'2',length:'long',clues:2}),'2');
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
