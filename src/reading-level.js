import {reviewButton} from './review-dialog.js';
import {escapeHtml} from './ui.js';

export const readingLevels=[
  {id:1,label:'Primeras frases',minAttempts:0,minAccuracy:0},
  {id:2,label:'Lecturas breves',minAttempts:4,minAccuracy:.75},
  {id:3,label:'Pequeñas historias',minAttempts:8,minAccuracy:.85}
];
export const levelLabels=Object.fromEntries(readingLevels.map(({id,label})=>[id,label]));
export function readingLevelBadge(level) {
  return typeof level==='number'&&Object.hasOwn(levelLabels,level)?'<span class="reading-level-badge" title="'+levelLabels[level]+'">Nivel '+level+'</span>':'';
}
export function readingRunHeader(title,level,{id,icon,review}={}) {
  const name=escapeHtml(title);
  return '<div class="ui-reading-heading"><h2 class="ui-focus-target" tabindex="-1"'+(id?' id="'+escapeHtml(id)+'"':'')+
    ' title="'+name+'">'+(icon?'<span aria-hidden="true">'+escapeHtml(icon)+'</span> ':'')+name+'</h2>'+readingLevelBadge(level)+(review?reviewButton({...review,iconOnly:true}):'')+'</div>';
}
