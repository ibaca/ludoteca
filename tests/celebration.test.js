import test from 'node:test';
import assert from 'node:assert/strict';
import {celebrationTheme,playCelebration} from '../src/celebration.js';

test('worlds have distinct emoji palettes and unknown ones safely fall back to forest',()=>{
  const keys=['forest','sparkles','dinos','pirates'];
  const palettes=keys.map(celebrationTheme);
  assert.equal(new Set(palettes.map(p=>p.colors[0])).size,4);
  assert.ok(palettes[1].emoji.includes('🦄'));
  assert.ok(palettes[1].colors.includes('#eb74c4'));
  for(const key of [undefined,'unknown','constructor'])assert.equal(celebrationTheme(key),palettes[0]);
});

function fixture(reduced=false) {
  let timer=0;
  const timers=new Map();
  function element(){
    return {children:[],classList:{add(){}},style:{setProperty(){}},
      setAttribute(k,v){this[k]=v;},
      append(child){this.children.push(child);child.parent=this;},
      remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}};
  }
  const doc={body:{dataset:{world:'sparkles'}},createElement:element,defaultView:{
    matchMedia:()=>({matches:reduced}),
    setTimeout(fn){timers.set(++timer,fn);return timer;},
    clearTimeout(id){timers.delete(id);}
  }};
  const anchor=element();
  anchor.ownerDocument=doc;
  anchor.querySelector=()=>anchor.children.find(c=>c.className==='celebration');
  function advance(){
    for(const [id,finish] of timers){timers.delete(id);finish();}
  }
  return {anchor,advance};
}

test('reduced motion creates no particles; an active burst replaces the last and cleans itself up',()=>{
  const reduced=fixture(true);
  assert.equal(playCelebration(reduced.anchor),null);
  assert.equal(reduced.anchor.children.length,0);
  const {anchor,advance}=fixture();
  const cancel=playCelebration(anchor);
  assert.equal(anchor.children[0]['aria-hidden'],'true');
  assert.ok(anchor.children[0].children.some(c=>c.textContent==='🌈'));
  assert.ok(anchor.children[0].children.some(c=>c.className.includes('celebration-dot')));
  playCelebration(anchor,{world:'pirates'});
  assert.equal(anchor.children.length,1);
  assert.ok(anchor.children[0].children.some(c=>c.textContent==='⚓'));
  cancel(); // Removing the old burst never removes the current one.
  assert.equal(anchor.children.length,1);
  advance();
  assert.equal(anchor.children.length,0);
});

test('the dialog uses wider coverage with a second ring and more particles',()=>{
  const {anchor}=fixture();
  playCelebration(anchor,{wide:true});
  const burst=anchor.children[0];
  assert.equal(burst.className,'celebration celebration-wide');
  assert.equal(burst.children.length,18);
  assert.ok(burst.children.some(c=>c.className.includes('celebration-echo')));
});
