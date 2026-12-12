import {lanternReadAloud, elfReadAloud, pizzaReadAloud, forestReadAloud} from './family-adventure-text.js';
import {characterDefaults,characterResolver} from './character-names.js';

const branch={lantern:lanternReadAloud,elves:elfReadAloud,'elves-short':elfReadAloud};
export const familyBookAvailable=entry=>Boolean(entry&&(entry.readAloud||branch[entry.id]||entry.id==='pizza'||entry.id==='bosque-cancion'));

export function familyBookPages(entry,route,cast) {
  if(entry.kind==='illustrated')return entry.chapters.map(scene=>({id:scene.id,scene,text:entry.readAloud[scene.id],sharedLine:entry.sharedLines?.[scene.id]}));
  if(entry.kind==='read-along')return entry.chapters.map(scene=>({id:scene.id,art:'forest-'+scene.scene,
    text:forestReadAloud[scene.id]??scene.turns.map(([,narration])=>narration).join('\n\n')}));
  if(entry.kind==='branch'){
    const resolve=characterResolver(cast,characterDefaults(Object.values(entry.story.nodes)));
    return route.chapters.map(id=>({id,art:entry.family==='elfos'?'elf-'+id:'lantern-'+id,text:resolve(branch[entry.id][id])}));
  }
  if(entry.kind==='recipe'){
    const resolve=characterResolver(cast,{A:'Sol',B:'Leo',C:'Ariel'});
    return pizzaReadAloud.map((text,i)=>({id:String(i+1),art:'pizza-'+(i+1),
      text:resolve(text.replaceAll('{{forma}}',route.shape==='heart'?'con forma de corazón':'redonda')
        .replaceAll('{{ingrediente}}',route.topping==='olive'?'aceitunas':'champiñones'))}));
  }
  return [];
}
