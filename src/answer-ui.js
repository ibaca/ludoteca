import {buttonClass} from './ui.js';
import {playCelebration} from './celebration.js';
import {effects} from './sounds.js';

const icons={correct:'✓',retry:'↻',skip:'↪',pending:''};
const labels={correct:'correcto',retry:'para reintentar',skip:'saltado',pending:'pendiente'};

export function stepsMarkup(states,current,noun='Reto') {
  return '<ol class="step-track" role="list" aria-label="Progreso">'+states.map((value,i)=>{
    const state=Object.hasOwn(icons,value)?value:'pending';
    return '<li class="step-cell step-'+state+'"'+(i===current?' aria-current="step"':'')+'><span class="sr-only">'+noun+' '+(i+1)+': '+labels[state]+'</span><span aria-hidden="true">'+(icons[state]||(i===current?i+1:''))+'</span></li>';
  }).join('')+'</ol>';
}

// A native modal makes the background inert, including touch and keyboard input.
export function answerDialog(root,{correct=false,message,next='Siguiente',onNext,onRetry,onHint,alternativeLabel,silent=false,initialVote=null,onVoteChange}) {
  if(root.querySelector('.answer-dialog'))return;
  const dialog=document.createElement('dialog');
  dialog.className='answer-dialog '+(correct?'answer-good':'answer-try');
  dialog.setAttribute('aria-labelledby','answer-title');
  dialog.setAttribute('aria-describedby','answer-detail');
  dialog.innerHTML='<span class="answer-emblem" aria-hidden="true">'+(correct?'🌟':'💭')+'</span>'+
    '<h2 id="answer-title">'+(correct?'¡Bien hecho!':'Casi. ¡Puedes probar otra vez!')+'</h2>'+
    '<p id="answer-detail"></p>'+
    (correct
      ? '<button class="'+buttonClass('primary','large','block','reading')+' dialog-action" data-act="next" autofocus><span aria-hidden="true">➡️</span><span data-next-label></span></button>'+
        (onRetry?'<button type="button" class="'+buttonClass('quiet','compact')+' answer-redo" data-act="retry"><span aria-hidden="true">↻</span> Reintentar</button>':'')+
        '<p class="answer-vote-label" id="answer-vote-label">¿Te gustó la historia?</p><div class="ui-actions--pair answer-votes" role="group" aria-labelledby="answer-vote-label">'+
        '<button class="'+buttonClass('secondary','block')+' dialog-action" data-vote="1" aria-pressed="false"><span aria-hidden="true">👍</span> Me gustó</button>'+
        '<button class="'+buttonClass('secondary','block')+' dialog-action" data-vote="-1" aria-pressed="false"><span aria-hidden="true">👎</span> No me gustó</button></div>'
      : '<div class="answer-choices">'+
        '<button class="'+buttonClass('primary','large','block','reading')+' dialog-action" data-act="retry" autofocus><span aria-hidden="true">🔁</span> Reintentar</button>'+
        '<button class="'+buttonClass('secondary','large','block','reading')+' dialog-action" data-act="hint"><span aria-hidden="true">💡</span> Ver pista</button>'+
        (onNext?'<button class="'+buttonClass('secondary','large','block','reading')+' dialog-action" data-act="next" aria-label="Siguiente sin acertar"><span aria-hidden="true">➡️</span> <span data-alternative>Siguiente</span></button>':'')+'</div>');
  dialog.querySelector('#answer-detail').textContent=message;
  if(correct)dialog.querySelector('[data-next-label]').textContent=next;
  if(!correct&&alternativeLabel&&onNext){
    const alternative=dialog.querySelector('[data-act=next]');
    alternative.setAttribute('aria-label',alternativeLabel);
    alternative.querySelector('[data-alternative]').textContent=alternativeLabel;
  }
  let vote=initialVote;
  function close(action) {
    dialog.close();
    dialog.remove();
    action?.();
  }
  const nextButton=dialog.querySelector('[data-act=next]');
  if(nextButton)nextButton.onclick=()=>close(()=>onNext?.(vote));
  const retry=dialog.querySelector('[data-act=retry]');
  if(retry)retry.onclick=()=>close(onRetry);
  const hint=dialog.querySelector('[data-act=hint]');
  if(hint)hint.onclick=()=>close(onHint);
  const votes=[...dialog.querySelectorAll('[data-vote]')];
  for(const b of votes)b.setAttribute('aria-pressed',String(Number(b.dataset.vote)===vote));
  for(const button of votes)button.onclick=()=>{
    const choice=Number(button.dataset.vote);
    vote=vote===choice?null:choice;
    onVoteChange?.(vote);
    for(const b of votes)b.setAttribute('aria-pressed',String(Number(b.dataset.vote)===vote));
  };
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();
    if(onRetry)close(onRetry);
  });
  root.append(dialog);
  dialog.showModal();
  if(!silent){
    effects.play(correct?'correct':'retry');
    if(correct)playCelebration(dialog,{wide:true});
  }
}
