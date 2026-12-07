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

export function sessionActions(actions) {
  return '<div class="ui-session-actions">'+actions.map(({id,label,variant='secondary',name,disabled})=>
    '<button class="'+buttonClass(variant,'large','block')+'" id="'+escapeLabel(id)+'" type="button"'+
    (name?' aria-label="'+escapeLabel(name)+'"':'')+(disabled?' disabled':'')+'>'+escapeLabel(label)+'</button>').join('')+'</div>';
}

export function confirmRestart(root,onRestart,onDismiss=()=>{}) {
  if(root.querySelector('#restart-dialog'))return;
  const dialog=root.ownerDocument.createElement('dialog');
  dialog.className='ui-confirm';
  dialog.id='restart-dialog';
  dialog.setAttribute('aria-labelledby','restart-title');
  dialog.setAttribute('aria-describedby','restart-note');
  dialog.innerHTML='<h2 id="restart-title">¿Empezar de nuevo?</h2>'+
    '<p id="restart-note">Volverás al primer paso de esta partida. Tus marcas, estrellas y estadísticas se conservan.</p>'+
    '<form method="dialog" class="ui-session-actions">'+
    '<button class="'+buttonClass('secondary','large','block')+'" value="cancel" autofocus>Cancelar</button>'+
    '<button class="'+buttonClass('primary','large','block')+'" value="restart">Empezar de nuevo</button></form>';
  dialog.addEventListener('close',()=>{
    const accepted=dialog.returnValue==='restart';
    dialog.remove();
    if(accepted)onRestart();
    else onDismiss();
  },{once:true});
  root.append(dialog);
  dialog.showModal();
}
