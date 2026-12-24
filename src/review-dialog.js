import {buttonClass,escapeHtml as esc} from './ui.js';

// A review is an auxiliary dialog, not a game. The caller owns its content,
// selection rules and (where relevant) pausing the reading clock.
export const reviewNote=()=>'<p class="ui-page-note">Vista para familias. No cambia la partida.</p>';

export function reviewButton({id,label,icon,iconOnly=false}){
  return '<button type="button" class="'+(iconOnly?buttonClass('quiet','icon'):buttonClass('secondary'))+
    '" id="'+esc(id)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" aria-haspopup="dialog" aria-expanded="false">'+
    (icon?'<span aria-hidden="true">'+esc(icon)+'</span>':'')+(iconOnly?'':(icon?' ':'')+esc(label))+'</button>';
}

export function reviewDialog(root,opener,{titleId,closeId,onClose=()=>{}}){
  const dialog=root.ownerDocument.createElement('dialog');
  dialog.className='ui-confirm ui-page-dialog';
  dialog.setAttribute('aria-labelledby',titleId);
  let disposed=false,focusTarget;
  function focus(){
    (focusTarget?.()??dialog.querySelector('#'+titleId))?.focus({preventScroll:true});
  }
  function draw(title,body,findFocus){
    focusTarget=findFocus;
    dialog.innerHTML='<div class="ui-page-dialog-heading"><h2 id="'+esc(titleId)+'" tabindex="-1" class="ui-focus-target">'+
      esc(title)+'</h2><button type="button" class="'+buttonClass('quiet','compact','nowrap')+
      '" id="'+esc(closeId)+'">Cerrar</button></div>'+body;
    dialog.querySelector('#'+closeId).onclick=()=>dialog.close();
    if(dialog.open){dialog.scrollTop=0;focus();}
  }
  function open(){
    root.append(dialog);
    opener.setAttribute('aria-expanded','true');
    dialog.showModal();
    focus();
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    dialog.remove();
    opener.setAttribute('aria-expanded','false');
  }
  dialog.addEventListener('close',()=>{
    if(disposed)return;
    dispose();
    if(!opener.isConnected)return;
    onClose();
    if(opener.isConnected)opener.focus({preventScroll:true});
  },{once:true});
  return {dialog,draw,open,dispose};
}
