import {practiceEligible} from './catalog.js';
import {readingTextSize,validReadingPace} from './metrics.js';
import {adaptiveLongTexts,retiredAdaptiveFigures,speedLevels} from './speed-content.js';
import {retiredOrca} from './speed-word-content.js';
import {adaptiveFacts,adaptiveRelations} from './adaptive-relations.js';
import {shuffled} from './speed-engine.js';

export const adaptiveMinMinutes=1;
export const adaptiveMaxMinutes=10;
export const adaptiveDefaultMinutes=5;
const minuteMs=60000;
export const adaptiveGoal=adaptiveDefaultMinutes*minuteMs;
export const validAdaptiveMinutes=n=>Number.isInteger(n)&&n>=adaptiveMinMinutes&&n<=adaptiveMaxMinutes;
export const adaptiveMinutesFor=state=>state?.minutes??adaptiveDefaultMinutes;
export const adaptiveGoalFor=state=>adaptiveMinutesFor(state)*minuteMs;
export const adaptiveRewardEvery=3;
const maxTurnMs=3600000;
const boundedMs=n=>Math.min(maxTurnMs,Math.max(0,Number.isFinite(n)?Math.round(n):0));
const bandLimits=[1,5,7,9,12,Infinity];
const figureGap=4;
const vocabularyIds=new Set(speedLevels.filter(level=>level.unit).flatMap(level=>level.items.map(item=>item.id)));
const promptKind=item=>{
  if(item.kind)return item.kind;
  const layout=item.choices?.[0]?.layout;
  return layout==='figure'||item.id.startsWith('forma-')?'figures':
    layout==='stack'?'position':(vocabularyIds.has(item.id)||item.id===retiredOrca.id)?'vocabulary':
    layout==='chain'?'order':'scene';
};
const bank=new Map([...speedLevels.flatMap(level=>level.items),...adaptiveLongTexts,...adaptiveRelations,...adaptiveFacts,...retiredAdaptiveFigures,retiredOrca].map(item=>{
  const size=readingTextSize(item.text);
  return [item.id,{...item,...size,kind:promptKind(item),band:bandLimits.findIndex(max=>size.words<=max)}];
}));
export const adaptiveItem=id=>bank.get(id);

export function adaptivePool(settings) {
  const groups=bandLimits.map(()=>[]);
  for(const item of bank.values())if(!item.retired&&practiceEligible(item,settings))groups[item.band].push(item);
  return groups;
}
const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;

export function adaptiveState(value) {
  if(value?.version!==1||typeof value.run!=='string'||!value.run||
    typeof value.finished!=='boolean'||(value.minutes!==undefined&&!validAdaptiveMinutes(value.minutes))||!integer(value.solved,0)||!integer(value.words,0)||
    !integer(value.activeMs,0)||!integer(value.streak,-1,1)||!integer(value.carry,0,maxTurnMs)||
    (value.recentKinds!==undefined&&(!Array.isArray(value.recentKinds)||value.recentKinds.length>figureGap||
      value.recentKinds.some(kind=>!['figures','position','vocabulary','order','scene','facts'].includes(kind))))||
    !Array.isArray(value.recent)||value.recent.length>bank.size||new Set(value.recent).size!==value.recent.length||
    value.recent.some(id=>!bank.has(id))||!bank.has(value.prompt?.id)||
    !Array.isArray(value.prompt.order)||new Set(value.prompt.order).size!==4||value.prompt.order.length!==4||
    value.prompt.order.some(n=>!integer(n,0,3))||
    !Array.isArray(value.misses)||new Set(value.misses).size!==value.misses.length||
    value.misses.some(n=>!integer(n,0,3)||n===bank.get(value.prompt.id).correct))return null;
  return value;
}

