// A stable key for old event logs, including repeated identical records. No
// position in the full event array: removing another game or adding events
// from a second tab must not change the identity of this reading.
export function readingEventKeys(events=[]){
  const counts=new Map();
  return events.map(event=>{
    const e=event??{};
    const base=JSON.stringify([e.type,e.mode,e.at,e.level,e.item,e.chapter,e.session,e.page,e.words,e.letters,e.ms,e.assisted,e.audioPlays,e.otherHelp]);
    const occurrence=counts.get(base)??0;
    counts.set(base,occurrence+1);
    return JSON.stringify(['event',base,occurrence]);
  });
}
export const choiceReadingKey=(mode,level,run,turn)=>JSON.stringify([mode,level,run,turn]);
export const readingAdjustment=(profile,id)=>profile.readingAdjustments?.[id]??'auto';
export function adjustReadings(profile,ids,action){
  if(!['auto','include','exclude','removed'].includes(action))return profile;
  const adjustments={...profile.readingAdjustments};
  for(const id of ids){
    if(typeof id!=='string'||!id||adjustments[id]==='removed')continue;
    if(action==='auto')delete adjustments[id];else adjustments[id]=action;
  }
  return {...profile,readingAdjustments:adjustments};
}
