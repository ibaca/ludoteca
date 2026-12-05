export const castPresets={
  original:{label:'Nombres de cada cuento',names:[]},
  classic:{label:'Clásicos',names:['Elena','Tomás','Inés']},
  modern:{label:'Modernos',names:['Vega','Gael','Noa']},
  custom:{label:'Mi lista',names:[]}
};
export const slots=['A','B','C'];
export const normalizeName=value=>Array.from(String(value??'').normalize('NFC').trim().replace(/\s+/gu,' ')).slice(0,24).join('').trim();
export const validName=value=>value===''||/^\p{L}[\p{L}\p{M}]*(?:[ ’'\-]\p{L}[\p{L}\p{M}]*)*$/u.test(value);
const normalizedKey=value=>value.toLocaleLowerCase('es');
export function normalizeCast(value) {
  const mode=Object.hasOwn(castPresets,value?.mode)?value.mode:'original';
  const occupied=new Set();
  const names=slots.map((_,i)=>{
    const name=normalizeName(value?.names?.[i]);
    const key=normalizedKey(name);
    if(!name||!validName(name)||occupied.has(key))return '';
    occupied.add(key);return name;
  });
  return {mode,names};
}
const token=/\{\{([ABC]):([^{}]+)\}\}/gu;
export function characterResolver(value,defaults={}) {
  const cast=normalizeCast(value);
  const input=cast.mode==='custom'?cast.names:castPresets[cast.mode].names;
  const occupied=new Set(input.filter(Boolean).map(normalizedKey));
  const picks=Object.fromEntries(slots.map((slot,i)=>{
    const original=defaults[slot];
    const unique=original&&!occupied.has(normalizedKey(original))?original:
      ['Alex','Mar','Sam','Dani','Paz','Cris'].find(n=>!occupied.has(normalizedKey(n)));
    const chosen=input[i]||(original?unique:undefined);
    if(chosen)occupied.add(normalizedKey(chosen));
    return [slot,chosen];
  }));
  return text=>String(text).replace(token,(_,slot,fallback)=>picks[slot]??fallback);
}
const fields=['title','text','body','question','correct','hint','reveal','ending'];
export function characterDefaults(records) {
  const defaults={};
  for(const record of records)for(const text of [...fields.map(key=>record[key]),...(record.answers??[]),...(record.choices??[]).map(choice=>choice[2])]) {
    if(typeof text!=='string')continue;
    for(const entry of text.matchAll(token))defaults[entry[1]]??=entry[2];
  }
  return defaults;
}
export function localizeCharacters(record,resolve) {
  const out={...record};
  for(const key of fields)if(typeof out[key]==='string')out[key]=resolve(out[key]);
  if(out.answers)out.answers=out.answers.map(resolve);
  if(out.choices)out.choices=out.choices.map(([id,icon,label])=>[id,icon,resolve(label)]);
  return out;
}
export function personalizeExercise(record,cast) {
  const out=localizeCharacters(record,characterResolver(cast,characterDefaults([record])));
  // Make both the labels and the source of truth unambiguous after replacing names.
  if(new Set(out.answers.map(normalizedKey)).size!==out.answers.length) {
    return localizeCharacters(record,characterResolver(undefined,characterDefaults([record])));
  }
  return out;
}
export function privateCharacterWords(value) {
  const {mode,names}=normalizeCast(value);
  return new Set(mode==='custom'?names.flatMap(name=>
    (name.match(/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu)??[]).map(normalizedKey)):[]);
}
export function publicBackup(profile) {
  const {cast,...backup}=profile;
  return backup;
}
