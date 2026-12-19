import {buttonClass,escapeHtml as esc} from './ui.js';
import {cleanName} from './profiles.js';
import {enableWordAudio,stopReading} from './word-audio.js';
import {storyArtStyle,storyImage} from './story-pages.js';
import {theaterReadingLoads,theaterScript,theaterTurns} from './story-theater-content.js';

const button=(id,label,variant='secondary',size='large')=>'<button type="button" class="'+buttonClass(variant,size)+
  '" id="'+id+'">'+label+'</button>';
const adults=[
  {id:'mama',name:'Mamá',emoji:'🦉'},{id:'papa',name:'Papá',emoji:'🐻'}
];
const guest={id:'guest',name:'Otra persona…',emoji:'👋'};
const profileReader=({id,name,avatar})=>({id:'profile:'+id,name:cleanName(name)||'Mi perfil',emoji:avatar||'🦊'});

export function openStoryTheater(root,shell,entry,profile,{close,profiles=[profile]}) {
  const script=theaterScript(entry),turns=theaterTurns(entry);
  const loads=theaterReadingLoads(turns);
  const roles=new Map(script.roles.map(role=>[role.id,role]));
  const scenes=new Map(entry.chapters.map(scene=>[scene.id,scene]));
  const readers=new Map([...adults,...profiles.map(profileReader),guest].map(person=>[person.id,person]));
  const casting=new Map(script.roles.map(role=>[role.id,role.reader==='active'?profileReader(profile).id:role.reader]));
  const guestNames=new Map();
  const style=storyArtStyle(entry,profile.storyArtStyles?.[entry.id])?.id;
  let index=0,started=false;
  shell('<section class="theater" aria-label="Teatro"><header class="theater-header">'+
    '<div><p>Teatro</p><h2>'+esc(entry.title)+'</h2></div>'+button('theater-close','Volver','quiet','compact')+'</header>'+
    '<div id="theater-body"></div></section>',null,true,{onLeave:stopReading,showRestart:false});
  const find=id=>root.querySelector('#'+id);
  const view=find('theater-body');
  find('theater-close').onclick=close;
  function show(markup,focus){
    stopReading();
    view.innerHTML=markup;
    const target=find(focus);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }
  function cast(){
    show('<form class="panel theater-cast" id="theater-cast" aria-labelledby="theater-cast-title">'+
      '<h3 id="theater-cast-title" class="ui-focus-target" tabindex="-1">Repartid los papeles</h3>'+
      '<p>Elegid quién lee cada papel. Una persona puede leer varios.</p>'+
      '<div class="theater-roles">'+script.roles.map(role=>{
        const {turns,words}=loads.get(role.id)??{turns:0,words:0};
        const id='theater-role-'+role.id, custom=casting.get(role.id)===guest.id;
        return '<div class="theater-role"><div><label for="'+id+'">'+esc(role.label)+'</label>'+
          '<small id="'+id+'-load" class="theater-role-load">'+turns+(turns===1?' turno':' turnos')+' · '+
          words+(words===1?' palabra':' palabras')+'</small></div>'+
          '<select id="'+id+'" aria-describedby="'+id+'-load" data-theater-role="'+role.id+'">'+[...readers.values()].map(person=>
            '<option value="'+esc(person.id)+'"'+(person.id===casting.get(role.id)?' selected':'')+'>'+esc(person.emoji+' '+person.name)+'</option>').join('')+
          '</select><div class="theater-guest" id="'+id+'-custom"'+(custom?'':' hidden')+'>'+
          '<label for="'+id+'-name">Nombre de quien lee '+esc(role.label)+'</label>'+
          '<input id="'+id+'-name" type="text" maxlength="24" autocomplete="off" value="'+esc(guestNames.get(role.id)??'')+'"'+
          (custom?' required':' disabled')+'></div></div>';
      }).join('')+'</div>'+
      '<button id="theater-start" type="submit" class="'+buttonClass('primary','large')+'">'+
      (started?'Volver a la escena':'Empezar teatro')+'</button></form>','theater-cast-title');
    for(const control of view.querySelectorAll('[data-theater-role]')){
      const role=control.dataset.theaterRole,id=control.id;
      const custom=find(id+'-custom'),input=find(id+'-name');
      control.onchange=()=>{
        if(!readers.has(control.value))return;
        casting.set(role,control.value);
        const editing=control.value===guest.id;
        custom.hidden=!editing;
        input.disabled=!editing;
        input.required=editing;
        if(editing)input.focus();
      };
      input.oninput=()=>{
        guestNames.set(role,cleanName(input.value));
        input.setCustomValidity('');
      };
    }
    find('theater-cast').onsubmit=event=>{
      event.preventDefault();
      for(const [role,id] of casting){
        if(id===guest.id&&!guestNames.get(role)){
          const input=find('theater-role-'+role+'-name');
          input.setCustomValidity('Escribe un nombre o apodo.');
          input.reportValidity();
          return;
        }
      }
      started=true;
      draw();
    };
  }
  function draw(){
    stopReading();
    const turn=turns[index], role=roles.get(turn.role);
    const person=readers.get(casting.get(turn.role));
    const name=person.id===guest.id?guestNames.get(turn.role):person.name;
    const last=index===turns.length-1;
    const scene=scenes.get(turn.scene);
    view.innerHTML='<div class="theater-progress"><span>Escena '+(entry.chapters.indexOf(scene)+1)+' de '+entry.chapters.length+'</span>'+
      button('theater-recast','Cambiar reparto','quiet','compact')+'</div>'+
      '<article class="theater-stage" aria-labelledby="theater-speaker">'+
      '<div class="theater-art">'+storyImage(entry,scene,{style})+'</div>'+
      '<div class="theater-turn"><header class="theater-turn-header">'+
      '<span class="theater-avatar" aria-hidden="true">'+esc(person.emoji)+'</span>'+
      '<div><h3 id="theater-speaker" class="ui-focus-target" tabindex="-1" aria-describedby="theater-character">Lee: '+esc(name)+'</h3>'+
      '<p id="theater-character">'+(role.id==='narrador'?'Narrador':'como '+esc(role.label))+'</p></div></header>'+
      '<div class="theater-line" role="region" aria-label="Texto del turno" tabindex="0">'+
      '<div class="story" id="theater-text"></div></div></div></article>'+
      '<nav class="theater-nav" aria-label="Turnos del teatro">'+
      (index?button('theater-prev','Anterior','quiet'):'')+
      button('theater-next',last?'Terminar':'Siguiente','primary')+'</nav>';
    enableWordAudio(find('theater-text'),turn.text,undefined,profile.reading,undefined,{showGuide:false});
    find('theater-speaker').focus({preventScroll:true});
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
