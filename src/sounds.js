const key='ludoteca.effects.off';
const cues={
  tap:[[540,0,.045,.024]],
  correct:[[523.25,0,.105,.054],[659.25,.075,.11,.050],[783.99,.15,.19,.048]],
  retry:[[392,0,.105,.040],[349.23,.09,.15,.034]]
};

// Small local tones, created only from a user click; no downloads or autoplay.
export function createEffects(Audio,storage) {
  let enabled=true, context, active=[], busyUntil=0;
  try {enabled=storage?.getItem(key)!=='1';} catch {}
  const supported=typeof Audio==='function';
  function stop() {
    for(const voice of active.splice(0)){
      try {voice.gain.disconnect();voice.osc.stop();} catch {}
    }
    busyUntil=0;
  }
  function toggle() {
    enabled=!enabled;
    if(!enabled)stop();
    try {storage?.setItem(key,enabled?'0':'1');} catch {}
    return enabled;
  }
  function play(name) {
    if(!enabled||!supported||!Object.hasOwn(cues,name))return;
    try {
      context??=new Audio();
      if(context.state!=='running')context.resume().catch(()=>{});
      const time=context.currentTime;
      if(name==='tap'&&time<busyUntil)return;
      stop();
      for(const [hz,delay,duration,volume] of cues[name]){
        const osc=context.createOscillator(),gain=context.createGain();
        const t=time+delay;
        osc.type='sine';osc.frequency.value=hz;
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(volume,t+.009);
        gain.gain.exponentialRampToValueAtTime(.0001,t+duration-.002);
        gain.gain.setValueAtTime(0,t+duration);
        osc.connect(gain);gain.connect(context.destination);
        const voice={osc,gain};
        active.push(voice);
        osc.onended=()=>{
          osc.disconnect();gain.disconnect();
          active=active.filter(other=>other!==voice);
        };
        osc.start(t);osc.stop(t+duration);
        busyUntil=t+duration;
      }
    } catch {stop();} // Sound must never prevent navigation or feedback.
  }
  return {supported,enabled:()=>enabled,toggle,play,stop};
}

function browserStorage() {
  try {return globalThis.localStorage;} catch {}
}

export const effects=createEffects(globalThis.AudioContext??globalThis.webkitAudioContext,browserStorage());

export function buttonHasTap(button) {
  return Boolean(button&&!button.disabled&&!button.matches(
    '#effects-toggle,.word-button,[data-no-tap],[data-answer],[data-pizza-answer],[data-branch-answer],[data-result-sound]'
  ));
}

export function traceCue(stars) {
  return stars===3?'correct':stars===1||stars===2?'retry':'tap';
}
