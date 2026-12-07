import {buttonClass,phaseTrack} from './ui.js';
import {playCelebration} from './celebration.js';
import {effects,traceCue} from './sounds.js';
import {readyToCompare,scoreTrace} from './trace-coverage.js';
import {readingFonts,readingOptions} from './reading-format.js';

const stroke=(d,arrow,x,y)=>({d,arrow,x,y});
export const glyphs={
  S:{label:'S mayúscula',icon:'🐍',hint:'Empieza arriba. Haz una curva hacia un lado y luego hacia el otro.',paper:'Escribe «Sol» en papel. Empieza por la S mayúscula.',strokes:[
    stroke('M161 44 C143 21 93 23 81 53 C63 95 150 86 158 123 C172 170 100 176 73 148','M161 44 Q144 25 116 30',161,44)]},
  s:{label:'s minúscula',icon:'🐍',hint:'Empieza arriba. Haz dos curvas, una hacia cada lado.',paper:'Escribe «sopa» en papel. Mira cómo te quedó la primera letra.',strokes:[
    stroke('M151 94 C132 75 97 81 92 103 C87 128 147 120 148 144 C151 175 100 171 86 153','M151 94 Q133 79 116 83',151,94)]},
  b:{label:'b minúscula',icon:'🚲',hint:'Primero baja el palo. Luego dibuja la barriga a su lado.',paper:'Escribe «bota» en papel. ¿Dónde quedó la barriga de la b?',strokes:[
    stroke('M88 30 L88 164','M88 30 V64',88,30),
    stroke('M88 106 C100 80 152 77 161 120 C169 155 139 180 109 160 Q96 154 88 146','M88 106 Q101 87 125 86',88,106)]},
  d:{label:'d minúscula',icon:'🎲',hint:'Primero haz la bolita. Luego baja el palo que está a su lado.',paper:'Escribe «dado» en papel. Compara tus dos letras d.',strokes:[
    stroke('M153 99 C130 70 82 84 78 122 C72 160 119 182 145 153 Q151 147 153 141','M153 99 Q136 82 108 88',153,99),
    stroke('M153 30 L153 164','M153 30 V64',153,30)]},
  2:{label:'Número 2',icon:'🌟',hint:'Haz una curva arriba, baja en diagonal y termina con una raya.',paper:'Dibuja dos estrellas en papel y escribe el número 2 al lado.',strokes:[
    stroke('M83 56 C86 23 146 20 154 53 C162 81 126 116 79 164 H161','M83 56 Q89 34 114 32',83,56)]},
  3:{label:'Número 3',icon:'🌟',hint:'Empieza arriba y haz dos curvas hacia el mismo lado.',paper:'Dibuja tres estrellas en papel y escribe el número 3 al lado.',strokes:[
    stroke('M79 48 C101 17 158 23 155 62 C153 83 132 94 114 94 C175 87 176 167 119 166 Q94 166 75 148','M79 48 Q97 27 121 32',79,48)]},
  5:{label:'Número 5',icon:'🌟',hint:'Empieza arriba, haz la raya, baja y dibuja la curva.',paper:'Dibuja cinco estrellas en papel y escribe el número 5 al lado.',strokes:[
    stroke('M155 31 H91 L83 94 C125 76 161 93 161 125 C161 172 111 176 78 150','M155 31 H115',155,31)]},
  7:{label:'Número 7',icon:'🌟',hint:'Haz la raya de arriba y baja en diagonal. Después añade la rayita del medio.',paper:'Dibuja siete estrellas en papel y escribe el número 7 al lado.',strokes:[
    stroke('M78 32 H163 L101 165','M78 32 H116',78,32),
    stroke('M105 99 H152','M105 99 H133',105,99)]}
};
export const glyphOrder=['S','s','b','d','2','3','5','7'];
const lowercaseS={
  andika:stroke('M150 91 C133 80 101 80 94 99 C84 125 141 118 150 142 C159 172 110 175 86 158','M150 91 Q129 80 111 86',150,91),
  opendyslexic:stroke('M146 91 C127 77 103 83 98 99 C91 122 131 122 145 135 C163 160 133 176 108 166 Q92 162 82 155','M146 91 Q127 78 110 85',146,91)
};
export function tracingFont(choice,reading) {
  return readingFonts.some(([id])=>id===choice)?choice:readingOptions(reading).font;
}
export function traceGlyph(key,font) {
  const shape=key==='s'&&Object.hasOwn(lowercaseS,font)?lowercaseS[font]:null;
  return shape?{...glyphs[key],strokes:[shape]}:glyphs[key];
}
export function traceBests(value) {
  return Object.fromEntries(glyphOrder.map(key=>[key,[0,1,2,3].includes(value?.[key])?value[key]:0]));
}
export function withTraceBest(saved,key,stars) {
  const bests=traceBests(saved);
  if(glyphOrder.includes(key)&&[0,1,2,3].includes(stars))bests[key]=Math.max(bests[key],stars);
  return bests;
}
const countStars=bests=>Object.values(bests).reduce((a,b)=>a+b,0);
const starsMarkup=(n,withLabel=true)=>'<span class="trace-stars"'+(withLabel?' role="img" aria-label="'+n+' de 3 estrellas"':' aria-hidden="true"')+'>'+
  '<span>'+('★'.repeat(n))+'</span><span class="trace-star-empty">'+('☆'.repeat(3-n))+'</span></span>';

