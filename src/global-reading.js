import {readingPaceValue} from './reading-pace.js';
import {dayKey,readingPaceExclusion,readingPaceLimits,validReadingPace} from './metrics.js';
import {dynamicReadingEvents,readingModeLabels,roundHistory} from './reading-history.js';
import {speedMaxLength} from './speed-engine.js';
import {speedLevels} from './speed-content.js';
import {readingEventKeys,choiceReadingKey,readingAdjustment} from './reading-adjustments.js';

export const globalReadingModes={speed:'Reto de lectura',...readingModeLabels,dictation:'Dictado: revisión'};
const validAt=at=>Number.isFinite(at)&&at>=0&&at<=8640000000000000;
const validWords=n=>Number.isSafeInteger(n)&&n>0;
const readingKey=(level,run)=>JSON.stringify([level,run]);
export {validReadingPace};

// Learn from comparable prior pages only. An isolated interruption cannot
// train its own cutoff or pull the median, and filters never change it.
const textHistorySize=12,textHistoryMinimum=5;
const defaultMsPerWord=3000;
const maxTrackedAudio=1;
export function textReadingLimits(words,history=[]){
  const values=history.length>=textHistoryMinimum?[...history].sort((a,b)=>a-b):null;
  const middle=values&&Math.floor(values.length/2);
  const reference=values?(values[middle]+values[Math.floor((values.length-1)/2)])/2:null;
  return {min:readingPaceLimits(words).min,max:Math.round(8000+2.5*(reference??defaultMsPerWord)*words),reference};
}

function applyAdjustment(sample){
  const automatic=sample.exclusion;
  if(sample.adjustment==='exclude'&&sample.elapsed>0&&automatic!=='volume')sample.exclusion='manual';
  // Only a slow, measured text can be restored. Missing/zero time, retries,
  // hints and repeated audio must not become measurements by accident.
  if(sample.adjustment==='include'&&automatic==='too-long'&&sample.kind==='reading')sample.exclusion=null;
  sample.ms=sample.exclusion===null?sample.elapsed:null;
  sample.automaticExclusion=automatic;
}
function classifyTextReading(samples) {
  const preceding=new Map();
  for(const sample of samples.filter(s=>s.kind==='reading').sort((a,b)=>a.at-b.at)){
    const {mode,words,elapsed,audioPlays,legacyAudio,otherHelp}=sample;
    const history=preceding.get(mode)??[];
    sample.limits=textReadingLimits(words,history);
    sample.exclusion=otherHelp?'assisted':audioPlays>maxTrackedAudio?'repeated-audio':
      readingPaceExclusion(elapsed,words,sample.limits);
    applyAdjustment(sample);
    if(sample.ms!==null&&!audioPlays&&!legacyAudio){
      history.push(sample.ms/words);
      if(history.length>textHistorySize)history.shift();
      preceding.set(mode,history);
    }
  }
  return samples;
}

