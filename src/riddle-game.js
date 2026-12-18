import {riddlePiece,riddleLevels,preferredRiddleLevel,slotLabels} from './riddle-content.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
import {pageGrid,pageProgress} from './story-pages.js';
import {readingRunHeader} from './reading-level.js';
import {riddleReviewMarkup} from './riddle-review.js';
import {enableWordAudio,storyVoice} from './word-audio.js';

export function riddleStep(puzzle,placed,piece,slot) {
  if(!puzzle.choices.includes(piece)||Object.values(placed).includes(piece))return {placed};
  const expected=puzzle.kind==='order'?puzzle.answer[Object.keys(placed).length]:puzzle.slots.find(([id])=>id===slot)?.[1];
  if(piece!==expected)return {placed,feedback:'Mira la pista y prueba otra vez.'};
  const next={...placed,[puzzle.kind==='order'?Object.keys(placed).length:slot]:piece};
  const needed=puzzle.kind==='order'?puzzle.answer.length:puzzle.slots.filter(([,answer])=>answer!==null).length;
  return {placed:next,solved:Object.keys(next).length===needed,feedback:'¡Ahí va!'};
}

const icon=(symbol,large=false)=>'<span class="riddle-icon'+(large?' riddle-icon--board':'')+'" aria-hidden="true">'+esc(symbol)+'</span>';
export function playRiddles(root,shell,profile,save,{view,key,openView}){
  const level=riddleLevels.find(candidate=>candidate.id===key);
  const deck=level?.puzzles??[];
  const solvedPuzzles=new Set(),answers=new Map();
  let index=0,placed={},selected=null,solved=false,releaseDialog;
  const on=(id,fn)=>root.querySelector('#'+id)?.addEventListener('click',fn);
  const wrap=html=>shell('<section class="selection-page riddle-page">'+html+'</section>',null,true,{
    showRestart:false,onLeave:()=>{releaseDialog?.();releaseDialog=undefined;}
  });
  const focus=(id,scroll=false)=>root.querySelector('#'+id)?.focus({preventScroll:!scroll});
  const heading=text=>'<h2 id="riddle-heading" tabindex="-1" class="ui-focus-target">'+text+'</h2>';
  const mainButton=(id,label)=>'<button type="button" class="'+buttonClass('primary','large','block')+'" id="'+id+'">'+label+'</button>';
  const progress=(done=false)=>pageProgress({id:'riddle-progress',total:deck.length,index,read:[...solvedPuzzles],done,
    label:'Acertijo',choose:'Elegir acertijo'});
  function setup(){
    wrap(heading('Acertijos')+'<p>Lee las pistas y mueve los dibujos. No hay reloj.</p>'+
      '<div class="riddle-settings"><label for="riddle-level">Nivel</label><select id="riddle-level" aria-describedby="riddle-level-info">'+
      riddleLevels.map(item=>'<option value="'+item.id+'">Nivel '+item.id+': '+esc(item.title)+'</option>').join('')+'</select>'+
      '<p id="riddle-level-info"></p></div>'+mainButton('riddle-start','Empezar'));
    const select=root.querySelector('#riddle-level'),info=root.querySelector('#riddle-level-info');
    select.value=preferredRiddleLevel(profile.riddleOptions);
    const describe=()=>{info.textContent=riddleLevels.find(item=>item.id===select.value).description;};
    select.addEventListener('change',describe);describe();
    focus('riddle-heading',true);
    on('riddle-start',()=>openView('jugar',select.value));
  }
  function showPuzzle(target){
    index=target;
    placed=answers.get(target)??{};
    selected=null;solved=solvedPuzzles.has(target);
    render();
  }
  function bindProgress(done=false){
    on('riddle-progress',()=>{
      if(releaseDialog)return;
      storyVoice.stop();
      const opener=root.querySelector('#riddle-progress');
      const dialog=root.ownerDocument.createElement('dialog');
      dialog.className='ui-confirm ui-page-dialog';
      dialog.setAttribute('aria-labelledby','riddle-picker-title');
      let chosen=null;
      function draw(review=false){
        dialog.innerHTML='<div class="ui-page-dialog-heading"><h2 id="riddle-picker-title" tabindex="-1" class="ui-focus-target">'+
          (review?'Acertijos con respuestas':'Ir a acertijo')+'</h2><button type="button" class="'+buttonClass('quiet','compact','nowrap')+
          '" id="riddle-picker-close">Cerrar</button></div>'+
          (review?'<p class="ui-page-note">Vista para familias. No cambia la partida.</p>'+
            '<button type="button" class="'+buttonClass('secondary','compact')+'" id="riddle-picker-toggle">Volver a los números</button>'+
            riddleReviewMarkup(riddleLevels):pageGrid({total:deck.length,index,read:[...solvedPuzzles],done,
            attribute:'data-riddle-target',label:'Acertijo',readLabel:'resuelto'})+
            '<button type="button" class="'+buttonClass('secondary','block')+'" id="riddle-picker-toggle">Ver todos con respuestas</button>');
        dialog.querySelector('#riddle-picker-close').onclick=()=>dialog.close();
        dialog.querySelector('#riddle-picker-toggle').onclick=()=>draw(!review);
        dialog.querySelectorAll('[data-riddle-target]').forEach(button=>button.onclick=()=>{
          chosen=Number(button.dataset.riddleTarget);dialog.close();
        });
        if(dialog.open){
          dialog.scrollTop=0;
          const focusTarget=review?dialog.querySelector('#riddle-picker-title'):
            dialog.querySelector('[aria-current="page"]')??dialog.querySelector('[data-riddle-target]');
          focusTarget?.focus({preventScroll:true});
        }
      }
      releaseDialog=()=>dialog.remove();
      dialog.addEventListener('close',()=>{
        dialog.remove();
        if(opener.isConnected)releaseDialog=undefined;
        opener.setAttribute('aria-expanded','false');
        if(!opener.isConnected)return;
        if(chosen!==null&&(done||chosen!==index))showPuzzle(chosen);
        else opener.focus({preventScroll:true});
      },{once:true});
      root.append(dialog);
      opener.setAttribute('aria-expanded','true');
      dialog.showModal();draw();
    });
  }
  function finish(){
    wrap(readingRunHeader('Acertijos',Number(level.id))+progress(true)+heading('¡Acertijos resueltos!')+
      '<p>Has encontrado todos los sitios.</p>'+mainButton('riddle-settings','Elegir otro nivel'));
    focus('riddle-heading',true);
    on('riddle-settings',()=>openView('niveles'));
    bindProgress(true);
  }
  function nextPuzzle(){
    if(!solved)return;
    const remaining=deck.findIndex((_p,i)=>i>index&&!solvedPuzzles.has(i));
    const next=remaining>=0?remaining:deck.findIndex((_p,i)=>!solvedPuzzles.has(i));
    if(next>=0)showPuzzle(next);else finish();
  }
  function answer(puzzle,piece,slot){
    if(solved)return;
    const result=riddleStep(puzzle,placed,piece,slot);
    placed=result.placed;
    solved=result.solved===true;
    answers.set(index,placed);
    if(solved){
      solvedPuzzles.add(index);
      root.querySelectorAll('#riddle-progress .ui-page-segment')[index]?.classList.add('is-read');
    }
    if(solved||result.feedback==='¡Ahí va!')selected=null;
    update(puzzle,result.feedback);
    if(solved)focus('riddle-next');
    else if(puzzle.kind==='order'||selected===null)root.querySelector('[data-riddle-piece]:not(:disabled)')?.focus({preventScroll:true});
  }
  function update(puzzle,feedback=''){
    const status=root.querySelector('#riddle-status');
    if(feedback)status.textContent=feedback;
    if(solved)status.textContent='¡Lo has resuelto!';
    for(const button of root.querySelectorAll('[data-riddle-piece]')){
      const piece=button.dataset.riddlePiece;
      button.disabled=solved||Object.values(placed).includes(piece);
      if(puzzle.kind==='place')button.setAttribute('aria-pressed',String(selected===piece));
    }
    for(const slot of root.querySelectorAll('[data-riddle-slot]')){
      const key=slot.dataset.riddleSlot;
      const place=Object.hasOwn(slotLabels,key);
      const label=place?slotLabels[key]:'Puesto '+(Number(key)+1);
      const piece=placed[key]&&riddlePiece(placed[key]);
      slot.innerHTML=piece?icon(piece[0]):'<span aria-hidden="true">'+(place?'＋':Number(key)+1)+'</span>';
      slot.setAttribute('aria-label',piece?label+': '+piece[1]:label);
      if(place)slot.disabled=solved||Boolean(piece);
    }
    const next=root.querySelector('#riddle-next');
    next.hidden=!solved;
    next.textContent=solvedPuzzles.size===deck.length?'Terminar':'Siguiente';
  }
  function render(){
    const puzzle=deck[index],isOrder=puzzle.kind==='order';
    const board=isOrder?null:riddlePiece(puzzle.board);
    const slots=isOrder?'<div class="riddle-lane" role="group" aria-label="Orden de los dibujos">'+puzzle.answer.map((_,i)=>
      '<span class="riddle-slot" data-riddle-slot="'+i+'" role="img"></span>').join('')+'</div>'
      :'<div class="riddle-board" role="group" aria-label="Sitios de los dibujos">'+puzzle.slots.map(([key])=>
        '<div class="riddle-position riddle-position--'+key+'"><button type="button" class="'+buttonClass('tonal','large','block')+'" data-riddle-slot="'+key+'"></button>'+
        '<span class="riddle-position-label" aria-hidden="true">'+slotLabels[key]+'</span></div>').join('')+
        '<div class="riddle-board-anchor" role="img" aria-label="'+esc(board[1])+'">'+icon(board[0],true)+'</div></div>';
    const listen=storyVoice.supported?'<button type="button" id="riddle-listen" class="'+buttonClass('quiet','compact')+'" data-no-tap>🔊 Escuchar pista</button>':'';
    wrap(readingRunHeader('Acertijos',Number(level.id),{id:'riddle-heading'})+progress()+
      '<article class="story" id="riddle-text"></article>'+listen+
      '<p class="riddle-instructions">'+(isOrder?'Toca los dibujos en orden.':'Toca un dibujo y luego toca su sitio.')+'</p>'+
      slots+'<div class="riddle-pieces" role="group" aria-label="Dibujos para elegir">'+puzzle.choices.map(id=>{
        const [symbol,label]=riddlePiece(id);
        return '<button type="button" class="'+buttonClass('tonal','large')+'" data-riddle-piece="'+id+'" aria-label="'+esc(label)+'">'+icon(symbol)+'</button>';
      }).join('')+'</div><p id="riddle-status" role="status" aria-atomic="true"></p>'+mainButton('riddle-next','Siguiente'));
    const article=root.querySelector('#riddle-text'),text=puzzle.text;
    enableWordAudio(article,text,undefined,profile.reading,undefined,{showGuide:false});
    const status=root.querySelector('#riddle-status');
    on('riddle-listen',()=>storyVoice.speak(text,{error:()=>{status.textContent='No he podido leer la pista en voz alta.';}}));
    root.querySelectorAll('[data-riddle-piece]').forEach(button=>button.onclick=()=>{
      const piece=button.dataset.riddlePiece;
      if(isOrder)answer(puzzle,piece);
      else {
        selected=selected===piece?null:piece;
        update(puzzle,selected===null?'Elige otro dibujo.':riddlePiece(piece)[1]+': toca su sitio.');
      }
    });
    if(!isOrder)root.querySelectorAll('[data-riddle-slot]').forEach(button=>button.onclick=()=>{
      if(selected===null){update(puzzle,'Primero toca un dibujo.');return;}
      answer(puzzle,selected,button.dataset.riddleSlot);
    });
    on('riddle-next',nextPuzzle);
    bindProgress();
    update(puzzle);
    focus('riddle-heading',true);
  }
  if(view!=='jugar'||!level){setup();return;}
  if(profile.riddleOptions?.level!==key){
    profile.riddleOptions={level:key};save();
  }
  showPuzzle(0);
}
