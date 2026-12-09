import {dayKey,readingTextSize,validReadingPace} from './metrics.js';
import {readingModeLabels,roundHistory} from './reading-history.js';
import {speedItem,speedLength,speedState} from './speed-engine.js';
import {speedLevels} from './speed-content.js';

export const globalReadingModes={speed:'Reto de lectura',...readingModeLabels,dictation:'Dictado: revisión'};
const validAt=at=>Number.isFinite(at)&&at>=0&&at<=8640000000000000;
const validWords=n=>Number.isSafeInteger(n)&&n>0;
const readingKey=(level,run)=>JSON.stringify([level,run]);
export {validReadingPace};

export function globalReadingSamples(profile) {
  const samples=[], liveRuns=new Map(), oldRounds=new Map(), firstTimed=new Map(), dynamicTurns=new Set();
  const add=({at,words,letters,ms,assisted,misses},mode,kind)=>{
    if(!validAt(at)||!validWords(words))return;
    samples.push({at,words,letters:validWords(letters)?letters:null,mode,kind,
      ms:!assisted&&!misses&&validReadingPace(ms,words)?ms:null});
  };
  for(const event of profile.events??[]){
    if(event?.type==='speed.reading'){
      if(!validAt(event.at)||!validWords(event.words)||typeof event.run!=='string'||
        !Number.isInteger(event.turn)||event.turn<1||event.turn>speedLength||!speedLevels.some(level=>level.id===event.level))continue;
      const key=readingKey(event.level,event.run);
      if(profile.speedRemoved?.[key])continue;
      if(!liveRuns.has(key))liveRuns.set(key,new Set());
      const seen=liveRuns.get(key);
      if(seen.has(event.turn))continue;
      seen.add(event.turn);add(event,'speed','choice');
    }else if(event?.type==='speed.completed'){
      const key=readingKey(event.level,event.run);
      if(!oldRounds.has(key))oldRounds.set(key,event);
    }else if(event?.type==='reading.timed'&&Object.hasOwn(readingModeLabels,event.mode)){
      if(event.mode==='dynamic'){
        if(!validAt(event.at)||!validWords(event.words)||typeof event.run!=='string'||!Number.isSafeInteger(event.turn)||event.turn<1)continue;
        const key=readingKey(event.run,event.turn);
        if(dynamicTurns.has(key))continue;
        dynamicTurns.add(key);add(event,event.mode,'choice');
      }else{
        if(validAt(event.at)&&validWords(event.words))firstTimed.set(event.mode,Math.min(firstTimed.get(event.mode)??Infinity,event.at));
        add(event,event.mode,'reading');
      }
    }else if(event?.type==='reading.volume'&&['words','dictation'].includes(event.mode)){
      add({...event,ms:null},event.mode,'volume');
    }
  }
  // Older versions only counted a text on successful chapter completion.
  // Never sum both forms after per-reading logging has appeared for a mode.
  for(const event of profile.events??[]){
    const match=event?.type?.match?.(/^(pizza|lantern|elves|elves-short|bosque-cancion)\.chapter$/);
    const mode=event?.type==='completed'?'practice':match?.[1]==='bosque-cancion'?'turns':match?.[1];
    if(mode&&event.at<(firstTimed.get(mode)??Infinity))add({...event,ms:null},mode,'volume');
  }
  if(!oldRounds.size)return samples;
  for(const level of speedLevels){
    const snapshots=[profile.speedResults?.[level.id],profile.speedRuns?.[level.id]].map(saved=>speedState(level,saved));
    for(const row of roundHistory(profile,level)){
      const key=readingKey(level.id,row.run);
      if(profile.speedRemoved?.[key])continue;
      const seen=liveRuns.get(key)??new Set();
      if(seen.size===speedLength)continue;
      const snapshot=snapshots.find(saved=>saved?.run===row.run);
      if(row.turns&&(snapshot||level.unit==='palabra')){
        row.turns.forEach((turn,index)=>{
          if(seen.has(index+1))return;
          const size=readingTextSize(speedItem(level,snapshot?.round[index]?.id)?.text);
          add({at:row.at,...turn,...size,words:size.words||(level.unit==='palabra'?1:0)},'speed','choice');
        });
      }else if(row.words&&!seen.size&&!oldRounds.get(key)?.readingVersion){
        // The total is known, but without the per-item length/time pair we
        // cannot tell which turn was interrupted. Restore volume only.
        add({...row,ms:null},'speed','volume');
      }
    }
  }
  return samples;
}

function totals() {
  return {words:0,letters:0, timedWords:0,timedMs:0,knownTimedLetters:0,letterMs:0,usable:0,usableLetters:0,excluded:0,countOnly:0};
}
function include(day,sample,readingOnly) {
  day.words+=sample.words;
  day.letters+=sample.letters??0;
  if(sample.kind==='volume'){day.countOnly++;return;}
  if(sample.ms===null||(readingOnly&&sample.kind!=='reading')){day.excluded++;return;}
  day.usable++;
  day.timedWords+=sample.words;
  day.timedMs+=sample.ms;
  if(sample.letters){day.usableLetters++;day.knownTimedLetters+=sample.letters;day.letterMs+=sample.ms;}
}
export const dayPace=(day,metric)=>metric==='letters'?
  (day.knownTimedLetters?day.letterMs*10/day.knownTimedLetters/1000:null):
  (day.timedWords?day.timedMs/day.timedWords/1000:null);

export function globalReadingDays(samples,{mode='all',readingOnly=false,now=new Date(),days=14}={}) {
  const result=new Map(),today=dayKey(now);
  const localDate=offset=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
  const cutoff=days?dayKey(localDate(1-days)):'';
  if(days)for(let offset=1-days;offset<=0;offset++)result.set(dayKey(localDate(offset)),totals());
  if(!result.has(today))result.set(today,totals());
  for(const sample of samples){
    if(mode!=='all'&&mode!==sample.mode)continue;
    const day=dayKey(new Date(sample.at));
    if(day<cutoff||day>today)continue;
    if(!result.has(day))result.set(day,totals());
    include(result.get(day),sample,readingOnly);
  }
  return [...result].sort(([a],[b])=>a.localeCompare(b)).map(([day,counts])=>({day,...counts}));
}
