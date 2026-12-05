const icons={correct:'👍',retry:'👎',skip:'👎',pending:''};
const labels={correct:'correcto',retry:'para reintentar',skip:'saltado',pending:'pendiente'};

export function stepsMarkup(states,current,noun='Reto') {
  return '<ol class="step-track" aria-label="Progreso">'+states.map((value,i)=>{
    const state=Object.hasOwn(icons,value)?value:'pending';
    return '<li class="step-cell step-'+state+'"'+(i===current?' aria-current="step"':'')+'><span class="sr-only">'+noun+' '+(i+1)+': '+labels[state]+'</span><span aria-hidden="true">'+(icons[state]||i+1)+'</span></li>';
  }).join('')+'</ol>';
}

// A native modal makes the background inert, including touch and keyboard input.
export function answerDialog(root,{correct=false,message,next='Siguiente',onNext,onRetry,onHint,onVote}) {
  if(root.querySelector('.answer-dialog'))return;
  const dialog=document.createElement('dialog');
  dialog.className='answer-dialog '+(correct?'answer-good':'answer-try');
  dialog.setAttribute('aria-labelledby','answer-title');
  dialog.setAttribute('aria-describedby','answer-detail');
  dialog.innerHTML='<span class="answer-emblem" aria-hidden="true">'+(correct?'🌟':'💭')+'</span>'+
    '<h2 id="answer-title">'+(correct?'¡Bien hecho!':'Casi. ¡Puedes probar otra vez!')+'</h2>'+
    '<p id="answer-detail"></p>'+
    (correct
      ? '<button class="primary dialog-action" data-act="next" autofocus><span aria-hidden="true">➡️</span><span data-next-label></span></button>'+
        '<p class="answer-vote-label" id="answer-vote-label">¿Te gustó la historia?</p><div class="answer-votes" role="group" aria-labelledby="answer-vote-label">'+
        '<button class="dialog-action" data-vote="1" aria-pressed="false"><span aria-hidden="true">👍</span> Me gustó</button>'+
        '<button class="dialog-action" data-vote="-1" aria-pressed="false"><span aria-hidden="true">👎</span> No me gustó</button></div>'
      : '<div class="answer-choices">'+
        '<button class="primary dialog-action" data-act="retry" autofocus><span aria-hidden="true">🔁</span> Reintentar</button>'+
        '<button class="dialog-action" data-act="hint"><span aria-hidden="true">💡</span> Ver pista</button>'+
        '<button class="dialog-action" data-act="next" aria-label="Siguiente sin acertar"><span aria-hidden="true">➡️</span> Siguiente</button></div>');
  dialog.querySelector('#answer-detail').textContent=message;
  if(correct)dialog.querySelector('[data-next-label]').textContent=next;
  let vote=null;
  function close(action) {
    dialog.close();
    dialog.remove();
    action?.();
  }
  dialog.querySelector('[data-act=next]').onclick=()=>close(()=>{
    if(correct)onVote?.(vote);
    onNext();
  });
  const retry=dialog.querySelector('[data-act=retry]');
  if(retry)retry.onclick=()=>close(onRetry);
  const hint=dialog.querySelector('[data-act=hint]');
  if(hint)hint.onclick=()=>close(onHint);
  const votes=[...dialog.querySelectorAll('[data-vote]')];
  for(const button of votes)button.onclick=()=>{
    const choice=Number(button.dataset.vote);
    vote=vote===choice?null:choice;
    for(const b of votes)b.setAttribute('aria-pressed',String(Number(b.dataset.vote)===vote));
  };
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();
    if(!correct)close(onRetry);
  });
  root.append(dialog);
  dialog.showModal();
}
