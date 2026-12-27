import {readingTextSize} from './metrics.js';
import {globalReadingSamples} from './global-reading.js';

// Heuristics for choosing practice, not assessed reading levels. Size is
// always derived from the exact published text; the history keeps its own size.
export const curiosityTarget={min:60_000,max:120_000};
export function curiosityDifficulty(card){
  const {words,letters}=readingTextSize(card.text);
  const meanLetters=words?letters/words:0;
  // Shorter words help early readers, independently of total passage length.
  const textLevel=words<=20&&meanLetters<=5?1:words<=40&&meanLetters<=5.5?2:3;
  // The key concepts and vocabulary required to answer independently are
  // assessed editorially (including the question and its options). A short
  // text about atoms is not a beginner text just because it has few words.
  const conceptLevel=[1,2,3].includes(card.conceptLevel)?card.conceptLevel:1;
  const level=Math.max(textLevel,conceptLevel);
  return {words,letters,meanLetters,textLevel,conceptLevel,level};
}
const median=values=>{
  const sorted=[...values].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
  return (sorted[mid]+sorted[Math.floor((sorted.length-1)/2)])/2;
};
export function curiosityReadingProfile(profile={}){
  const readings=globalReadingSamples({...profile,events:(profile.events??[]).filter(e=>e.mode==='curiosidades')})
    .filter(s=>s.mode==='curiosidades'&&s.letters>0).sort((a,b)=>b.at-a.at);
  const samples=readings.filter(s=>s.ms>0).slice(0,5);
  // A moderately slow text can be outside the statistical cutoff, especially
  // for a beginning reader. Treat that as a conservative selection signal
  // only, never as a valid pace sample. Very long interruptions and manual
  // exclusions do not guide the next reading.
  const latest=readings.find(s=>s.ms>0||s.exclusion==='too-long'&&s.elapsed<=240_000);
  const outcomes=(profile.events??[]).filter(e=>e.type==='curiosidades.outcome'&&typeof e.firstTry==='boolean')
    .sort((a,b)=>b.at-a.at).slice(0,3);
  const lastSlow=Boolean(latest&&latest.elapsed>=curiosityTarget.max);
  const struggling=lastSlow||outcomes.filter(e=>!e.firstTry).length>=2||
    samples.slice(0,3).filter(s=>s.ms>=curiosityTarget.max).length>=2;
  // A slow recent reading can reduce the next size even before there are
  // enough observations to increase it confidently.
  const typical=samples.length>=3?median(samples.map(s=>s.ms/s.letters)):null;
  const msPerLetter=lastSlow?Math.max(typical??0,latest.elapsed/latest.letters):typical;
  const comfortableLetters=lastSlow?Math.min(latest.letters*.85,samples.length?median(samples.slice(0,3).map(s=>s.letters)):Infinity):
    samples.length>=3?median(samples.slice(0,3).map(s=>s.letters)):null;
  return {msPerLetter,comfortableLetters,struggling,lastSlow};
}

// Always receive only unseen eligible cards. With no history, choose among
// the easiest few. Otherwise favour the middle of the one-to-two-minute
// window, restrict sudden increases, and allow shorter readings occasionally.
export function chooseCuriosity(cards,profile={},random=Math.random){
  if(!cards.length)return null;
  const pace=curiosityReadingProfile(profile);
  const ranked=cards.map(card=>({card,...curiosityDifficulty(card)}))
    .sort((a,b)=>a.level-b.level||a.letters-b.letters||a.meanLetters-b.meanLetters||a.words-b.words);
  const pick=pool=>pool[Math.min(pool.length-1,Math.floor(random()*pool.length))].card;
  if(!(pace.msPerLetter>0))return pick(ranked.slice(0,Math.min(3,ranked.length)));
  const max=pace.struggling?90_000:curiosityTarget.max;
  const target=pace.struggling?60_000:90_000;
  const growth=pace.struggling?1:1.5;
  const candidates=ranked.map(row=>({...row,estimated:row.letters*pace.msPerLetter}));
  const feasible=candidates.filter(row=>row.estimated<max&&row.letters<=pace.comfortableLetters*growth);
  if(!feasible.length)return candidates.sort((a,b)=>a.estimated-b.estimated||a.level-b.level||a.meanLetters-b.meanLetters)[0].card;
  // An occasional easier read offers variety without forcing a harder one.
  if(random()<.2)return pick(feasible.slice(0,Math.min(3,feasible.length)));
  const withinWindow=feasible.filter(row=>row.estimated>=curiosityTarget.min);
  const best=(withinWindow.length?withinWindow:feasible).sort((a,b)=>Math.abs(a.estimated-target)-Math.abs(b.estimated-target)||
    a.level-b.level||a.meanLetters-b.meanLetters||a.words-b.words);
  return pick(best.slice(0,Math.min(3,best.length)));
}
