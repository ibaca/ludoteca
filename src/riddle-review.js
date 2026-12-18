import {riddlePiece,slotLabels} from './riddle-content.js';
import {escapeHtml as esc} from './ui.js';

function pieceMarkup(id){
  const [emoji,label]=riddlePiece(id);
  return '<span aria-hidden="true">'+esc(emoji)+'</span> '+esc(label);
}
function answerMarkup(puzzle){
  if(puzzle.kind==='order'){
    return '<ol aria-label="Orden correcto">'+puzzle.answer.map(id=>'<li>'+pieceMarkup(id)+'</li>').join('')+'</ol>';
  }
  return '<p>Referencia: '+pieceMarkup(puzzle.board)+'</p><ul aria-label="Sitios correctos">'+
    puzzle.slots.filter(([,id])=>id!=null).map(([slot,id])=>'<li><strong>'+esc(slotLabels[slot])+':</strong> '+pieceMarkup(id)+'</li>').join('')+'</ul>';
}

export function riddleReviewMarkup(levels){
  return '<div class="riddle-review">'+levels.map(level=>
    '<section><h3>'+esc('Nivel '+level.id+' · '+level.title)+'</h3><ol>'+level.puzzles.map(puzzle=>
      '<li><p>'+esc(puzzle.text)+'</p>'+answerMarkup(puzzle)+'</li>').join('')+'</ol></section>').join('')+'</div>';
}