function recentKinds(state) {
  return state?.recentKinds??state?.recent.slice(-figureGap).map(id=>adaptiveItem(id).kind)??[];
}
function pick(groups,band,state,random) {
  const candidates=groups[band];
  if(!candidates?.length)return null;
  const recent=state?.recent??[], prior=recentKinds(state);
  // A figures-only pool is still playable if the family's filters leave no alternative.
  const other=candidates.filter(item=>item.kind!=='figures');
  const eligible=prior.includes('figures')&&other.length?other:candidates;
  const alternatives=eligible.filter(item=>item.id!==state?.prompt.id);
  const options=alternatives.length?alternatives:eligible;
  const lastKind=prior.at(-1);
  const weights={figures:1,position:6,vocabulary:4,order:4,scene:4,facts:4};
  const kinds=[...new Set(options.map(item=>item.kind))].map(kind=>
    [kind,weights[kind]*(kind===lastKind?0.65:1)]);
  let draw=random()*kinds.reduce((total,[,weight])=>total+weight,0);
  const [kind]=kinds.find(([,weight])=>(draw-=weight)<0)??kinds.at(-1);
  const matching=options.filter(item=>item.kind===kind);
  const fresh=matching.filter(item=>!recent.includes(item.id));
  const next=fresh.length?fresh[Math.floor(random()*fresh.length)]:matching.reduce((old,item)=>
    recent.indexOf(item.id)<recent.indexOf(old.id)?item:old);
  return {id:next.id,order:shuffled([0,1,2,3],random)};
}
function availableBands(groups){return groups.flatMap((group,i)=>group.length?[i]:[]);}
function nearestBand(groups,requested){
  const bands=availableBands(groups);
  return bands.findLast(i=>i<=requested)??bands[0];
}
function enterPrompt(state,prompt) {
  return {...state,prompt,carry:0,misses:[],recentKinds:[...recentKinds(state),adaptiveItem(prompt.id).kind].slice(-figureGap),recent:[...state.recent.filter(id=>id!==prompt.id),prompt.id]};
}

export function startAdaptive(settings,run,startBand=0,random=Math.random,minutes=adaptiveDefaultMinutes) {
  if(!validAdaptiveMinutes(minutes))return null;
  const groups=adaptivePool(settings),band=nearestBand(groups,startBand);
  const prompt=pick(groups,band,null,random);
  return prompt?enterPrompt({version:1,run,finished:false,minutes,solved:0,words:0,activeMs:0,streak:0,recent:[]},prompt):null;
}
export function readyAdaptive(state,settings,random=Math.random) {
  const item=adaptiveItem(state.prompt.id);
  if(!item.retired&&practiceEligible(item,settings))return state;
  const groups=adaptivePool(settings);
  const prompt=pick(groups,nearestBand(groups,item.band),state,random);
  return prompt?enterPrompt({...state,streak:0},prompt):null;
}
export const pauseAdaptive=(state,delta)=>({...state,carry:boundedMs(state.carry+delta)});

export const adaptiveElapsed=(state,delta=0)=>state.activeMs+boundedMs(state.carry+delta);

export function answerAdaptive(state,index,delta,settings,random=Math.random) {
  if(state.finished||!integer(index,0,3)||state.misses.includes(index))return {state,kind:'ignore'};
  const item=adaptiveItem(state.prompt.id),ms=boundedMs(state.carry+delta);
  if(item.retired||!practiceEligible(item,settings))return {state,kind:'ignore'};
  if(index!==item.correct)return {state:{...state,carry:ms,misses:[...state.misses,index]},kind:'retry'};
  const misses=state.misses.length;
  const completed={...state,solved:state.solved+1,words:state.words+item.words,activeMs:state.activeMs+ms};
  if(completed.activeMs>=adaptiveGoalFor(completed))return {
    state:{...completed,finished:true,carry:0,misses:[]},kind:'done',ms,misses
  };
  const usable=validReadingPace(ms,item.words);
  const signal=misses?-1:!usable?0:ms<9500?1:ms>11500?-1:0;
  let streak=signal&&Math.sign(state.streak)===signal?state.streak+signal:signal;
  const groups=adaptivePool(settings),bands=availableBands(groups),at=bands.indexOf(item.band);
  const target=bands[Math.max(0,Math.min(bands.length-1,at+(Math.abs(streak)>=2?signal:0)))];
  if(Math.abs(streak)>=2)streak=0;
  const prompt=pick(groups,target,state,random);
  if(!prompt)return {state,kind:'ignore'};
  const next=enterPrompt({...completed,streak},prompt);
  return {state:next,kind:'correct',ms,misses,shift:Math.sign(target-item.band)};
}
