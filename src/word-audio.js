import {buttonClass} from './ui.js';
import {renderReading} from './reading-format.js';
export function pieces(text) {
  return String(text??'').split(/([\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*)/u);
}

const language=voice=>voice?.lang?.toLowerCase().replaceAll('_','-')??'';
const spanishVoices=(voices,localOnly)=>[...new Set(voices)].filter(voice=>
  /^es(?:-|$)/.test(language(voice))&&(!localOnly||voice.localService===true)).sort((a,b)=>rank(a)-rank(b));
const rank=voice=>(voice.localService===true?0:2)+(language(voice)==='es-es'?0:1);
const retryable=new Set(['voice-unavailable','language-unavailable','synthesis-unavailable','synthesis-failed','network']);
const canceled=new Set(['canceled','interrupted']);
export const spanishVoice=(voices,localOnly=false)=>spanishVoices(voices,localOnly)[0];

export function createSpeaker(synth,Utterance) {
  const supported=Boolean(synth?.speak&&typeof Utterance==='function');
  let active;
  function stop() {
    if(!active)return;
    const previous=active;
    active=null;
    previous.finish();
    synth.cancel();
  }
  function speak(word,{start=()=>{},finish=()=>{},error=()=>{},localOnly=false}={}) {
    if(!supported)return;
    stop();
    const record={finish,started:false};
    active=record;
    const attempted=new Set();
    function done(failure) {
      if(active!==record)return;
      active=null;
      finish();
      if(failure)error(failure);
    }
    function tryVoice(previousError) {
      if(active!==record)return;
      let voices;
      try{voices=spanishVoices(synth.getVoices?.()??[],localOnly);}
      catch{voices=[];}
      const voiceId=voice=>voice?(voice.voiceURI||voice.name+'|'+language(voice)):'';
      // Some engines list a voice but reject it. For public text let the
      // browser choose a Spanish voice before trying other listed voices.
      const options=localOnly?voices:
        voices.length?[voices[0],undefined,...voices.slice(1)]:[undefined];
      const next=options.findIndex(voice=>!attempted.has(voiceId(voice)));
      if(next<0||attempted.size>=4){done(previousError??'voice-unavailable');return;}
      const voice=options[next];
      attempted.add(voiceId(voice));
      record.phrase=null;
      try {
        const phrase=new Utterance(word);
        record.phrase=phrase;
        phrase.lang=language(voice)||'es-ES';
        phrase.rate=.86;
        if(voice)phrase.voice=voice;
        const current=()=>active===record&&record.phrase===phrase;
        phrase.onstart=()=>{
          if(current()&&!record.started){record.started=true;start();}
        };
        phrase.onend=()=>{if(current())done();};
        phrase.onerror=event=>{
          if(!current())return;
          if(canceled.has(event.error))done();
          else if(!record.started&&retryable.has(event.error))tryVoice(event.error);
          else done(event.error||'synthesis-failed');
        };
        // Keep the first attempt in the original click/keyboard handler.
        synth.speak(phrase);
      } catch {
        if(record.started)done('synthesis-failed');
        else tryVoice('synthesis-failed');
      }
    }
    tryVoice();
  }
  return {supported,speak,stop};
}

const reader=createSpeaker(globalThis.speechSynthesis,globalThis.SpeechSynthesisUtterance);
export const stopReading=reader.stop;
export const storyVoice=reader;

export function enableWordAudio(article,text,onHeard,format,privateWords=new Set(),{showGuide=true}={}) {
  if(!reader.supported){renderReading(article,text,format);return;}
  const status=document.createElement('p');
  status.className='word-status';
  status.setAttribute('role','status');
  article.after(status);
  if(showGuide){
    const note=document.createElement('p');
    note.className='word-note';
    note.textContent='🔊 Toca una palabra para oírla.';
    article.before(note);
    if(article.id){
      note.id=article.id+'-audio-guide';
      article.setAttribute('aria-describedby',note.id);
    }
  }
  const buttons=[];
  renderReading(article,text,format,part=>{
    const button=document.createElement('button');
    button.type='button';
    button.className=buttonClass('word')+' word-button';
    button.textContent=part;
    button.setAttribute('aria-label','Escuchar '+part);
    const position=buttons.length;
    button.tabIndex=position===0?0:-1;
    button.addEventListener('focus',()=>{
      for(const b of buttons)b.tabIndex=b===button?0:-1;
    });
    button.addEventListener('keydown',event=>{
      const target=event.key==='ArrowRight'?position+1:event.key==='ArrowLeft'?position-1:
        event.key==='Home'?0:event.key==='End'?buttons.length-1:null;
      if(target===null)return;
      event.preventDefault();
      buttons[Math.max(0,Math.min(buttons.length-1,target))].focus();
    });
    button.addEventListener('click',()=>{
      status.textContent='';
      reader.stop();
      button.dataset.speaking='true';
      const localOnly=privateWords.has(part.normalize('NFC').toLocaleLowerCase('es'));
      reader.speak(part,{
        localOnly,start:onHeard,
        finish:()=>{delete button.dataset.speaking;},
        error:()=>{ status.textContent=localOnly?'Para oír este nombre hace falta una voz local en español.':'La voz no ha respondido. Vuelve a tocar la palabra. Si sigue sin sonar, prueba una voz en español en los ajustes del dispositivo.'; }
      });
    });
    buttons.push(button);
    return button;
  });
}
