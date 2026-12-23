import {createProfile,key as legacyProfileKey} from './profiles.js';

import {applySpeedRemovals} from './speed-history-removal.js';

export {legacyProfileKey};
export const storageKey='ludoteca-profiles-v3';
export const backupKey='ludoteca-profiles-v3-backup';
const legacyKey='ludoteca-v1';
const recoveryKey='ludoteca-profiles-v3-unreadable';
const version=3;

const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const empty=()=>({version,revision:0,profiles:[]});
function parse(raw){
  if(raw==null)return null;
  try {return JSON.parse(raw);} catch {return null;}
}
function safeProfiles(value){
  if(!Array.isArray(value))return false;
  const ids=new Set();
  for(const p of value){
    if(!isObject(p)||typeof p.id!=='string'||!p.id||ids.has(p.id)||
      (p.events!==undefined&&!Array.isArray(p.events)))return false;
    ids.add(p.id);
  }
  return true;
}
function normalizeProfile(profile){
  const defaults=createProfile(profile.id,profile.name);
  const model=isObject(profile.model)?profile.model:{};
  return {...defaults,...profile,
    model:{...model,...Object.fromEntries(Object.entries(defaults.model).map(([skill,fields])=>
      [skill,{...fields,...(isObject(model[skill])?model[skill]:{})}]))},
    settings:{...defaults.settings,...(isObject(profile.settings)?profile.settings:{})}};
}
function normalize(value,expected){
  if(value?.version!==expected||!safeProfiles(value.profiles))return null;
  return {...value,version,revision:expected===version&&Number.isSafeInteger(value.revision)?value.revision:0,
    profiles:value.profiles.map(normalizeProfile)};
}
function readLegacy(raw){
  const value=parse(raw);
  if(!isObject(value)||value.version!==1||(value.events!==undefined&&!Array.isArray(value.events)))return null;
  const {version:_old,...fields}=value;
  return {...empty(),activeProfile:'legacy',profiles:[normalizeProfile({...fields,id:'legacy',name:fields.name??'Mi perfil'})]};
}

function inspect(storage){
  const raw=storage.getItem(storageKey);
  const candidate=parse(raw);
  const current=normalize(candidate,version);
  const backup=normalize(parse(storage.getItem(backupKey)),version);
  if(current?.profiles.length)return {raw,current,source:'v3'};
  const previousRaw=storage.getItem(legacyProfileKey),legacyRaw=storage.getItem(legacyKey);
  const previous=normalize(parse(previousRaw),2);
  const legacy=readLegacy(legacyRaw);
  const options=[[backup,'backup'],[previous,'v2'],[legacy,'v1'],[current,'v3']];
  const [fallback,source]=options.find(([value])=>value?.profiles.length)??options.find(([value])=>value)??[empty(),'empty'];
  const unknownVersion=Number.isFinite(candidate?.version)&&candidate.version>version;
  const cannotRead=(raw!=null&&!current)||(previousRaw!=null&&!previous)||(legacyRaw!=null&&!legacy);
  return {raw,current,fallback,source,readOnly:unknownVersion||(!fallback.profiles.length&&cannotRead)};
}

