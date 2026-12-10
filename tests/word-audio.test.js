import test from 'node:test';
import assert from 'node:assert/strict';
import {pieces,spanishVoice,createSpeaker} from '../src/word-audio.js';

test('preserves accents, punctuation and whitespace while isolating individual words',()=>{
  const text='¿Dónde va?  ¡Al río!\nEl arcoíris es azul.';
  const chunks=pieces(text);
  assert.equal(chunks.join(''),text);
  assert.deepEqual(chunks.filter((_,i)=>i%2===1),['Dónde','va','Al','río','El','arcoíris','es','azul']);
});
test('prefers the local Spanish voice, picking Spanish from Spain among local voices',()=>{
  const remote={lang:'es-ES',localService:false},latam={lang:'es-MX',localService:true},spain={lang:'es_ES',localService:true};
  assert.equal(spanishVoice([{lang:'en-US',localService:true},remote,latam,spain]),spain);
  assert.equal(spanishVoice([remote,latam]),latam);
  assert.equal(spanishVoice([{lang:'en-US',localService:true}]),undefined);
});
test('speaks just one word, cancels the last tap and does not report failed audio as heard',()=>{
  const call=[];
  const synth={getVoices:()=>[],speak:phrase=>call.push(phrase),cancel:()=>call.push('cancel')};
  const speaker=createSpeaker(synth,class{constructor(text){this.text=text;}});
  let heard=0, failed=0, done=0;
  const hooks={start:()=>heard++,finish:()=>done++,error:()=>failed++};
  speaker.speak('arcoíris',hooks);
  assert.equal(call[0].text,'arcoíris');
  assert.equal(call[0].lang,'es-ES');
  speaker.speak('cueva',hooks);
  assert.equal(call[1],'cancel');
  call[0].onstart();
  assert.equal(heard,0);
  call[2].onstart();call[2].onend();
  assert.equal(heard,1);
  assert.equal(done,2);
  speaker.speak('farol',hooks);
  call[3].onerror({error:'voice-unavailable'});
  assert.equal(heard,1);
  assert.equal(failed,1);
  assert.equal(createSpeaker(undefined,undefined).supported,false);
});

test('falls back to automatic Spanish and then another Spanish voice before reporting an error',()=>{
  const spoken=[];
  const primary={lang:'es_ES',localService:true,voiceURI:'primary'};
  const secondary={lang:'es-MX',localService:true,voiceURI:'secondary'};
  const synth={getVoices:()=>[primary,secondary],speak:p=>spoken.push(p),cancel(){}};
  const speaker=createSpeaker(synth,class{constructor(text){this.text=text;}});
  let heard=0,finished=0,errors=0;
  speaker.speak('pan',{start:()=>heard++,finish:()=>finished++,error:()=>errors++});
  assert.equal(spoken[0].voice,primary);
  assert.equal(spoken[0].lang,'es-es');
  spoken[0].onerror({error:'voice-unavailable'});
  assert.equal(spoken[1].voice,undefined);
  assert.equal(spoken[1].lang,'es-ES');
  spoken[0].onstart();
  spoken[1].onerror({error:'synthesis-failed'});
  assert.equal(spoken[2].voice,secondary);
  spoken[2].onstart();
  spoken[2].onstart();
  spoken[2].onend();
  assert.deepEqual([heard,finished,errors],[1,1,0]);
});

test('private words never fall back to automatic or network voices',()=>{
  const spoken=[];
  const local={lang:'es-ES',localService:true,voiceURI:'local'};
  const remote={lang:'es-ES',localService:false,voiceURI:'remote'};
  const reader=createSpeaker({getVoices:()=>[local,remote],speak:p=>spoken.push(p),cancel(){}},
    class{});
  let failed=0;
  reader.speak('personalizado',{localOnly:true,error:()=>failed++});
  spoken[0].onerror({error:'voice-unavailable'});
  assert.equal(spoken.length,1);
  assert.equal(spoken[0].voice,local);
  assert.equal(failed,1);
});

test('does not retry after playback has started or after a new gesture cancels an attempt',()=>{
  const spoken=[];
  const local={lang:'es-ES',localService:true,voiceURI:'local'};
  const reader=createSpeaker({getVoices:()=>[local],speak:p=>spoken.push(p),cancel(){}},class{});
  let failed=0;
  reader.speak('uno',{error:()=>failed++});
  reader.speak('dos',{error:()=>failed++});
  spoken[0].onerror({error:'synthesis-failed'});
  spoken[1].onstart();
  spoken[1].onerror({error:'synthesis-failed'});
  assert.equal(spoken.length,2);
  assert.equal(failed,1);
});
