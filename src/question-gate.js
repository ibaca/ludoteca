import {buttonClass} from './ui.js';
export function questionGateMarkup(body) {
  return '<button type="button" class="'+buttonClass('primary','large','block','reading')+' question-reveal" id="question-reveal" aria-controls="question-panel" aria-expanded="false">Ver pregunta</button>'+
    '<div class="question-panel" id="question-panel" hidden>'+body+'</div>';
}

export function bindQuestionGate(root,{revealed=false,onChange=()=>{}}={}) {
  const button=root.querySelector('#question-reveal');
  const panel=root.querySelector('#question-panel');
  const heading=panel.querySelector('.reader-question');
  function showQuestion() {
    heading.focus({preventScroll:true});
    const win=root.ownerDocument?.defaultView;
    if(win&&panel.getBoundingClientRect().height>win.innerHeight-120){
      heading.scrollIntoView({block:'start',inline:'nearest'});
    }else{
      panel.scrollIntoView({block:'center',inline:'nearest'});
    }
  }
  function set(open,focus=false,notify=true) {
    panel.hidden=!open;
    button.hidden=open;
    button.setAttribute('aria-expanded',String(open));
    if(notify)onChange(open);
    if(focus&&open)showQuestion();
    else if(focus){
      button.focus({preventScroll:true});
      button.scrollIntoView({block:'nearest'});
    }
  }
  set(revealed,false,false);
  button.onclick=()=>set(true,true);
  return {showQuestion,isOpen:()=>!panel.hidden,reset:()=>set(false,true,false)};
}
