// No custom button paint in screens: choose an explicit semantic variant.
export const buttonVariants=['primary','secondary','tonal','quiet','word','tile','card','brand'];
export const buttonModifiers=['compact','large','icon','block','reading','start','raised','nowrap','square','unbroken','photo'];

export function buttonClass(variant,...modifiers) {
  if(!buttonVariants.includes(variant))throw new Error('Variante UI no registrada: '+variant);
  if(modifiers.some(name=>!buttonModifiers.includes(name)))throw new Error('Modificador UI no registrado: '+modifiers.join(', '));
  return ['ui-button','ui-button--'+variant,...modifiers.map(name=>'ui-button--'+name)].join(' ');
}

export const escapeHtml=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function phaseTrack(labels,current,name='Pasos') {
  return '<ol class="ui-phase-track" role="list" aria-label="'+escapeHtml(name)+'">'+labels.map((label,i)=>
    '<li'+(i===current?' aria-current="step"':'')+'>'+escapeHtml(label)+'</li>').join('')+'</ol>';
}

export function sessionActions(actions) {
  return '<div class="ui-session-actions">'+actions.map(({id,label,variant='secondary',name,disabled})=>
    '<button class="'+buttonClass(variant,'large','block')+'" id="'+escapeHtml(id)+'" type="button"'+
    (name?' aria-label="'+escapeHtml(name)+'"':'')+(disabled?' disabled':'')+'>'+escapeHtml(label)+'</button>').join('')+'</div>';
}

export function confirmAction(root,{id,title,note,label,value},onAccept,onDismiss=()=>{}) {
  if(root.querySelector('#'+id+'-dialog'))return;
  const dialog=root.ownerDocument.createElement('dialog');
  dialog.className='ui-confirm';
  dialog.id=id+'-dialog';
  dialog.setAttribute('aria-labelledby',id+'-title');
  dialog.setAttribute('aria-describedby',id+'-note');
  dialog.innerHTML='<h2 id="'+id+'-title">'+escapeHtml(title)+'</h2>'+
    '<p id="'+id+'-note">'+escapeHtml(note)+'</p>'+
    '<form method="dialog" class="ui-session-actions">'+
    '<button class="'+buttonClass('secondary','large','block')+'" value="cancel" autofocus>Cancelar</button>'+
    '<button class="'+buttonClass('primary','large','block')+'" value="'+escapeHtml(value)+'">'+escapeHtml(label)+'</button></form>';
  dialog.addEventListener('close',()=>{
    const accepted=dialog.returnValue===value;
    dialog.remove();
    if(accepted)onAccept();
    else onDismiss();
  },{once:true});
  root.append(dialog);
  dialog.showModal();
}
export function confirmRestart(root,onRestart,onDismiss=()=>{}) {
  confirmAction(root,{id:'restart',title:'¿Empezar de nuevo?',
    note:'Volverás al primer paso de esta partida. Tus marcas, estrellas y estadísticas se conservan.',
    label:'Empezar de nuevo',value:'restart'},onRestart,onDismiss);
}
