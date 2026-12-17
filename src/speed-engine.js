import {practiceEligible} from './catalog.js';
import {readingTextSize} from './metrics.js';
export const speedLength=10;
export const speedMinLength=5;
export const speedMaxLength=20;
export const validSpeedLength=n=>Number.isInteger(n)&&n>=speedMinLength&&n<=speedMaxLength;
export const speedComplete=state=>Boolean(Array.isArray(state?.round)&&Array.isArray(state.results)&&state.results.length===state.round.length);
const maxMs=60*60*1000;
const cap=value=>Math.min(maxMs,Math.round(Number.isFinite(value)?Math.max(0,value):0));
const choice=i=>Number.isInteger(i)&&i>=0&&i<4;
const unique=list=>Array.isArray(list)&&new Set(list).size===list.length;
export const speedItem=(level,id)=>level.items.find(item=>item.id===id);
const retired=(level,id)=>level.retired?.includes(id)===true;
export const hasRetiredTurns=(level,state)=>Boolean(state?.round.some(({id})=>retired(level,id)));
export const availableSpeed=(level,settings)=>level.items.filter(item=>practiceEligible(item,settings));
export function shuffled(items,random) {
  const values=[...items];
  for(let i=values.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [values[i],values[j]]=[values[j],values[i]];
  }
  return values;
}
// When a bank has declared families, cover each available family before repeating it.
function pickRound(items,random,length=speedLength) {
  if(!items.every(item=>item.group!==undefined))return shuffled(items,random).slice(0,length);
  const groups=new Map();
  for(const item of shuffled(items,random)){
    if(!groups.has(item.group))groups.set(item.group,[]);
    groups.get(item.group).push(item);
  }
  const picked=[];
  while(picked.length<length){
    const cycle=shuffled([...groups.values()].filter(items=>items.length>0),random);
    for(const pool of cycle){
      picked.push(pool.pop());
      if(picked.length===length)break;
    }
  }
  return picked;
}
// A stable mix by spelling length keeps an easy draw from becoming a record.
function pickLengthMix(items,mix,random) {
  const pools=mix.map(({max})=>({max,items:[]}));
  for(const item of items){
    const {letters:length}=readingTextSize(item.text);
    pools.find(pool=>length<=pool.max)?.items.push(item);
  }
  if(pools.some((pool,i)=>pool.items.length<mix[i].count))return null;
  return shuffled(pools.flatMap((pool,i)=>shuffled(pool.items,random).slice(0,mix[i].count)),random);
}
export function speedEdition(level,state) {
  if(state?.round&&state.round.length!==speedLength)return 'duracion-variable';
  if(level.lengthMix)return state?.format==='equilibrado'?level.edition:state?.format==='filtros'?'filtros':'anterior';
  return hasRetiredTurns(level,state)?'anterior':level.edition??'actual';
}
function rotateRound(items,previousRound,random,length) {
  const seen=new Set(previousRound.map(({id})=>id));
  const fresh=items.filter(item=>!seen.has(item.id));
  const count=Math.min(fresh.length,length);
  if(count===length)return pickRound(fresh,random,length);
  const repeats=items.filter(item=>seen.has(item.id));
  return shuffled([...pickRound(fresh,random,count),...pickRound(repeats,random,length-count)],random);
}
export function startSpeed(level,settings,run,random=Math.random,previousRound=[],length=speedLength) {
  const items=availableSpeed(level,settings);
  if(!validSpeedLength(length)||items.length<length)return null;
  const balanced=length===speedLength&&level.lengthMix?pickLengthMix(items,level.lengthMix,random):null;
  const picked=balanced??(level.rotate&&previousRound.length?rotateRound(items,previousRound,random,length):pickRound(items,random,length));
  return {version:1,run,level:level.id,...(length===speedLength&&level.lengthMix?{format:balanced?'equilibrado':'filtros'}:{}),round:picked.map(item=>({
    id:item.id,order:shuffled([0,1,2,3],random)
  })),results:[],misses:[],carry:0};
}
export function speedState(level,saved) {
  if(saved?.version!==1||saved.level!==level.id||typeof saved.run!=='string'||!saved.run||
     !Array.isArray(saved.round)||!validSpeedLength(saved.round.length)||!unique(saved.round.map(x=>x?.id))||
     !Array.isArray(saved.results)||saved.results.length>saved.round.length||!unique(saved.misses)||
     !Number.isInteger(saved.carry)||saved.carry<0||saved.carry>maxMs)return null;
  if(saved.round.some(entry=>!unique(entry.order)||entry.order.length!==4||!entry.order.every(choice)||
    !(speedItem(level,entry.id)||retired(level,entry.id))))return null;
  if(saved.results.some(item=>!Number.isInteger(item?.ms)||item.ms<0||item.ms>maxMs||
    !Number.isInteger(item.misses)||item.misses<0||item.misses>3))return null;
  const current=saved.round[saved.results.length];
  const correct=current?(speedItem(level,current.id)?.correct??0):null; // Old examples all used option 0.
  if(saved.misses.some(i=>!choice(i)||i===correct)||(!current&&(saved.misses.length||saved.carry)))return null;
  return saved;
}
function pendingUpgrade(level,state,settings) {
  const used=new Set(state.round.map(entry=>entry.id));
  const pending=state.round.slice(state.results.length);
  const omit=pending.filter(entry=>retired(level,entry.id));
  const pool=omit.length?availableSpeed(level,settings).filter(item=>!used.has(item.id)):[];
  const compatible=pending.every(({id})=>retired(level,id)||practiceEligible(speedItem(level,id),settings));
  return {pool,omit,compatible:compatible&&pool.length>=omit.length};
}
export const canRunSpeed=(level,state,settings)=>Boolean(state&&pendingUpgrade(level,state,settings).compatible);

