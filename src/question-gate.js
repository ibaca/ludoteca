import {buttonClass} from './ui.js';
const escape=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function questionGateMarkup({question,answers,headingId,level=3,hintId,after=''}) {
  const title=level===2?'h2':'h3';
  const heading='<'+title+' class="ui-focus-target reader-question" tabindex="-1"'+
    (headingId?' id="'+escape(headingId)+'"':'')+'>'+escape(question)+'</'+title+'>';
  const options='<div class="answers">'+answers.map(answer=>
    '<button type="button" class="'+buttonClass('tonal','large','reading','start','raised')+'" data-quiz-answer>'+escape(answer)+'</button>'
  ).join('')+'</div>';
  const hint=hintId?'<button type="button" class="'+buttonClass('quiet','compact')+'" id="'+escape(hintId)+'">💡 Pista</button>':'';
  return '<button type="button" class="'+buttonClass('primary','large','block','reading')+' question-reveal" id="question-reveal" aria-controls="question-panel" aria-expanded="false">Ver pregunta</button>'+
    '<div class="question-panel" id="question-panel" hidden>'+heading+options+hint+after+'</div>';
}

export function bindQuestionGate(root,{revealed=false,onChange=()=>{}}={}) {
  const button=root.querySelector('#question-reveal');
  const panel=root.querySelector('#question-panel');
  const heading=panel.querySelector('.reader-question');
  const answers=[...panel.querySelectorAll('[data-quiz-answer]')];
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
  return {answers,showQuestion,isOpen:()=>!panel.hidden,reset:()=>set(false,true,false)};
}
