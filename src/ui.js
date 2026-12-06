// No custom button paint in screens: choose an explicit semantic variant.
export const buttonVariants=['primary','secondary','tonal','quiet','word','tile','card','brand'];
export const buttonModifiers=['compact','large','icon','block','reading','start','raised','nowrap','square'];

export function buttonClass(variant,...modifiers) {
  if(!buttonVariants.includes(variant))throw new Error('Variante UI no registrada: '+variant);
  if(modifiers.some(name=>!buttonModifiers.includes(name)))throw new Error('Modificador UI no registrado: '+modifiers.join(', '));
  return ['ui-button','ui-button--'+variant,...modifiers.map(name=>'ui-button--'+name)].join(' ');
}

const escapeLabel=text=>String(text).replace(/[&<>"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
export function phaseTrack(labels,current,name='Pasos') {
  return '<ol class="ui-phase-track" role="list" aria-label="'+escapeLabel(name)+'">'+labels.map((label,i)=>
    '<li'+(i===current?' aria-current="step"':'')+'>'+escapeLabel(label)+'</li>').join('')+'</ol>';
}
