import {roundHistory} from './reading-history.js';
import {speedLevels} from './speed-content.js';
import {speedComplete,speedLength} from './speed-engine.js';

export const speedRemovalKey=(level,run)=>JSON.stringify([level,run]);

// Retain the identifiers of removed rounds, not their data. This prevents a
// write from another open tab from bringing back a deleted result or best.
export function applySpeedRemovals(profile) {
  if(!profile.speedRemoved||!Object.keys(profile.speedRemoved).length)return profile;
  const has=(level,run)=>profile.speedRemoved[speedRemovalKey(level,run)]===true;
  const out={...profile,events:profile.events.filter(event=>
    !['speed.completed','speed.reading'].includes(event?.type)||!has(event.level,event.run))};
  for(const field of ['speedRuns','speedResults']){
    if(profile[field])out[field]=Object.fromEntries(Object.entries(profile[field]).filter(([level,state])=>
      !state?.round||!speedComplete(state)||!has(level,state.run)));
  }
  if(profile.speedBests){
    out.speedBests={...profile.speedBests};
    for(const level of speedLevels){
      const currentKey=level.edition?level.id+'-'+level.edition:level.id;
      for(const key of new Set([level.id,currentKey])){
        const best=out.speedBests[key];
        if(!best||!has(level.id,best.run))continue;
        delete out.speedBests[key];
        const rows=roundHistory(out,level).filter(row=>row.count===speedLength&&row.first===speedLength&&row.edition!=='filtros'&&row.comparable===(key===currentKey));
        const replacement=rows.reduce((best,row)=>!best||row.mean<best.mean?row:best,null);
        if(replacement)out.speedBests[key]={mean:replacement.mean,run:replacement.run};
      }
    }
  }
  return out;
}

export function withoutSpeedRound(profile,level,run) {
  if(!roundHistory(profile,level).some(row=>row.run===run))return profile;
  return applySpeedRemovals({...profile,speedRemoved:{...profile.speedRemoved,[speedRemovalKey(level.id,run)]:true}});
}
