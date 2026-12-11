import test from 'node:test';
import assert from 'node:assert/strict';
import {questionGateMarkup,bindQuestionGate} from '../src/question-gate.js';
import {answerDialog} from '../src/answer-ui.js';

test('question starts out hidden and can reopen or reset without an answer',()=>{
  const html=questionGateMarkup({question:'¿Qué ves?',answers:['Sol','Luna']});
  assert.match(html,/aria-controls="question-panel" aria-expanded="false">Ver pregunta/);
  assert.match(html,/id="question-panel" hidden>/);
  let focus=null;
  const toggles=[];
  const scrolls=[];
  const button={setAttribute(name,value){this[name]=value;},focus(){focus='gate';},scrollIntoView(){}};
  const answers=[{},{}];
  const panel={querySelectorAll:()=>answers,scrollIntoView:opts=>scrolls.push(opts),querySelector:()=>({focus(){focus='heading';},scrollIntoView(){}})};
  const root={querySelector:id=>id==='#question-reveal'?button:panel};
  const gate=bindQuestionGate(root,{onChange:open=>toggles.push(open)});
  assert.deepEqual(gate.answers,answers);
  assert.equal(gate.isOpen(),false);
  button.onclick();
  assert.equal(gate.isOpen(),true);
  assert.equal(button['aria-expanded'],'true');
  assert.equal(focus,'heading');
  assert.deepEqual(scrolls,[{block:'center',inline:'nearest'}]);
  gate.reset();
  assert.equal(gate.isOpen(),false);
  assert.equal(button.hidden,false);
  assert.equal(focus,'gate');
  assert.deepEqual(toggles,[true]);
  assert.equal(bindQuestionGate(root,{revealed:true}).isOpen(),true);
});

test('retry on positive feedback closes without advancing or recording the selected vote',()=>{
  const original=globalThis.document;
  try {
    const next={},retry={},yes={dataset:{vote:'1'},setAttribute(){}};
    const detail={},label={};
    const calls=[];
    const dialog={
      setAttribute(){},addEventListener(){},showModal(){},close(){calls.push('close');},remove(){},
      querySelector:selector=>({'#answer-detail':detail,'[data-next-label]':label,'[data-act=next]':next,'[data-act=retry]':retry}[selector]??null),
      querySelectorAll:()=>[yes],
    };
    globalThis.document={createElement:()=>dialog};
    answerDialog({querySelector:()=>null,append(){}},{correct:true,silent:true,next:'Terminar',
      onRetry:()=>calls.push('reintentar'),onNext:vote=>calls.push(vote)});
    assert.match(dialog.innerHTML,/answer-redo[^>]*>.*Reintentar/);
    yes.onclick();
    retry.onclick();
    assert.deepEqual(calls,['close','reintentar']);
  } finally {globalThis.document=original;}
});

test('a story success dialog advances once, only while visible, and cancels cleanly on leaving',()=>{
  let id=0,advances=0;
  const timers=new Map(), listeners=new Map();
  const next={},detail={},label={};
  const dialog={
    setAttribute(){},addEventListener(){},showModal(){},close(){},remove(){},
    querySelector:selector=>({'#answer-detail':detail,'[data-next-label]':label,'[data-act=next]':next}[selector]??null),
    querySelectorAll:()=>[],
  };
  const doc={hidden:false,createElement:()=>dialog,
    addEventListener:(type,fn)=>listeners.set(type,fn),
    removeEventListener:type=>listeners.delete(type),
    defaultView:{
      setTimeout(fn,ms){assert.equal(ms,5000); timers.set(++id,fn); return id;},
      clearTimeout(timer){timers.delete(timer);}
    }};
  const root={ownerDocument:doc,querySelector:()=>null,append(){}};
  const opts={correct:true,silent:true,showVotes:false,autoNextMs:5000,onNext:()=>advances++};
  answerDialog(root,opts);
  assert.doesNotMatch(dialog.innerHTML,/answer-vote-label|answer-redo/);
  assert.equal(timers.size,1);
  doc.hidden=true; listeners.get('visibilitychange')();
  assert.equal(timers.size,0);
  doc.hidden=false; listeners.get('visibilitychange')();
  const [timeout]=timers.values();
  assert.equal(timers.size,1);
  next.onclick();
  timeout();
  assert.equal(advances,1);
  assert.equal(timers.size,0);
  assert.equal(listeners.size,0);
  answerDialog(root,opts);
  [...timers.values()][0]();
  assert.equal(advances,2);
  const dispose=answerDialog(root,opts);
  dispose();
  assert.equal(timers.size,0);
  assert.equal(advances,2);
});

test('all reading questions use plain text and the same ordered answer buttons',()=>{
  const html=questionGateMarkup({question:'¿Pan & queso?',answers:['<sol>','Luna'],
    level:2,headingId:'test-heading',hintId:'test-hint',after:'<p role="status"></p>'});
  assert.match(html,/<h2[^>]+id="test-heading">¿Pan &amp; queso\?<\/h2>/);
  assert.match(html,/data-quiz-answer>&lt;sol&gt;<\/button>.*data-quiz-answer>Luna<\/button>/);
  assert.match(html,/id="test-hint">💡 Pista<\/button><p role="status">/);
});