export function globalReadingSamples(profile) {
  const samples=[], liveRuns=new Map(), oldRounds=new Map(), firstTimed=new Map();
  const eventKeys=readingEventKeys(profile.events);
  const add=({at,words,letters,ms,assisted,misses,audioPlays,otherHelp,session,page,chapter},mode,kind,id,run=null)=>{
    if(!validAt(at)||!validWords(words))return;
    const elapsed=Number.isFinite(ms)&&ms>=0?ms:null;
    const adjustment=readingAdjustment(profile,id);
    if(adjustment==='removed')return;
    const sample={id,at,words,letters:validWords(letters)?letters:null,mode,kind,elapsed,adjustment,
      session:typeof session==='string'?session:run,chapter:typeof chapter==='string'?chapter:null,page:Number.isSafeInteger(page)&&page>0?page:null};
    if(kind==='reading'){
      const counted=Number.isSafeInteger(audioPlays)&&audioPlays>=0;
      // These older modes used the flag only for tapping word audio.
      // Practice and word building also had other hints, so stay conservative.
      const legacyAudio=!counted&&assisted===true&&!['practice','words'].includes(mode);
      Object.assign(sample,{audioPlays:counted?audioPlays:0,legacyAudio,
        otherHelp:otherHelp===true||(!counted&&assisted===true&&!legacyAudio)});
    }else{
      sample.limits=readingPaceLimits(words);
      sample.exclusion=kind==='volume'?'volume':assisted?'assisted':misses?'retry':readingPaceExclusion(elapsed,words,sample.limits);
      applyAdjustment(sample);
    }
    samples.push(sample);
  };
  for(const event of dynamicReadingEvents(profile))add(event,'dynamic','choice',choiceReadingKey('dynamic',null,event.run,event.turn),event.run);
  for(const [index,event] of (profile.events??[]).entries()){
    if(event?.type==='speed.reading'){
      if(!validAt(event.at)||!validWords(event.words)||typeof event.run!=='string'||
        !Number.isInteger(event.turn)||event.turn<1||event.turn>speedMaxLength||!speedLevels.some(level=>level.id===event.level))continue;
      const key=readingKey(event.level,event.run);
      if(profile.speedRemoved?.[key])continue;
      if(!liveRuns.has(key))liveRuns.set(key,new Set());
      const seen=liveRuns.get(key);
      if(seen.has(event.turn))continue;
      seen.add(event.turn);add(event,'speed','choice',choiceReadingKey('speed',event.level,event.run,event.turn),key);
    }else if(event?.type==='speed.completed'){
      const key=readingKey(event.level,event.run);
      if(!oldRounds.has(key))oldRounds.set(key,event);
    }else if(event?.type==='reading.timed'&&Object.hasOwn(readingModeLabels,event.mode)){
      if(event.mode==='dynamic')continue;
      if(validAt(event.at)&&validWords(event.words))firstTimed.set(event.mode,Math.min(firstTimed.get(event.mode)??Infinity,event.at));
      add(event,event.mode,'reading',eventKeys[index]);
    }else if(event?.type==='reading.volume'&&['words','dictation'].includes(event.mode)){
      add({...event,ms:null},event.mode,'volume',eventKeys[index]);
    }
  }
  // Older versions only counted a text on successful chapter completion.
  // Never sum both forms after per-reading logging has appeared for a mode.
  for(const [index,event] of (profile.events??[]).entries()){
    const match=event?.type?.match?.(/^(pizza|lantern|elves|elves-short|bosque-cancion)\.chapter$/);
    const mode=event?.type==='completed'?'practice':match?.[1]==='bosque-cancion'?'turns':match?.[1];
    if(mode&&event.at<(firstTimed.get(mode)??Infinity))add({...event,ms:null},mode,'volume',eventKeys[index]);
  }
  if(!oldRounds.size)return classifyTextReading(samples);
  for(const level of speedLevels){
    for(const row of roundHistory(profile,level)){
      const key=readingKey(level.id,row.run);
      if(profile.speedRemoved?.[key])continue;
      const seen=liveRuns.get(key)??new Set();
      if(seen.size===row.count)continue;
      if(row.turns?.some(turn=>validWords(turn.words))){
        row.turns.forEach((turn,index)=>{
          if(!seen.has(index+1))add({at:row.at,...turn},'speed','choice',choiceReadingKey('speed',level.id,row.run,index+1),key);
        });
      }else if(row.words&&!seen.size&&!oldRounds.get(key)?.readingVersion){
        // The total is known, but without the per-item length/time pair we
        // cannot tell which turn was interrupted. Restore volume only.
        add({...row,ms:null},'speed','volume',choiceReadingKey('speed',level.id,row.run,0),key);
      }
    }
  }
  return classifyTextReading(samples);
}

function totals() {
  return {words:0,letters:0, timedWords:0,timedMs:0,knownTimedLetters:0,letterMs:0,usable:0,usableLetters:0,excluded:0,countOnly:0,samples:[]};
}
function include(day,sample,readingOnly) {
  day.samples.push(sample);
  day.words+=sample.words;
  day.letters+=sample.letters??0;
  const reason=dailyPaceExclusion(sample,{readingOnly});
  if(reason==='volume'){day.countOnly++;return;}
  if(reason){day.excluded++;return;}
  day.usable++;
  day.timedWords+=sample.words;
  day.timedMs+=sample.ms;
  if(sample.letters){day.usableLetters++;day.knownTimedLetters+=sample.letters;day.letterMs+=sample.ms;}
}
export function dailyPaceExclusion(sample,{metric='wpm',readingOnly=false}={}) {
  if(sample.exclusion)return sample.exclusion;
  if(sample.ms===null)return 'no-time';
  if(readingOnly&&sample.kind!=='reading')return 'filtered';
  if(metric==='letters'&&!sample.letters)return 'no-letters';
  return null;
}
export const dayPace=(day,metric)=>metric==='letters'?
  readingPaceValue(day.letterMs,day.knownTimedLetters,metric):
  readingPaceValue(day.timedMs,day.timedWords,metric);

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

// Older records have no session ID. Keep consecutive readings from the same
// game together when the estimated start follows within fifteen minutes.
// New book sessions and speed runs have explicit IDs. Group within each day
// so the daily chart and total are unchanged.
export function readingSessions(samples,readingOnly=false){
  const groups=[],explicit=new Map();
  for(const sample of [...samples].sort((a,b)=>a.at-b.at)){
    const key=sample.session?JSON.stringify([sample.mode,sample.session]):null;
    let group=key?explicit.get(key):groups.at(-1);
    const last=group?.samples.at(-1);
    const gap=sample.at-(sample.elapsed??0)-(last?.at??0);
    if(!group||(!key&&(group.explicit||group.mode!==sample.mode||gap>900000))){
      group={...totals(),id:key??sample.id,mode:sample.mode,explicit:Boolean(key),start:sample.at};
      groups.push(group);
      if(key)explicit.set(key,group);
    }
    include(group,sample,readingOnly);
  }
  return groups;
}
