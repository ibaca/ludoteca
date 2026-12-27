import {reviewDialog,reviewNote} from './review-dialog.js';
import {artAsset} from './art-assets.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
import {readingRunHeader} from './reading-level.js';
import {storyBackground} from './story-backgrounds.js';
import {storyBackgroundMarkup} from './story-background-view.js';

export function storyArtStyle(entry,id) {
  return entry.artStyles?.find(style=>style.id===id)??entry.artStyles?.[0];
}

export function storyArt(entry,page,styleId) {
  const style=storyArtStyle(entry,styleId);
  return {src:artAsset('./art/'+entry.id+'/'+(style?style.id+'/':'')+page.image+'.webp'),width:entry.artWidth??510,
    height:style?.heights?.[page.image]??page.artHeight??entry.artHeight??510};
}

export function storyImage(entry,page,{lazy=false,style}={}) {
  const {src,width,height}=storyArt(entry,page,style);
  return '<img class="illustrated-art" src="'+esc(src)+'" width="'+width+
    '" height="'+height+'" alt="'+esc(page.alt)+'"'+(page.artTone?' data-art-tone="'+esc(page.artTone)+'"':'')+(lazy?' loading="lazy"':'')+'>';
}

export function pageProgress({id,total,index,read,done,label='Página',choose='Elegir página'}) {
  const cue=done?'Fin · '+total+' '+label.toLocaleLowerCase('es')+'s':label+' '+(index+1)+' de '+total;
  const segments=Array.from({length:total},(_,i)=>'<span class="ui-page-segment'+
    (read.includes(i)?' is-read':'')+(!done&&i===index?' is-current':'')+'">'+(i+1)+'</span>').join('');
  return '<button class="'+buttonClass('quiet','block')+' ui-page-progress" id="'+esc(id)+'" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="'+
    esc(cue+'. '+choose)+'"><span class="ui-page-track" aria-hidden="true">'+segments+'</span></button>';
}

export function pageGrid({total,index,read,done,attribute,label,readLabel,canVisit=()=>true}) {
  return '<div class="ui-page-grid">'+Array.from({length:total},(_,i)=>
    '<button type="button" class="'+buttonClass(!done&&i===index?'primary':'secondary','square')+'" '+attribute+'="'+i+
    '" aria-label="'+esc(label+' '+(i+1)+(read.includes(i)?', '+readLabel:''))+'"'+(!done&&i===index?' aria-current="page"':'')+(canVisit(i)?'':' disabled')+'>'+(i+1)+'</button>').join('')+'</div>';
}

export function storyPagesBar(title,level,total,index,read,done) {
  return readingRunHeader(title,level,{id:'illustrated-book'})+
    pageProgress({id:'illustrated-pages',total,index,read,done});
}

export function illustratedReviewMarkup(entry,pages,{style,heading=(_page,i)=>'Página '+(i+1),source=false,metadata,compact=false}={}){
  return '<div class="ui-page-book'+(compact?' ui-review-list':'')+'">'+pages.map((page,i)=>{
    const title=esc(heading(page,i)),meta=metadata?esc(metadata(page)):'';
    const body=storyImage(entry,page,{lazy:true,style})+'<p>'+esc(page.text)+'</p>'+
      '<p><strong>'+esc(page.question)+'</strong><br>Respuesta: '+esc(page.options[page.correct])+'</p>'+
      (source&&page.source?'<p><a href="'+esc(page.source)+'" target="_blank" rel="noopener noreferrer">Fuente</a> · Imagen ilustrativa generada</p>':'');
    return compact?'<details class="ui-review-entry"><summary><strong>'+title+'</strong>'+(meta?'<small>'+meta+'</small>':'')+'</summary><section>'+body+'</section></details>':
      '<section><h3>'+title+'</h3>'+(meta?'<p class="muted">'+meta+'</p>':'')+body+'</section>';
  }).join('')+'</div>';
}

export function openStoryPages(root,entry,{index,done,read,style,canVisit,onStyle,onPage,onDismiss,onReadAloud}) {
  const opener=root.querySelector('#illustrated-pages');
  const fiche=storyBackground(entry);
  let returnView='review';
  let chosen=null,openReader=false,artStyle=storyArtStyle(entry,style)?.id;
  const modal=reviewDialog(root,opener,{titleId:'story-pages-title',closeId:'story-pages-close',onClose:()=>{
    if(openReader){onReadAloud();return;}
    if(chosen===null)onDismiss();
    else onPage(chosen);
  }});
  const {dialog}=modal;
  const styles=()=>entry.artStyles?.length>1?'<label class="ui-page-art-select">Estilo de dibujo <select id="story-art-style">'+
    entry.artStyles.map(({id,label})=>'<option value="'+esc(id)+'"'+(artStyle===id?' selected':'')+'>'+esc(label)+'</option>').join('')+
    '</select></label>':'';
  const tiles=()=>pageGrid({total:entry.chapters.length,index,read,done,attribute:'data-story-page',label:'Página',readLabel:'leída',canVisit});
  const fullBook=()=>illustratedReviewMarkup(entry,entry.chapters,{style:artStyle});
  const pageFocus=()=>dialog.querySelector('[aria-current="page"]')??dialog.querySelector('[data-story-page]');
  const familyToggle=(id,label,variant='secondary',...modifiers)=>'<button class="'+
    buttonClass(variant,'compact',...modifiers)+'" id="'+id+'" type="button">'+label+'</button>';
  function draw(view='pages') {
    const review=view!=='pages',background=view==='background';
    modal.draw(background?'Trasfondo del cuento':review?entry.title:'Elige una página',
      background?familyToggle('story-background-back','Volver al cuento')+storyBackgroundMarkup(fiche,entry.series):
      review?reviewNote()+
        '<div class="row">'+familyToggle('story-pages-toggle','Volver a las páginas')+
        (onReadAloud?familyToggle('story-read-aloud','Para leer en voz alta','primary'):'')+
        (fiche?familyToggle('story-background','Trasfondo del cuento','quiet'):'')+
        '</div>'+fullBook():
        tiles()+styles()+(onReadAloud?familyToggle('story-read-aloud','Para leer en voz alta'):'')+'<button class="'+buttonClass('secondary','block')+'" id="story-pages-toggle" type="button">Para familias: ver el cuento entero</button>',review?undefined:pageFocus);
    const toggle=dialog.querySelector('#story-pages-toggle');
    if(toggle)toggle.onclick=()=>draw(review?'pages':'review');
    const backgroundButton=dialog.querySelector('#story-background');
    if(backgroundButton)backgroundButton.onclick=()=>{returnView=view;draw('background');};
    const back=dialog.querySelector('#story-background-back');
    if(back)back.onclick=()=>{
      draw(returnView);
      dialog.querySelector('#story-background').focus({preventScroll:true});
    };
    const readAloud=dialog.querySelector('#story-read-aloud');
    if(readAloud)readAloud.onclick=()=>{openReader=true;dialog.close();};
    dialog.querySelector('#story-art-style')?.addEventListener('change',event=>{
      const next=storyArtStyle(entry,event.target.value)?.id;
      if(next&&next!==artStyle){artStyle=next;onStyle?.(next);}
    });
    dialog.querySelectorAll('[data-story-page]').forEach(control=>control.onclick=()=>{
      chosen=Number(control.dataset.storyPage);
      dialog.close();
    });
  }
  draw();
  modal.open();
  return modal.dispose;
}
