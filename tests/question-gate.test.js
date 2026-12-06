import test from 'node:test';
import assert from 'node:assert/strict';
import {questionGateMarkup,bindQuestionGate} from '../src/question-gate.js';
import {answerDialog} from '../src/answer-ui.js';

test('question starts out hidden and can reopen or reset without an answer',()=>{
  const html=questionGateMarkup('<h3 class="reader-question">¿Qué ves?</h3>');
  assert.match(html,/aria-controls="question-panel" aria-expanded="false">Ver pregunta/);
  assert.match(html,/id="question-panel" hidden>/);
  let focus=null;
  const toggles=[];
  const button={setAttribute(name,value){this[name]=value;},focus(){focus='gate';},scrollIntoView(){}};
  const panel={querySelector:()=>({focus(){focus='heading';},scrollIntoView(){}})};
  const root={querySelector:id=>id==='#question-reveal'?button:panel};
  const gate=bindQuestionGate(root,{onChange:open=>toggles.push(open)});
  assert.equal(gate.isOpen(),false);
  button.onclick();
  assert.equal(gate.isOpen(),true);
  assert.equal(button['aria-expanded'],'true');
  assert.equal(focus,'heading');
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
