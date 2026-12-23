import {canRestartDictation,resetDictation} from './dictation.js';
import {illustratedStoryVersion} from './illustrated-state.js';
import {canRestartSpeed,resetSpeed} from './speed-game.js';

// Only touch the checkpoint for the requested session. Reports and preferences
// live outside this table. Planning is read-only; the caller confirms before commit.
export function planRestart(entry,profile,{key,route}={}) {
  if(!entry||!profile)return null;
  switch(entry.kind){
    case 'branch':
      if(route)return profile.branchPreviews?.[entry.id]?.route===route.id
        ?()=>{delete profile.branchPreviews[entry.id];}:null;
      break;
    case 'recipe':
      if(route)return profile.pizzaPreview?.route===route.id?()=>{delete profile.pizzaPreview;}:null;
      break;
    case 'curiosity':
    case 'illustrated':
      if(Number(profile[entry.saveKey]?.version)>illustratedStoryVersion)return null;
      break;
    case 'read-along':
      if(Number(profile[entry.saveKey]?.version)>1)return null;
      break;
    case 'word-build':
      return !(Number(profile.wordBuilding?.version)>1)
        ?()=>{delete profile.wordBuilding;}:null;
    case 'trace':
      return profile.tracePlace?.key?()=>{profile.tracePlace={key:profile.tracePlace.key,phase:0,guide:false};}:null;
    case 'dictation':
      return canRestartDictation(entry,profile,key)?()=>resetDictation(entry,profile,key):null;
    case 'speed-read':
      return canRestartSpeed(entry,profile,key)?()=>resetSpeed(entry,profile,key):null;
    default:
      return null;
  }
  return profile[entry.saveKey]?()=>{delete profile[entry.saveKey];}:null;
}
