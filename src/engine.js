import {readingLevels} from './reading-level.js';
import {practiceEligible} from './catalog.js';
export const dimensions=['literal','inference','vocabulary','sequence'];
export const initial=()=>Object.fromEntries(dimensions.map(k=>[k,{a:2,b:2,n:0}]));
export function update(model,item,attempt){const m=structuredClone(model);const s=m[item.skill];if(attempt.first&&!attempt.help){s[attempt.correct?'a':'b']++;s.n++;}return m;}
export function readingLevel(model) {
  const values=dimensions.map(key=>model[key]);
  const attempts=values.reduce((sum,skill)=>sum+skill.n,0);
  const hits=values.reduce((sum,skill)=>sum+skill.a-2,0);
  return [...readingLevels].reverse().find(level=>attempts>=level.minAttempts&&
    (attempts?hits/attempts:0)>=level.minAccuracy)?.id??readingLevels[0].id;
}
export function select(items,model,events,settings={}) {
  const seen=new Set(events.filter(e=>e.type==='started').map(e=>e.item));
  const eligible=items.filter(i=>i.id!==settings.excludeItem&&practiceEligible(i,settings));
  const level=readingLevel(model);
  const delta=Math.min(...eligible.map(i=>Math.abs(i.level-level)));
  const band=eligible.filter(i=>Math.abs(i.level-level)===delta);
  const unseen=band.filter(i=>!seen.has(i.id));
  const preferred=unseen.filter(i=>i.world&&i.world===settings.world);
  const recent=events.filter(e=>e.type==='started').slice(-band.length).map(e=>e.item).reverse();
  return (preferred.length?preferred:unseen.length?unseen:band).map(i=>{
    const s=model[i.skill],p=s.a/(s.a+s.b),rank=recent.indexOf(i.id);
    return {i,score:Math.abs(i.level-(p<.55?1:p<.75?2:3))+.15*s.n+(rank<0?0:4*(band.length-rank))};
  }).sort((a,b)=>a.score-b.score)[0]?.i;
}
export function engagement(events){const ends=events.filter(e=>e.type==='completed');const votes=events.filter(e=>e.type==='feedback');return {completed:ends.length,likes:votes.filter(e=>e.value===1).length,dislikes:votes.filter(e=>e.value===-1).length,visibleMs:ends.reduce((s,e)=>s+(e.visibleMs??0),0),elapsedMs:ends.reduce((s,e)=>s+(e.elapsedMs??0),0),skipped:events.filter(e=>e.type==='skipped').length};}