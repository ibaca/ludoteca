import {initial} from './engine.js?v=3';

export const key='ludoteca-profiles-v2';
export const avatars=['🦊','🐱','🦄','🐸','🦉','🐼'];
export const cleanName=name=>String(name ?? '').trim().replace(/\s+/g,' ').slice(0,24);
export function createProfile(id,name,avatar=avatars[0]) {
  return {id,name:cleanName(name),avatar:avatars.includes(avatar)?avatar:avatars[0],
    model:initial(),events:[],settings:{maxWords:100,avoid:''}};
}
export function readProfiles(storage) {
  function read(k){try{return JSON.parse(storage.getItem(k))}catch{return null}}
  const saved=read(key);
  if(saved?.version===2&&Array.isArray(saved.profiles))return saved;
  const legacy=read('ludoteca-v1');
  return {version:2,profiles:legacy?.version===1?[{
    ...createProfile('legacy','Mi perfil'),
    model:legacy.model??initial(),events:legacy.events??[],settings:legacy.settings??{maxWords:100,avoid:''}
  }]:[]};
}
