import {buttonClass,escapeHtml as esc} from './ui.js';

export function storyImage(entry,page,lazy=false) {
  return '<img class="illustrated-art" src="./art/'+esc(entry.id)+'/'+esc(page.image)+'.webp" width="'+(entry.artWidth??510)+
    '" height="'+(page.artHeight??entry.artHeight??510)+'" alt="'+esc(page.alt)+'"'+(lazy?' loading="lazy"':'')+'>';
}

export function storyPagesBar(title,level,total,index,read,done) {
  const cue=done?'Fin · '+total+' páginas':'Página '+(index+1)+' de '+total;
  const segments=Array.from({length:total},(_,i)=>'<span class="ui-page-segment'+
    (read.includes(i)?' is-read':'')+(!done&&i===index?' is-current':'')+'">'+(i+1)+'</span>').join('');
  return '<div class="ui-page-heading"><h2 class="ui-focus-target" tabindex="-1" id="illustrated-book" title="'+esc(title)+'">'+esc(title)+
    '</h2><span class="reading-level-badge" title="Nivel '+level+'"><span aria-hidden="true">L'+level+
    '</span><span class="sr-only">Nivel '+level+'</span></span></div>'+
    '<button class="'+buttonClass('quiet','block')+' ui-page-progress" id="illustrated-pages" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="'+
    cue+'. Elegir página"><span class="ui-page-progress-row" aria-hidden="true"><span class="ui-page-track">'+segments+'</span><span class="ui-page-chevron">⌄</span></span></button>';
}

export function openStoryPages(root,entry,{index,done,read,onPage,onDismiss}) {
  const doc=root.ownerDocument,opener=root.querySelector('#illustrated-pages');
  const dialog=doc.createElement('dialog');
  dialog.className='ui-confirm ui-page-dialog';
  dialog.setAttribute('aria-labelledby','story-pages-title');
  let chosen=null;
  const tiles=()=>'<div class="ui-page-grid">'+entry.chapters.map((_,i)=>
    '<button type="button" class="'+buttonClass(!done&&i===index?'primary':'secondary','square')+'" data-story-page="'+i+
    '" aria-label="Página '+(i+1)+(read.includes(i)?', leída':'')+'"'+(!done&&i===index?' aria-current="page"':'')+'>'+(i+1)+'</button>').join('')+'</div>';
  const fullBook=()=>'<div class="ui-page-book">'+entry.chapters.map((page,i)=>
    '<section><h3>Página '+(i+1)+'</h3>'+storyImage(entry,page,true)+'<p>'+esc(page.text)+'</p><p><strong>'+
    esc(page.question)+'</strong><br>Respuesta: '+esc(page.options[page.correct])+'</p></section>').join('')+'</div>';
  const pageFocus=()=>dialog.querySelector('[aria-current="page"]')??dialog.querySelector('[data-story-page]');
  function draw(review=false) {
    dialog.innerHTML='<div class="ui-page-dialog-heading"><h2 id="story-pages-title" tabindex="-1" class="ui-focus-target">'+
      (review?esc(entry.title):'Elige una página')+'</h2><button class="'+buttonClass('quiet','compact','nowrap')+'" id="story-pages-close" type="button">Cerrar</button></div>'+
      (review?'<p class="ui-page-note">Vista para familias. No cambia la partida.</p><button class="'+buttonClass('secondary','compact')+
        '" id="story-pages-toggle" type="button">Volver a las páginas</button>'+fullBook():
        tiles()+'<button class="'+buttonClass('secondary','block')+'" id="story-pages-toggle" type="button">Para familias: ver el cuento entero</button>');
    dialog.querySelector('#story-pages-close').onclick=()=>dialog.close();
    dialog.querySelector('#story-pages-toggle').onclick=()=>draw(!review);
    dialog.querySelectorAll('[data-story-page]').forEach(control=>control.onclick=()=>{
      chosen=Number(control.dataset.storyPage);
      dialog.close();
    });
    if(dialog.open){
      dialog.scrollTop=0;
      (review?dialog.querySelector('#story-pages-title'):pageFocus())?.focus({preventScroll:true});
    }
  }
  draw();
  root.append(dialog);
  opener.setAttribute('aria-expanded','true');
  dialog.addEventListener('close',()=>{
    dialog.remove();
    opener.setAttribute('aria-expanded','false');
    if(!opener.isConnected)return;
    if(chosen===null){onDismiss();opener.focus({preventScroll:true});}
    else onPage(chosen);
  },{once:true});
  dialog.showModal();
  pageFocus()?.focus({preventScroll:true});
  return ()=>dialog.remove();
}
