import {buttonClass,escapeHtml as esc} from './ui.js';

// A review is an auxiliary dialog, not a game. The caller owns its content,
// selection rules and (where relevant) pausing the reading clock.
export const reviewNote=()=>'<p class="ui-page-note">Vista para familias. No cambia la partida.</p>';

export function reviewButton({id,label,icon,iconOnly=false,page=false}){
  return '<button type="button" class="'+(iconOnly?buttonClass('quiet','icon'):buttonClass('secondary'))+
    '" id="'+esc(id)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'"'+(page?'':' aria-haspopup="dialog" aria-expanded="false"')+'>'+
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

// A full-screen auxiliary review may park the existing view so its reading
// checkpoint, timers and scroll position survive an ordinary Back operation.
export const reviewPageMarkup=(title,body,{titleId='review-page-title',backId='review-page-back'}={})=>
  '<section class="ui-review-page" aria-labelledby="'+esc(titleId)+'"><div class="ui-review-page-heading"><button type="button" class="'+
  buttonClass('quiet','compact','nowrap')+'" id="'+esc(backId)+'">‹ Volver</button><h2 id="'+esc(titleId)+'" tabindex="-1" class="ui-focus-target">'+
  esc(title)+'</h2></div>'+body+'</section>';
let activeReviewPage;
export function openReviewPage(root,opener,{path,title,body,titleId,backId,onDismiss=()=>{}}){
  const origin=location.hash,profileId=history.state?.profileId,scrollY=window.scrollY;
  const prior=[...root.children],classes=['reader-page','home-page'].filter(c=>root.classList.contains(c));
  const host=root.ownerDocument.createElement('div');host.innerHTML=reviewPageMarkup(title,body,{titleId,backId});
  const page=host.firstElementChild;
  for(const node of prior)node.classList.add('ui-review-parked');
  root.classList.remove(...classes);root.append(page);
  history.pushState({...history.state,reviewOrigin:origin},'','#'+path);
  page.querySelector('button').onclick=event=>{event.currentTarget.disabled=true;history.back();};
  window.scrollTo(0,0);page.querySelector('h2').focus({preventScroll:true});
  let disposed=false;
  function dispose(){
    if(disposed)return;disposed=true;page.remove();
    for(const node of prior)node.classList.remove('ui-review-parked');
    root.classList.add(...classes);
    if(activeReviewPage?.dispose===dispose)activeReviewPage=undefined;
  }
  function close(){dispose();window.scrollTo(0,scrollY);onDismiss();if(opener.isConnected)opener.focus({preventScroll:true});}
  activeReviewPage={origin,profileId,dispose,close};return dispose;
}
export function restoreReviewPage(){
  if(!activeReviewPage)return false;
  const page=activeReviewPage;
  if(location.hash===page.origin&&history.state?.profileId===page.profileId){page.close();return true;}
  page.dispose();return false;
}
