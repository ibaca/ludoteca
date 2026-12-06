import {buttonClass} from './ui.js';
import {renderReading} from './reading-format.js';
export function pieces(text) {
  return String(text??'').split(/([\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*)/u);
}

export function spanishVoice(voices,localOnly=false) {
  const language=voice=>voice.lang.toLowerCase().replaceAll('_','-');
  const es=voices.filter(voice=>/^es(?:-|$)/.test(language(voice))&&(!localOnly||voice.localService===true));
  return es.find(voice=>voice.localService&&language(voice)==='es-es')
    ??es.find(voice=>voice.localService)
    ??es.find(voice=>language(voice)==='es-es')
    ??es[0];
}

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
    const record={finish};
    active=record;
    function done(failure) {
      if(active!==record)return;
      active=null;
      finish();
      if(failure)error();
    }
    try {
      const phrase=new Utterance(word);
      record.phrase=phrase;
      const voice=spanishVoice(synth.getVoices?.()??[],localOnly);
      if(localOnly&&!voice){done(true);return;}
      phrase.lang=voice?.lang??'es-ES';
      phrase.rate=.86;
      if(voice)phrase.voice=voice;
      phrase.onstart=()=>{if(active===record)start();};
      phrase.onend=()=>done(false);
      phrase.onerror=event=>done(!['canceled','interrupted'].includes(event.error));
      // Keep speak() in the original click/keyboard handler for mobile browsers.
      synth.speak(phrase);
    } catch {done(true);}
  }
  return {supported,speak,stop};
}

const reader=createSpeaker(globalThis.speechSynthesis,globalThis.SpeechSynthesisUtterance);
export const stopReading=reader.stop;
export const storyVoice=reader;

export function enableWordAudio(article,text,onHeard,format,privateWords=new Set()) {
  if(!reader.supported){renderReading(article,text,format);return;}
  const note=document.createElement('p');
  note.className='word-note';
  note.textContent='🔊 Toca una palabra para oírla.';
  const status=document.createElement('p');
  status.className='word-status';
  status.setAttribute('role','status');
  article.before(note);
  article.after(status);
  if(article.id) {
    note.id=article.id+'-audio-guide';
    article.setAttribute('aria-describedby',note.id);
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
        error:()=>{ status.textContent=localOnly?'Para oír este nombre hace falta una voz local en español.':'No se ha podido reproducir. Revisa si el dispositivo tiene una voz en español.'; }
      });
    });
    buttons.push(button);
    return button;
  });
}
