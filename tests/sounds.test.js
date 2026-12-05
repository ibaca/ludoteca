import test from 'node:test';
import assert from 'node:assert/strict';
import {buttonHasTap,createEffects,traceCue} from '../src/sounds.js';

function setup() {
  const tones=[], values=new Map();
  let created=0, context;
  const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
  class Audio {
    constructor(){context=this;created++;this.currentTime=1;this.state='suspended';}
    async resume(){this.state='running';}
    createGain(){
      const gain={connect(){},disconnect(){gain.silent=true;},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}};
      return gain;
    }
    createOscillator(){
      const tone={frequency:{},connect(gain){tone.gain=gain;},disconnect(){},
        start(time){tone.begin=time;tones.push(tone);},stop(time){tone.end=time;}};
      return tone;
    }
  }
  return {effects:createEffects(Audio,storage),Audio,storage,tones,
    count:()=>created,now:time=>{context.currentTime=time;}};
}

test('effects start on demand; answers have short, different tones without overlapping button taps',()=>{
  const {effects,tones,count,now}=setup();
  assert.equal(count(),0);
  effects.play('tap');
  assert.equal(count(),1);
  assert.equal(tones.length,1);
  effects.play('correct');
  const positive=tones.slice(1).map(tone=>tone.frequency.value);
  assert.deepEqual(positive,[523.25,659.25,783.99]);
  assert.equal(tones[0].gain.silent,true);
  effects.play('tap');
  assert.equal(tones.length,4);
  now(1.5);
  effects.play('retry');
  assert.deepEqual(tones.slice(4).map(tone=>tone.frequency.value),[392,349.23]);
  assert.ok(tones.slice(4).every(tone=>tone.end-tone.begin<.2));
});

test('mute stops queued notes and is restored without initializing audio',()=>{
  const {effects,Audio,storage,tones,count}=setup();
  effects.play('correct');
  assert.equal(effects.toggle(),false);
  assert.ok(tones.every(tone=>tone.gain.silent));
  effects.play('retry');
  const reopened=createEffects(Audio,storage);
  assert.equal(reopened.enabled(),false);
  reopened.play('correct');
  assert.equal(count(),1);
  assert.equal(tones.length,3);
  assert.equal(reopened.toggle(),true);
  reopened.play('tap');
  assert.equal(count(),2);
});

test('effects fail open if audio or storage is unavailable',()=>{
  const failing={getItem(){throw Error();},setItem(){throw Error();}};
  const unsupported=createEffects(undefined,failing);
  assert.equal(unsupported.supported,false);
  assert.doesNotThrow(()=>unsupported.play('correct'));
  const blocked=createEffects(function(){throw Error();},failing);
  assert.doesNotThrow(()=>blocked.play('correct'));
  assert.doesNotThrow(()=>blocked.toggle());
});

test('spoken words, answer buttons and scored traces do not also get a tap',()=>{
  const button=(tag='',disabled=false)=>({disabled,matches:rules=>rules.split(',').includes(tag)});
  assert.equal(buttonHasTap(button()),true);
  for(const tag of ['#effects-toggle','.word-button','[data-answer]','[data-pizza-answer]','[data-branch-answer]','[data-result-sound]'])
    assert.equal(buttonHasTap(button(tag)),false);
  assert.equal(buttonHasTap(button('',true)),false);
  assert.deepEqual([0,1,2,3].map(traceCue),['tap','retry','retry','correct']);
});
