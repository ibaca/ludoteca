import {buttonClass,escapeHtml as esc} from './ui.js';
import {renderReading} from './reading-format.js';
import {storyArtStyle,storyImage} from './story-pages.js';
import {theaterAvatars,theaterReadingLoads,theaterScript,theaterTurns} from './story-theater-content.js';

const button=(id,label,variant='secondary',size='large')=>'<button type="button" class="'+buttonClass(variant,size)+
  '" id="'+id+'">'+label+'</button>';

export function openStoryTheater(root,shell,entry,profile,close) {
  const script=theaterScript(entry),turns=theaterTurns(entry);
  const loads=theaterReadingLoads(turns);
  const roles=new Map(script.roles.map(role=>[role.id,role]));
  const scenes=new Map(entry.chapters.map(scene=>[scene.id,scene]));
  const avatars=new Map(theaterAvatars.map(([id,emoji,label])=>[id,{emoji,label}]));
  const casting=new Map(script.roles.map(role=>[role.id,role.avatar]));
  const style=storyArtStyle(entry,profile.storyArtStyles?.[entry.id])?.id;
  let index=0,started=false;
  shell('<section class="theater" aria-label="Teatro"><header class="theater-header">'+
    '<div><p>Teatro</p><h2>'+esc(entry.title)+'</h2></div>'+button('theater-close','Volver','quiet','compact')+'</header>'+
    '<div id="theater-body"></div></section>',null,true,{showRestart:false});
  const find=id=>root.querySelector('#'+id);
  const view=find('theater-body');
  find('theater-close').onclick=close;
  function show(markup,focus){
    view.innerHTML=markup;
    const target=find(focus);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }
  function cast(){
    show('<section class="panel theater-cast"><h3 id="theater-cast-title" class="ui-focus-target" tabindex="-1">Repartid los papeles</h3>'+
      '<p>Poned un emoji en cada papel. Si lee la misma persona, repetid el emoji.</p>'+
      '<div class="theater-roles">'+script.roles.map(role=>{
        const {turns,words}=loads.get(role.id)??{turns:0,words:0};
        const id='theater-role-'+role.id;
        return '<div class="theater-role"><div><label for="'+id+'">'+esc(role.label)+'</label>'+
          '<small id="'+id+'-load" class="theater-role-load">'+turns+(turns===1?' turno':' turnos')+' · '+
          words+(words===1?' palabra':' palabras')+'</small></div>'+
          '<select id="'+id+'" aria-describedby="'+id+'-load" data-theater-role="'+role.id+'">'+theaterAvatars.map(([id,emoji,label])=>
            '<option value="'+id+'"'+(id===casting.get(role.id)?' selected':'')+'>'+emoji+' '+label+'</option>').join('')+
          '</select></div>';
      }).join('')+'</div>'+
      button('theater-start',started?'Volver a la escena':'Empezar teatro','primary')+'</section>','theater-cast-title');
    for(const control of view.querySelectorAll('[data-theater-role]'))control.onchange=()=>{
      if(avatars.has(control.value))casting.set(control.dataset.theaterRole,control.value);
    };
    find('theater-start').onclick=()=>{started=true;draw();};
  }
  function draw(){
    const turn=turns[index], role=roles.get(turn.role);
    const avatar=avatars.get(casting.get(turn.role));
    const last=index===turns.length-1;
    const scene=scenes.get(turn.scene);
    view.innerHTML='<div class="theater-progress"><span>Escena '+(entry.chapters.indexOf(scene)+1)+' de '+entry.chapters.length+'</span>'+
      button('theater-recast','Cambiar reparto','quiet','compact')+'</div>'+
      '<article class="theater-stage" aria-labelledby="theater-speaker">'+
      '<div class="theater-art">'+storyImage(entry,scene,{style})+'</div>'+
      '<div class="panel theater-line" role="region" aria-label="Texto del turno" tabindex="0"><h3 id="theater-speaker" class="ui-focus-target" tabindex="-1" aria-describedby="theater-text">'+
      '<span class="theater-avatar" role="img" aria-label="'+esc(avatar.label)+'">'+avatar.emoji+'</span>'+
      '<span>Lee: '+esc(role.label)+'</span></h3>'+
      '<div class="story" id="theater-text"></div></div></article>'+
      '<nav class="theater-nav" aria-label="Turnos del teatro">'+
      (index?button('theater-prev','Anterior','quiet'):'')+
      button('theater-next',last?'Terminar':'Siguiente','primary')+'</nav>';
    renderReading(find('theater-text'),turn.text,profile.reading);
    const speaker=find('theater-speaker');
    speaker.focus({preventScroll:true});
    root.querySelector('.theater').scrollIntoView({block:'start'});
    if(index)find('theater-prev').onclick=()=>{index--;draw();};
    find('theater-next').onclick=()=>{if(last)finish();else{index++;draw();}};
    find('theater-recast').onclick=cast;
  }
  function finish(){
    show('<section class="panel theater-cast"><h3 id="theater-end" class="ui-focus-target" tabindex="-1">¡Fin de la función!</h3>'+
      '<p>¿Qué hizo reír a Lía de verdad?</p>'+
      button('theater-again','Volver a representar','primary')+button('theater-exit','Volver a Cuentos','quiet')+
      '</section>','theater-end');
    find('theater-again').onclick=()=>{index=0;cast();};
    find('theater-exit').onclick=close;
  }
  cast();
}