export function upgradeSpeedRound(level,state,settings,random=Math.random) {
  if(!state)return null;
  const {pool,omit,compatible}=pendingUpgrade(level,state,settings);
  if(!compatible||!omit.length)return state;
  const shuffledNew=pickRound(pool,random,omit.length);
  const replaced=new Set(omit.map(entry=>entry.id));
  const round=state.round.map((entry,i)=>i>=state.results.length&&replaced.has(entry.id)
    ?{id:shuffledNew.shift().id,order:shuffled([0,1,2,3],random)}:entry);
  const currentChanged=round[state.results.length]!==state.round[state.results.length];
  return {...state,round,...(currentChanged?{misses:[],carry:0}:{})};
}
export const penaltyMs=misses=>1000*misses*(misses+1);
export function answerSpeed(level,state,index,visibleMs) {
  if(!choice(index)||speedComplete(state)||state.misses.includes(index))return {state,kind:'ignore'};
  const item=speedItem(level,state.round[state.results.length].id);
  if(!item)return {state,kind:'ignore'};
  const ms=cap(state.carry+visibleMs);
  if(index!==item.correct)return {state:{...state,misses:[...state.misses,index],carry:ms},kind:'retry',
    penalty:penaltyMs(state.misses.length+1)-penaltyMs(state.misses.length)};
  const results=[...state.results,{ms,misses:state.misses.length,...readingTextSize(item.text)}];
  return {state:{...state,results,misses:[],carry:0},kind:results.length===state.round.length?'done':'correct'};
}
export const pauseSpeed=(state,visibleMs)=>({...state,carry:cap(state.carry+visibleMs)});

export function speedSummary(results) {
  const sum=fn=>results.reduce((total,row)=>total+fn(row),0);
  const average=fn=>results.length?sum(fn)/results.length:0;
  const first=sum(row=>row.misses===0?1:0);
  const mean=average(row=>row.ms),adjusted=average(row=>row.ms+penaltyMs(row.misses));
  return {first,mean,adjusted,total:sum(row=>row.ms),stars:results.length&&first===results.length?3:first>=Math.ceil(results.length*.8)&&results.length?2:1,errors:sum(row=>row.misses)};
}
