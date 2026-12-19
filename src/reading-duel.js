import {adaptiveDurationControl,bindAdaptiveDuration,playAdaptiveReading} from './adaptive-reading-game.js';
import {buttonClass} from './ui.js';

export function playReadingDuel(root,shell,profile){
  let minutes=2;
  const results=[];
  function render(title,text,action,start,details=''){
    shell('<section class="selection-page speed-panel adaptive-panel">'+
      '<h2 id="duel-title" class="ui-focus-target" tabindex="-1">'+title+'</h2>'+
      '<p>'+text+'</p>'+details+
      '<div class="ui-session-actions"><button type="button" class="'+buttonClass('primary','large')+
      '" id="duel-action">'+action+'</button></div></section>',null,true);
    root.querySelector('#duel-title').focus({preventScroll:true});
    root.querySelector('#duel-action').addEventListener('click',start);
    window.scrollTo(0,0);
  }
  function setup(){
    results.length=0;
    render('Duelo por turnos','Cada persona juega su turno entero. Después, pásale el móvil a la otra. No se guarda en Mi evolución.',
      'Empezar turno 1',()=>play(1),adaptiveDurationControl(minutes,'Minutos por persona'));
    bindAdaptiveDuration(root,value=>{minutes=value;});
  }
  function play(player){
    window.scrollTo(0,0);
    playAdaptiveReading(root,shell,profile,{guest:{minutes,player,onComplete(result){
      results.push(result);
      if(player===1)render('¡Cambio de turno!','Pásale el móvil a la otra persona. Su tiempo empieza cuando pulse el botón.',
        'Empezar turno 2',()=>play(2));
      else finish();
    }}});
  }
  function finish(){
    const [first,second]=results;
    const winner=first.solved===second.solved?'¡Empate!':'¡Turno '+(first.solved>second.solved?'1':'2')+' gana el duelo!';
    const cards=results.map(({solved,words},i)=>'<div class="metric-card"><dt>Turno '+(i+1)+'</dt><dd>'+
      solved+(solved===1?' reto':' retos')+'</dd><dd class="muted">'+words+(words===1?' palabra':' palabras')+'</dd></div>').join('');
    render(winner,'Gana quien resuelva más retos en el mismo tiempo. Los textos se adaptan a cada persona; no es una medida de quién lee más rápido.',
      'Otra carrera',setup,'<dl class="metrics-grid">'+cards+'</dl>');
  }
  setup();
}
