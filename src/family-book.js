import {buttonClass,escapeHtml as esc} from './ui.js';
import {familyBookPages} from './family-book-content.js';
import {familyBookArt} from './family-book-art.js';
import {storyImage,storyArtStyle} from './story-pages.js';

const control=(id,label,variant='secondary',disabled=false)=>'<button type="button" class="'+buttonClass(variant,'large')+
  '" data-no-tap id="'+id+'"'+(disabled?' disabled':'')+'>'+label+'</button>';

export function openFamilyBook(root,shell,entry,profile,{close,preferredRoute}) {
  const routes=entry.routes??[];
  let route=routes.find(item=>item.id===preferredRoute)??routes[0];
  let pages=familyBookPages(entry,route,profile.cast),index=0;
  let style=storyArtStyle(entry,profile.storyArtStyles?.[entry.id])?.id;
  shell('<section class="family-book" aria-label="Lectura en voz alta"></section>',null,true,{showRestart:false});
  const reader=root.querySelector('.family-book');
  reader.innerHTML='<div class="family-book-frame"></div><nav class="family-book-nav" aria-label="Páginas de la lectura">'+
    control('family-book-prev','Anterior','secondary',true)+control('family-book-next','Siguiente','primary')+'</nav>';
  const frame=reader.querySelector('.family-book-frame');
  const previous=reader.querySelector('#family-book-prev'),next=reader.querySelector('#family-book-next');
  const bookLabel=esc(entry.title);
  const title=()=>reader.querySelector('#family-book-heading');
  const routeSelector=()=>routes.length>1?'<label>Versión <select id="family-book-route">'+routes.map(option=>
    '<option value="'+esc(option.id)+'"'+(option.id===route.id?' selected':'')+'>'+esc(option.label)+'</option>').join('')+'</select></label>':'';
  const styleSelector=()=>entry.artStyles?.length>1?'<label>Estilo de dibujo <select id="family-book-style">'+entry.artStyles.map(option=>
    '<option value="'+esc(option.id)+'"'+(option.id===style?' selected':'')+'>'+esc(option.label)+'</option>').join('')+'</select></label>':'';
  let origin;
  function flip(delta,focus) {
    const next=index+delta;
    if(next<0||next>=pages.length)return;
    index=next;draw(focus);
    reader.scrollIntoView({block:'start'});
  }
  function draw(focus='family-book-heading') {
    const page=pages[index];
    const last=index===pages.length-1;
    const art=page.scene?storyImage(entry,page.scene,{style}):familyBookArt(page.art);
    frame.innerHTML='<header class="family-book-bar"><p>Para leer en voz alta</p>'+control('family-book-close','Volver','quiet')+
      '<h2 id="family-book-heading" tabindex="-1" aria-describedby="family-book-page">'+bookLabel+'</h2></header>'+
      (routes.length>1||entry.artStyles?.length>1?'<div class="family-book-options">'+routeSelector()+styleSelector()+'</div>':'')+
      '<article class="family-book-spread" aria-labelledby="family-book-heading"><div class="family-book-picture">'+art+'</div>'+
      '<div class="family-book-caption"><p id="family-book-page" class="family-book-page" aria-live="polite">Página '+(index+1)+' de '+pages.length+'</p>'+
      page.text.split(/\n\s*\n/u).map(text=>'<p>'+esc(text)+'</p>').join('')+'</div></article>';
    previous.disabled=index===0;
    next.textContent=last?'Terminar':'Siguiente';
    reader.querySelector('#family-book-close').onclick=close;
    const chosen=reader.querySelector('#family-book-route');
    if(chosen)chosen.onchange=()=>{
      const next=routes.find(item=>item.id===chosen.value);
      if(!next||next===route)return;
      route=next;pages=familyBookPages(entry,route,profile.cast);index=0;draw('family-book-route');
      reader.scrollIntoView({block:'start'});
    };
    const drawing=reader.querySelector('#family-book-style');
    if(drawing)drawing.onchange=()=>{
      style=storyArtStyle(entry,drawing.value)?.id;draw('family-book-style');
    };
    (reader.querySelector('#'+focus)??title()).focus({preventScroll:true});
  }
  previous.onclick=()=>flip(-1,index>1?'family-book-prev':undefined);
  next.onclick=()=>index===pages.length-1?close():flip(1,'family-book-next');
  reader.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.target.closest('select, input, textarea'))return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();flip(event.key==='ArrowRight'?1:-1);
    }
  });
  reader.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch'||!event.isPrimary||!event.target.closest('.family-book-spread'))return;
    origin={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  reader.addEventListener('pointercancel',()=>{origin=null;});
  reader.addEventListener('pointerup',event=>{
    if(origin?.id!==event.pointerId)return;
    const dx=event.clientX-origin.x,dy=event.clientY-origin.y;
    origin=null;
    if(Math.abs(dx)>=65&&Math.abs(dx)>Math.abs(dy)*1.45)flip(dx<0?1:-1);
  });
  draw();
}