function patchFields(base={},local={},remote={},policy=(_key,_from,to)=>to){
  const result={...remote};
  for(const key of new Set([...Object.keys(base),...Object.keys(local)])){
    if(same(base[key],local[key]))continue;
    if(local[key]===undefined)delete result[key];
    else Object.defineProperty(result,key,{value:policy(key,base[key],local[key],remote[key]),enumerable:true,writable:true,configurable:true});
  }
  return result;
}
function addCounters(base,local,remote){
  if(typeof local==='number'&&(typeof base==='number'||base===undefined)&&local>=(base??0)){
    return (typeof remote==='number'?remote:(base??0))+local-(base??0);
  }
  if(isObject(local))return patchFields(base??{},local,remote??{},(_key,from,to,other)=>addCounters(from,to,other));
  return local;
}
function mergeCheckpoint(from,to,other){
  if(!isObject(from)||!isObject(to)||!isObject(other))return to;
  const {scroll:_a,...baseState}=from,{scroll:_b,...localState}=to,{scroll:_c,...savedState}=other;
  if(same(baseState,localState)){
    // Closing a tab must not make an older step current by saving just scroll.
    if(!same(baseState,savedState))return other;
    return {...other,scroll:to.scroll};
  }
  return to;
}
function mergeProfile(base,local,remote){
  const removed={...remote.speedRemoved,...local.speedRemoved};
  if(Object.keys(removed).length){
    // Compare after exclusions. Removing an old result in this tab must not
    // overwrite a newer completed or in-progress result from another tab.
    base=applySpeedRemovals({...base,events:base.events??[],speedRemoved:removed});
    local=applySpeedRemovals({...local,speedRemoved:removed});
    remote=applySpeedRemovals({...remote,speedRemoved:removed});
  }
  return patchFields(base,local,remote,(key,from,to,other)=>{
    if(key==='readingAdjustments'){
      const merged=patchFields(from??{},to,other??{});
      for(const [id,value] of [...Object.entries(other??{}),...Object.entries(to??{})])if(value==='removed')merged[id]='removed';
      return merged;
    }
    if(key==='events'){
      const original=from??[];
      return original.every((event,index)=>same(event,to[index]))?
        [...(other??original),...to.slice(original.length)]:(other??original);
    }
    if(key==='model'||key==='playTime')return addCounters(from,to,other);
    if(key==='speedBests')return patchFields(from??{},to,other??{},(_key,_from,b,c)=>!c||b.mean<c.mean?b:c);
    if(key==='traceStars')return patchFields(from??{},to,other??{},(_key,_from,b,c)=>Math.max(b,c??0));
    if(key==='readingGames')return patchFields(from??{},to,other??{},(_key,a,b,c)=>mergeCheckpoint(a,b,c));
    if(['reading','settings','openRoute','branchPreviews','dictationRuns','dictationOptions','storyArtStyles','speedRuns','speedResults','speedRoundLengths'].includes(key))return patchFields(from??{},to,other??{});
    return to;
  });
}
function mergeHousehold(base,local,remote){
  const profiles=new Map(remote.profiles.map(p=>[p.id,p]));
  for(const p of local.profiles){
    const from=base.profiles.find(before=>before.id===p.id);
    if(from&&same(from,p))continue;
    const saved=profiles.get(p.id);
    profiles.set(p.id,saved?mergeProfile(from??{},p,saved):p);
  }
  const {profiles:_b,revision:_br,...baseMeta}=base,{profiles:_l,revision:_lr,...localMeta}=local;
  return {...patchFields(baseMeta,localMeta,remote),version,revision:remote.revision+1,profiles:[...profiles.values()]};
}

export function openProfileStore(storage){
  const status={source:'empty',readOnly:false,recovered:false};
  let found;
  try {found=inspect(storage);} catch {status.readOnly=true;}
  const household=copy(found?.current?.profiles.length?found.current:(found?.fallback??empty()));
  let base=copy(household);
  status.source=found?.source??'unavailable';
  status.readOnly||=found?.readOnly===true;
  status.recovered=Boolean(household.profiles.length&&(status.source==='backup'||(found?.raw!=null&&status.source!=='v3')));

  function write(snapshot,latest){
    if(latest.raw!=null&&!latest.current){
      if(storage.getItem(recoveryKey)==null)storage.setItem(recoveryKey,latest.raw);
    } else if(latest.current?.profiles.length&&latest.raw!=null){
      storage.setItem(backupKey,latest.raw);
    }
    storage.setItem(storageKey,JSON.stringify(snapshot));
  }
  // Promote an existing valid generation at the new key; never overwrite former
  // versions, and never write an empty snapshot just to open the app.
  if(household.profiles.length&&!found?.current?.profiles.length&&!status.readOnly){
    try {write(household,found);}
    catch {status.readOnly=true;}
  }
  function save() {
    if(status.readOnly)return false;
    try {
      const local=copy(household);
      if(same(base,local))return true;
      const latest=inspect(storage);
      if(latest.readOnly){status.readOnly=true;return false;}
      const remote=latest.current?.profiles.length?(latest.current):(latest.fallback??latest.current??empty());
      const next=mergeHousehold(base,local,remote);
      write(next,latest);
      base=local;return true;
    } catch {return false;}
  }
  return {household,save,status};
}
