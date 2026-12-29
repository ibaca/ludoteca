import {practiceEligible} from './catalog.js';
import {readingTextSize,validReadingPace} from './metrics.js';
import {adaptiveLongTexts,retiredAdaptiveFigures,speedLevels} from './speed-content.js';
import {retiredOrca} from './speed-word-content.js';
import {adaptiveFacts,adaptiveRelations,adaptiveScenes} from './adaptive-relations.js';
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
const bandLimits=[1,3,5,7,9,12,Infinity];
const windowSize=3;
const reviewMinGap=3;
const reviewMaxGap=5;
const figureGap=4;
const basicIds=new Set(speedLevels.find(level=>level.id==='palabras').items.map(item=>item.id));
const vocabularyIds=new Set(speedLevels.filter(level=>level.unit).flatMap(level=>level.items.map(item=>item.id)));
const promptKind=item=>{
  if(item.kind)return item.kind;
  const layout=item.choices?.[0]?.layout;
  return layout==='figure'||item.id.startsWith('forma-')?'figures':
    layout==='stack'?'position':(vocabularyIds.has(item.id)||item.id===retiredOrca.id)?'vocabulary':
    layout==='chain'?'order':'scene';
};
const bank=new Map([...speedLevels.flatMap(level=>level.items),...adaptiveLongTexts,...adaptiveRelations,...adaptiveFacts,...adaptiveScenes,...retiredAdaptiveFigures,retiredOrca].map(item=>{
  const size=readingTextSize(item.text);
  const kind=promptKind(item);
  const band=bandLimits.findIndex((max,index)=>size.words<=max&&(index!==1||kind==='vocabulary'));
  return [item.id,{...item,...size,kind,band}];
}));
export const adaptiveItem=id=>bank.get(id);

export function adaptivePool(settings) {
  const groups=bandLimits.map(()=>[]);
  for(const item of bank.values())if(!item.retired&&!item.legacyOnly&&practiceEligible(item,settings))groups[item.band].push(item);
  return groups;
}
const integer=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;

export function adaptiveState(value) {
  if(value?.version!==1||typeof value.run!=='string'||!value.run||
    typeof value.finished!=='boolean'||(value.minutes!==undefined&&!validAdaptiveMinutes(value.minutes))||!integer(value.solved,0)||!integer(value.words,0)||
    !integer(value.activeMs,0)||!integer(value.carry,0,maxTurnMs)||
    (value.pace!==undefined&&(!Array.isArray(value.pace)||value.pace.length>windowSize||
      value.pace.some(ms=>ms!==null&&!integer(ms,1,maxTurnMs))))||
    (value.reviewGap!==undefined&&!integer(value.reviewGap,0,reviewMaxGap))||
    (value.reviewFrom!==undefined&&(!integer(value.reviewFrom,1,bandLimits.length-1)||
      value.reviewFrom<=bank.get(value.prompt?.id)?.band))||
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
  // Respect family filters even if a single kind or word remains.
  const basic=candidates.filter(item=>basicIds.has(item.id));
  const shortBasic=basic.filter(item=>item.letters<=5);
  const initial=shortBasic.length>=windowSize?shortBasic:basic;
  const warm=band===0&&(state?.solved??0)<windowSize&&initial.length>=windowSize?initial:candidates;
  const other=warm.filter(item=>item.kind!=='figures');
  const eligible=prior.includes('figures')&&other.length?other:warm;
  const alternatives=eligible.filter(item=>item.id!==state?.prompt.id);
  let options=alternatives.length?alternatives:eligible;
  const lastKind=prior.at(-1);
  // Change kinds before a third in a row when another kind can be drawn.
  if(prior.at(-2)===lastKind&&options.some(item=>item.kind!==lastKind)){
    options=options.filter(item=>item.kind!==lastKind);
  }
  const fresh=options.filter(item=>!recent.includes(item.id));
  if(fresh.length)options=fresh;
  const weights={figures:1,position:4,vocabulary:4,order:4,scene:4,facts:4};
  const kinds=[...new Set(options.map(item=>item.kind))].map(kind=>
    [kind,weights[kind]*(kind===lastKind?0.65:1)]);
  let draw=random()*kinds.reduce((total,[,weight])=>total+weight,0);
  const [kind]=kinds.find(([,weight])=>(draw-=weight)<0)??kinds.at(-1);
  const matching=options.filter(item=>item.kind===kind);
  const frames=new Set(recent.filter(id=>adaptiveItem(id).kind===kind).slice(-3).map(id=>adaptiveItem(id).frame));
  const freshFrames=matching.filter(item=>!item.frame||!frames.has(item.frame));
  const choices=freshFrames.length?freshFrames:matching;
  const next=fresh.length?choices[Math.floor(random()*choices.length)]:choices.reduce((old,item)=>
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
  return prompt?enterPrompt({version:1,run,finished:false,minutes,solved:0,words:0,activeMs:0,pace:[],reviewGap:0,recent:[]},prompt):null;
}
export function readyAdaptive(state,settings,random=Math.random) {
  const item=adaptiveItem(state.prompt.id);
  if(!item.retired&&practiceEligible(item,settings))return state;
  const groups=adaptivePool(settings);
  const {reviewFrom,...regular}=state;
  const prompt=pick(groups,nearestBand(groups,reviewFrom??item.band),state,random);
  return prompt?enterPrompt({...regular,pace:[]},prompt):null;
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
  const groups=adaptivePool(settings),bands=availableBands(groups);
  const {reviewFrom,...regular}=completed;
  const band=nearestBand(groups,reviewFrom??item.band),at=bands.indexOf(band);
  let pace=state.pace??[];
  let reviewGap=state.reviewGap??0;
  let shift=0;
  if(reviewFrom===undefined){
    const usable=validReadingPace(ms,item.words);
    // Invalid timings are not evidence of struggling, but repeated wrong choices are.
    if(misses||usable)pace=[...pace,misses?null:ms].slice(-windowSize);
    const clean=pace.filter(n=>n!==null);
    if(pace.length-clean.length>=2)shift=-1;
    else if(clean.length===windowSize){
      const average=clean.reduce((total,n)=>total+n,0)/windowSize;
      shift=average<9500?1:average>11500?-1:0;
    }
    reviewGap=Math.min(reviewMaxGap,reviewGap+1);
  }
  const target=bands[Math.max(0,Math.min(bands.length-1,at+shift))];
  if(band<2||target<2)reviewGap=0;
  if(shift)pace=[];
  // Brief easier items are a change of pace, not evidence for the next band.
  const canReview=reviewFrom===undefined&&target>=2&&target===band&&reviewGap>=reviewMinGap;
  const lower=canReview?bands.filter(i=>i<=1&&i<target):[];
  const review=lower.length>0&&(reviewGap>=reviewMaxGap||random()<1/3);
  const selected=review?lower[Math.floor(random()*lower.length)]:target;
  const prompt=pick(groups,selected,state,random);
  if(!prompt)return {state,kind:'ignore'};
  const next=enterPrompt({...regular,pace,reviewGap:review?0:reviewGap,...(review?{reviewFrom:target}:{})},prompt);
  return {state:next,kind:'correct',ms,misses,shift:Math.sign(target-band)};
}
