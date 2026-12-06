export const levelLabels=['','Primeras frases','Lecturas breves','Pequeñas historias'];
export function readingLevelBadge(level) {
  return [1,2,3].includes(level)?'<span class="reading-level-badge" title="'+levelLabels[level]+'">Nivel '+level+'</span>':'';
}

export function readingRunMeta(label,level) {
  return '<div class="reading-run-meta">'+label+readingLevelBadge(level)+'</div>';
}
