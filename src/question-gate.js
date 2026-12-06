import {buttonClass} from './ui.js';
export function questionGateMarkup(body) {
  return '<button type="button" class="'+buttonClass('primary','large','block','reading')+' question-reveal" id="question-reveal" aria-controls="question-panel" aria-expanded="false">Ver pregunta</button>'+
    '<div class="question-panel" id="question-panel" hidden>'+body+'</div>';
}

export function bindQuestionGate(root,{revealed=false,onChange=()=>{}}={}) {
  const button=root.querySelector('#question-reveal');
  const panel=root.querySelector('#question-panel');
  const heading=panel.querySelector('.reader-question');
  function set(open,focus=false,notify=true) {
    panel.hidden=!open;
    button.hidden=open;
    button.setAttribute('aria-expanded',String(open));
    if(focus){
      const target=open?heading:button;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest'});
    }
    if(notify)onChange(open);
  }
  set(revealed,false,false);
  button.onclick=()=>set(true,true);
  return {isOpen:()=>!panel.hidden,reset:()=>set(false,true,false)};
}
