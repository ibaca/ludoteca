import {riddlePiece,riddlePuzzles,slotLabels} from './riddle-content.js';
import {buttonClass,escapeHtml as esc} from './ui.js';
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
const choose=(id,label,options)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'">'+options.map(([value,name])=>
  '<option value="'+value+'">'+name+'</option>').join('')+'</select>';
export function playRiddles(root,shell,profile,save){
  let deck=[],index=0,placed={},selected=null,solved=false;
  let length=profile.riddleOptions?.length==='long'?'long':'short',clues=profile.riddleOptions?.clues===2?2:1;
  const on=(id,fn)=>root.querySelector('#'+id)?.addEventListener('click',fn);
  const wrap=html=>shell('<section class="selection-page riddle-page">'+html+'</section>',null,true,{showRestart:false});
  const focus=(id,scroll=false)=>root.querySelector('#'+id)?.focus({preventScroll:!scroll});
  const heading=text=>'<h2 id="riddle-heading" tabindex="-1" class="ui-focus-target">'+text+'</h2>';
  const mainButton=(id,label)=>'<button type="button" class="'+buttonClass('primary','large','block')+'" id="'+id+'">'+label+'</button>';
  function setup(){
    wrap(heading('Acertijos')+'<p>Lee las pistas y mueve los dibujos. No hay reloj.</p>'+
      '<div class="riddle-settings">'+choose('riddle-length','Cantidad de lectura',[['short','Texto corto'],['long','Más texto']])+
      choose('riddle-clues','Dificultad de lógica',[['1','Una pista'],['2','Dos pistas']])+'</div>'+
      mainButton('riddle-start','Empezar'));
    root.querySelector('#riddle-length').value=length;
    root.querySelector('#riddle-clues').value=String(clues);
    focus('riddle-heading',true);
    on('riddle-start',()=>{
      length=root.querySelector('#riddle-length').value;
      clues=Number(root.querySelector('#riddle-clues').value);
      profile.riddleOptions={length,clues};save();
      deck=riddlePuzzles.filter(p=>p.clues===clues);
      index=0;
      resetPuzzle();
    });
  }
  function resetPuzzle(){
    placed={};selected=null;solved=false;
    render();
  }
  function finish(){
    wrap(heading('¡Acertijos resueltos!')+'<p>Has encontrado todos los sitios.</p>'+mainButton('riddle-settings','Elegir otro reto'));
    focus('riddle-heading',true);
    on('riddle-settings',setup);
  }
  function answer(puzzle,piece,slot){
    if(solved)return;
    const result=riddleStep(puzzle,placed,piece,slot);
    placed=result.placed;
    solved=result.solved===true;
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
    root.querySelector('#riddle-next').hidden=!solved;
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
    wrap(heading('Acertijos')+'<p class="muted riddle-progress">Acertijo '+(index+1)+' de '+deck.length+'</p>'+
      '<article class="story" id="riddle-text"></article>'+listen+
      '<p class="riddle-instructions">'+(isOrder?'Toca los dibujos en orden.':'Toca un dibujo y luego toca su sitio.')+'</p>'+
      slots+'<div class="riddle-pieces" role="group" aria-label="Dibujos para elegir">'+puzzle.choices.map(id=>{
        const [symbol,label]=riddlePiece(id);
        return '<button type="button" class="'+buttonClass('tonal','large')+'" data-riddle-piece="'+id+'" aria-label="'+esc(label)+'">'+icon(symbol)+'</button>';
      }).join('')+'</div><p id="riddle-status" role="status" aria-atomic="true"></p>'+mainButton('riddle-next',index===deck.length-1?'Terminar':'Siguiente'));
    const article=root.querySelector('#riddle-text'),text=puzzle.text[length];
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
    on('riddle-next',()=>{
      if(!solved)return;
      if(++index===deck.length)finish();else resetPuzzle();
    });
    update(puzzle);
    focus('riddle-heading',true);
  }
  setup();
}