const phases=['Con guía','De memoria','En papel'];
const titles=['Sigue el camino','Prueba de memoria','¡Ronda terminada!'];

export function padMarkup(glyph,phase,guide=false) {
  const starts=glyph.strokes.map(({x,y},i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(phase===1?6:9)+'" class="trace-start"/>'+
    (phase===0&&glyph.strokes.length>1?'<text x="'+(x-19)+'" y="'+(y+5)+'" class="trace-order">'+(i+1)+'</text>':'')).join('');
  const outlines=glyph.strokes.map(({d})=>'<path d="'+d+'"/>').join('');
  const arrows=glyph.strokes.map(({arrow})=>'<path d="'+arrow+'" marker-end="url(#trace-arrow)"/>').join('');
  const compare=phase===2;
  return '<svg class="trace-pad'+(compare?' trace-compare':'')+'" id="trace-pad" viewBox="0 0 240 200" role="img" aria-label="'+
    (phase===0?'Modelo de '+glyph.label:compare?'Compara tu trazo con el modelo de '+glyph.label:'Zona de dibujo de memoria, con punto de inicio')+'">'+
    '<defs><marker id="trace-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="#176745"/></marker></defs>'+
    '<path class="trace-lines" d="M22 31H218 M22 87H218 M22 165H218"/>'+
    '<g class="trace-model"'+(phase===1&&!guide?' hidden':'')+'>'+outlines+'</g>'+
    '<g class="trace-demo">'+(phase===0?outlines:'')+'</g><g class="trace-ink"></g>'+
    (compare?'':'<g class="trace-arrows"'+(phase===1&&!guide?' hidden':'')+'>'+arrows+'</g><g class="trace-starts">'+(phase===1&&!guide?'<circle cx="'+glyph.strokes[0].x+'" cy="'+glyph.strokes[0].y+'" r="6" class="trace-start"/>':starts)+'</g>')+
    '</svg>';
}

export function padPoint(svg,event) {
  const matrix=svg.getScreenCTM();
  if(!matrix)return null;
  const point=svg.createSVGPoint();
  point.x=event.clientX;point.y=event.clientY;
  const {x,y}=point.matrixTransform(matrix.inverse());
  const clamp=(n,max)=>Math.round(Math.min(max,Math.max(0,n))*10)/10;
  return [clamp(x,240),clamp(y,200)];
}

function bindInk(svg,paths,onInk) {
  const ink=svg.querySelector('.trace-ink');
  let active=null, line=null, size=0;
  const pathData=points=>'M'+points.map(p=>p.join(' ')).join(' L')+' l.01 0';
  function addPath(points) {
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',pathData(points));ink.append(path);return path;
  }
  paths.forEach(addPath);
  if(!svg.classList.contains('trace-compare')) {
    svg.addEventListener('pointerdown',event=>{
      if(active!==null||event.button!==0||paths.length>=30)return;
      const coords=padPoint(svg,event);
      if(!coords)return;
      event.preventDefault();
      active=event.pointerId;size=1;
      svg.setPointerCapture(active);
      paths.push([coords]);
      line=addPath(paths.at(-1));
    });
    svg.addEventListener('pointermove',event=>{
      if(active!==event.pointerId||size>=1500)return;
      const coords=padPoint(svg,event);
      if(!coords)return;
      paths.at(-1).push(coords);
      line.setAttribute('d',pathData(paths.at(-1)));size++;
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,event=>{
      if(active!==event.pointerId)return;
      if(type==='pointerup'){
        const last=padPoint(svg,event);
        if(last&&size<1500){paths.at(-1).push(last);line.setAttribute('d',pathData(paths.at(-1)));}
      }
      active=null;line=null;onInk();
    });
  }
  return ()=>{
    if(active!==null&&svg.hasPointerCapture(active))svg.releasePointerCapture(active);
    active=null;line=null;
    paths.length=0;ink.replaceChildren();onInk();
  };
}

export function playTracing(root,shell,home,profile,save,{view,openView}={}) {
  const saved=profile.tracePlace;
  let key=glyphOrder.includes(saved?.key)?saved.key:'S';
  let phase=[0,1,2].includes(saved?.phase)?saved.phase:0,guide=saved?.guide===true,paths=[],result=null;
  let fontChoice=readingFonts.some(([id])=>id===profile.traceFont)?profile.traceFont:'reading';
  let bests=traceBests(profile.traceStars);
  const fonts=[['reading','La misma que en Lectura'],...readingFonts];
  const font=()=>tracingFont(fontChoice,profile.reading);
  const on=(id,fn)=>root.querySelector('#'+id)?.addEventListener('click',fn);
  const frame=html=>{
    shell('<section class="trace-game" data-read-font="'+font()+'">'+html+'</section>',null,true);
    root.querySelector('.trace-game h2').focus();
  };
  function choose() {
    paths=[];result=null;
    frame('<div class="row"><button class="'+buttonClass('secondary')+'" id="trace-home">← Inicio</button><span class="trace-total"><span aria-hidden="true">⭐</span> '+countStars(bests)+' de '+(glyphOrder.length*3)+' estrellas</span></div><h2 class="ui-focus-target" tabindex="-1">✏️ El camino de las letras</h2>'+
      '<p class="trace-copy">Elige una letra o un número. Síguelo con el dedo o hazlo en papel.</p>'+
      (openView&&glyphOrder.includes(saved?.key)?'<button class="'+buttonClass('primary','large')+'" type="button" id="trace-resume">Continuar: '+saved.key+'</button>':'')+
      '<label class="trace-font-label" for="trace-font">Tipo de letra <select id="trace-font">'+fonts.map(([id,label])=>
        '<option value="'+id+'"'+(id===fontChoice?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
      '<fieldset class="trace-picker"><legend>Letras</legend><div class="trace-tiles">'+glyphOrder.slice(0,4).map(tile).join('')+'</div></fieldset>'+
      '<fieldset class="trace-picker"><legend>Números</legend><div class="trace-tiles">'+glyphOrder.slice(4).map(tile).join('')+'</div></fieldset>'+
      '<details class="trace-star-help"><summary>¿Cómo consigo estrellas?</summary><p>Al comparar: una por intentarlo, dos al completar la forma y tres si además va claramente hacia el lado del modelo. Puedes probar en papel sin estrellas.</p></details>');
    on('trace-home',home);
    on('trace-resume',()=>openView('dibujar'));
    const selectFont=root.querySelector('#trace-font');
    selectFont.onchange=()=>{
      fontChoice=selectFont.value;
      profile.traceFont=fontChoice;save();
      root.querySelector('.trace-game').dataset.readFont=font();
    };
    root.querySelectorAll('[data-trace-pick]').forEach(button=>button.onclick=()=>{
      key=button.dataset.tracePick;phase=0;guide=false;paths=[];result=null;
      profile.tracePlace={key,phase,guide};save();
      if(openView)openView('dibujar');else render();
    });
  }
  function tile(value) {
    return '<button class="'+buttonClass('tile','reading')+' trace-tile" data-trace-pick="'+value+'" aria-label="'+glyphs[value].label+'" aria-describedby="trace-stars-'+value+'">'+
      '<span>'+value+'</span>'+starsMarkup(bests[value],false)+'<span id="trace-stars-'+value+'" class="sr-only">'+bests[value]+' de 3 estrellas</span></button>';
  }
  function render() {
    profile.tracePlace={key,phase,guide};save();
    const glyph=traceGlyph(key,font());
    const intro='<p class="world-trail"><span aria-hidden="true">'+glyph.icon+'</span> '+glyph.label+' · Paso '+(phase+1)+' de 3</p>'+
      phaseTrack(phases,phase)+
      '<div class="trace-title"><h2 class="ui-focus-target" tabindex="-1">'+titles[phase]+'</h2><span class="trace-font-sample" aria-hidden="true">'+key+'</span></div>';
    const help=phase===0?glyph.hint:phase===1?(guide?glyph.hint:'Dibuja la forma desde el punto verde. También puedes hacerlo en papel.') :glyph.paper;
    const actions=phase===0?'<button class="'+buttonClass('secondary')+'" id="trace-demo">Ver el trazo</button><button class="'+buttonClass('secondary')+'" id="trace-clear">Borrar</button><button class="'+buttonClass('primary')+'" id="trace-next">Probar de memoria</button>':
      phase===1?'<button class="'+buttonClass('secondary')+'" id="trace-clear">Borrar</button><button class="'+buttonClass('secondary')+'" id="trace-guide" aria-pressed="'+guide+'">'+(guide?'Ocultar guía':'Ver guía')+'</button><button class="'+buttonClass('primary')+'" id="trace-next" data-result-sound>Comparar</button>':
      '<button class="'+buttonClass('secondary')+'" id="trace-repeat">Repetir</button><button class="'+buttonClass('primary')+'" id="trace-done">Elegir otra</button>';
    const score=result?.stars?'<div class="trace-score">'+starsMarkup(result.stars,false)+'<strong>'+result.stars+' de 3 estrellas</strong><p>'+
      (result.stars===3?'¡La forma va hacia el lado del modelo!':result.orientation==='mirror'?'La curva parece ir hacia el otro lado. Compara los dos dibujos.':
        result.stars===2?'¡Forma completa! Mira si las curvas van hacia el mismo lado.':'¡Buen intento! Mira el modelo y prueba otra vez cuando quieras.')+
      '</p><small>Mejor resultado para '+key+': '+bests[key]+' de 3 · Total: '+countStars(bests)+' estrellas</small></div>':'';
    frame((openView?'':'<div class="row"><button class="'+buttonClass('secondary')+'" id="trace-choose">← Cambiar letra o número</button></div>')+intro+score+
      '<p class="trace-copy" id="trace-instruction">'+help+'</p>'+padMarkup(glyph,phase,guide)+
      (phase===2?'<p class="muted">'+(paths.length?'La línea clara es el modelo. Mira en qué dirección va el tuyo.':'Usa el modelo para comparar con tu papel.')+'</p>':
        '<p class="trace-status" id="trace-status" role="status"></p>')+
      '<div class="row trace-actions">'+actions+'</div>');
    const pad=root.querySelector('#trace-pad');
    const status=root.querySelector('#trace-status');
    const model=[...pad.querySelectorAll('.trace-model path')].flatMap(path=>{
      try {
        const length=path.getTotalLength(), samples=Math.max(16,Math.ceil(length/5));
        return [Array.from({length:samples+1},(_,i)=>{
          const point=path.getPointAtLength(length*i/samples);return [point.x,point.y];
        })];
      } catch {return [];} // Manual controls still work if SVG measurements are unavailable.
    });
    function updateReady() {
      if(!status)return;
      const ready=readyToCompare(paths,model,key);
      status.classList.toggle('trace-is-ready',ready);
      pad.classList.toggle('trace-is-ready',ready);
      const message=ready?(phase===0?'✓ ¡Trazo listo! Prueba de memoria.':'✓ ¡Trazo listo! Ya puedes comparar.'):
        paths.length?(phase===0?'Sigue dibujando o prueba de memoria.':'Sigue dibujando o toca «Comparar» al terminar.'):'';
      if(status.textContent!==message)status.textContent=message;
    }
    const clear=bindInk(pad,paths,updateReady);
    updateReady();
    let demo=[];
    on('trace-demo',()=>{
      demo.forEach(animation=>animation.cancel());
      if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        pad.classList.toggle('trace-static-demo');
        return;
      }
      demo=[...pad.querySelectorAll('.trace-demo path')].flatMap((path,i)=>{
        if(!path.animate||!path.getTotalLength)return [];
        const length=path.getTotalLength();
        return [path.animate([{strokeDasharray:length,strokeDashoffset:length},{strokeDasharray:length,strokeDashoffset:0}],
          {duration:700,delay:i*770,fill:'both'})];
      });
    });
    on('trace-choose',choose);
    on('trace-clear',clear);
    on('trace-guide',()=>{guide=!guide;render();root.querySelector('#trace-guide').focus();});
    on('trace-next',()=>{
      if(phase===1){
        // Preview the drawing in memory, then keep the best count only; no strokes are saved.
        result=scoreTrace(paths,model,key);
        effects.play(traceCue(result.stars));
        if(result.stars>bests[key]){
          bests=withTraceBest(bests,key,result.stars);
          profile.traceStars=bests;save();
        }
      }
      phase++;
      if(phase===1)paths=[];
      guide=false;render();
      if(phase===2&&result?.stars===3)playCelebration(root.querySelector('.trace-score .trace-stars'));
    });
    on('trace-repeat',()=>{phase=0;guide=false;paths=[];result=null;render();});
    on('trace-done',()=>openView?openView('elegir'):choose());
  }
  if(saved&&glyphOrder.includes(saved.key)&&view!=='elegir')render();else choose();
}
