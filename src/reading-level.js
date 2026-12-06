export const readingLevels=[
  {id:1,label:'Primeras frases',minAttempts:0,minAccuracy:0},
  {id:2,label:'Lecturas breves',minAttempts:4,minAccuracy:.75},
  {id:3,label:'Pequeñas historias',minAttempts:8,minAccuracy:.85}
];
export const levelLabels=Object.fromEntries(readingLevels.map(({id,label})=>[id,label]));
export function readingLevelBadge(level) {
  return typeof level==='number'&&Object.hasOwn(levelLabels,level)?'<span class="reading-level-badge" title="'+levelLabels[level]+'">Nivel '+level+'</span>':'';
}
export function readingRunMeta(label,level) {
  return '<div class="reading-run-meta">'+label+readingLevelBadge(level)+'</div>';
}
