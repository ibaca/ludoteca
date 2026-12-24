import {readingCourseReference} from './reading-reference.js';
import {globalReadingModes} from './global-reading.js';
import {readingPaceUnits} from './reading-pace.js';

const key=id=>'ludoteca-evolution-preferences-v1:'+id;
function validPreferences(value){
  return {
    mode:Object.hasOwn(globalReadingModes,value?.mode)?value.mode:'all',
    days:[0,7,14,30].includes(value?.days)?value.days:14,
    metric:Object.hasOwn(readingPaceUnits,value?.metric)?value.metric:'wpm',
    readingOnly:value?.readingOnly===true,
    referenceGrade:readingCourseReference(value?.referenceGrade)?value.referenceGrade:0
  };
}
export function loadEvolutionPreferences(storage,id){
  try{return validPreferences(JSON.parse(storage?.getItem(key(id))??'null'));}
  catch{return validPreferences();}
}
export function saveEvolutionPreferences(storage,id,preferences){
  try{storage?.setItem(key(id),JSON.stringify(validPreferences(preferences)));}
  catch{/* A blocked browser still keeps the selection during this visit. */}
}
