import {practiceEligible} from './catalog.js';
export const speedLength=10;
const maxMs=60*60*1000;
const cap=value=>Math.min(maxMs,Math.round(Number.isFinite(value)?Math.max(0,value):0));
const choice=i=>Number.isInteger(i)&&i>=0&&i<4;
const unique=list=>Array.isArray(list)&&new Set(list).size===list.length;
export const availableSpeed=(level,settings)=>level.items.filter(item=>practiceEligible(item,settings));
function shuffled(items,random) {
  const values=[...items];
  for(let i=values.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [values[i],values[j]]=[values[j],values[i]];
  }
  return values;
}
// When a bank has declared families, cover each available family before repeating it.
function pickRound(items,random) {
  if(!items.every(item=>item.group!==undefined))return shuffled(items,random).slice(0,speedLength);
  const groups=new Map();
  for(const item of shuffled(items,random)){
    if(!groups.has(item.group))groups.set(item.group,[]);
    groups.get(item.group).push(item);
  }
  const picked=[];
  while(picked.length<speedLength){
    const cycle=shuffled([...groups.values()].filter(items=>items.length>0),random);
    for(const pool of cycle){
      picked.push(pool.pop());
      if(picked.length===speedLength)break;
    }
  }
  return picked;
}
export function startSpeed(level,settings,run,random=Math.random) {
  const items=availableSpeed(level,settings);
  if(items.length<speedLength)return null;
  return {version:1,run,level:level.id,round:pickRound(items,random).map(item=>({
    id:item.id,order:shuffled([0,1,2,3],random)
  })),results:[],misses:[],carry:0};
}
export function speedState(level,saved) {
  if(saved?.version!==1||saved.level!==level.id||typeof saved.run!=='string'||!saved.run||
     !Array.isArray(saved.round)||saved.round.length!==speedLength||!unique(saved.round.map(x=>x?.id))||
     !Array.isArray(saved.results)||saved.results.length>speedLength||!unique(saved.misses)||
     !Number.isInteger(saved.carry)||saved.carry<0||saved.carry>maxMs)return null;
  if(saved.round.some(entry=>!unique(entry.order)||entry.order.length!==4||!entry.order.every(choice)||
    !level.items.some(item=>item.id===entry.id)))return null;
  if(saved.results.some(item=>!Number.isInteger(item?.ms)||item.ms<0||item.ms>maxMs||
    !Number.isInteger(item.misses)||item.misses<0||item.misses>3))return null;
  const current=level.items.find(item=>item.id===saved.round[saved.results.length]?.id);
  if(saved.misses.some(i=>!choice(i)||i===current?.correct)||(!current&&(saved.misses.length||saved.carry)))return null;
  return saved;
}
export const canRunSpeed=(level,state,settings)=>Boolean(state&&state.round.slice(state.results.length)
  .every(entry=>practiceEligible(level.items.find(item=>item.id===entry.id),settings)));
export const penaltyMs=misses=>1000*misses*(misses+1);
export function answerSpeed(level,state,index,visibleMs) {
  if(!choice(index)||state.results.length===speedLength||state.misses.includes(index))return {state,kind:'ignore'};
  const item=level.items.find(item=>item.id===state.round[state.results.length].id);
  const ms=cap(state.carry+visibleMs);
  if(index!==item.correct)return {state:{...state,misses:[...state.misses,index],carry:ms},kind:'retry',
    penalty:penaltyMs(state.misses.length+1)-penaltyMs(state.misses.length)};
  const results=[...state.results,{ms,misses:state.misses.length}];
  return {state:{...state,results,misses:[],carry:0},kind:results.length===speedLength?'done':'correct'};
}
export const pauseSpeed=(state,visibleMs)=>({...state,carry:cap(state.carry+visibleMs)});

export function speedSummary(results) {
  const sum=fn=>results.reduce((total,row)=>total+fn(row),0);
  const average=fn=>results.length?sum(fn)/results.length:0;
  const first=sum(row=>row.misses===0?1:0);
  const mean=average(row=>row.ms),adjusted=average(row=>row.ms+penaltyMs(row.misses));
  return {first,mean,adjusted,stars:first===speedLength?3:first>=speedLength-2?2:1,errors:sum(row=>row.misses)};
}
