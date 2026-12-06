import {readingLevelBadge,readingRunMeta,levelLabels} from './reading-level.js';
import {questionGateMarkup,bindQuestionGate} from './question-gate.js';
import {screenFromHash,screenOnLoad,gameScreen,practiceCheckpoint} from './navigation.js';
import {buttonHasTap,effects} from './sounds.js';
import {playTracing} from './tracing.js';
import {branchRoutes,catalogProgress,practiceEligible} from './catalog.js';
import {castPresets,slots,normalizeName,validName,normalizeCast,characterResolver,privateCharacterWords,publicBackup} from './character-names.js';
import {readingHintMarkup,showReadingHint} from './reading-cue.js';
import {elfStory,elfShortStory} from './elves.js';
import {lanternStory,lanternAllowed,personalizeStory,playLantern,usableLantern} from './lantern.js';
import {applyReadingStyle, readingFonts, readingOptions, renderReading} from './reading-format.js';
import {enableWordAudio, stopReading} from './word-audio.js';
import {answerDialog, stepsMarkup} from './answer-ui.js';
import {countWords, gameClock, summarize, duration} from './metrics.js';
import {playPizza,allowed as pizzaAllowed,pizzaRoutes,pizzaTitles,pizzaLevel} from './pizza.js';
import {key, avatars, cleanName, readProfiles, createProfile} from './profiles.js';
import {update,select,engagement,readingLevel} from './engine.js?v=3';
import {items as forestItems,readBaseItems} from './content.js';
import {getWorld, worlds, worldItems, readWorldItems, readingsFor} from './worlds.js';
const items=[...forestItems,...worldItems];
const adventureScreens={lantern:'farol',elves:'elfos','elves-short':'elfos-breve',pizza:'pizza'};
const adventureCatalog=[elfShortStory,elfStory,lanternStory].map(story=>({...story,story,routes:branchRoutes(story),
  chapters:Object.entries(story.nodes).map(([id,node])=>({id,title:node.title,step:node.step})).sort((a,b)=>a.step-b.step)}));
adventureCatalog.push({id:'pizza',level:pizzaLevel,title:'La pizza de la fiesta',icon:'🍕',total:pizzaTitles.length,routes:pizzaRoutes,
  chapters:pizzaTitles.map((title,step)=>({id:step+1,title,step}))});
const root=document.querySelector('#app');
root.addEventListener('click',event=>{
  if(buttonHasTap(event.target.closest?.('button')))effects.play('tap');
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)effects.stop();});
const household=readProfiles(localStorage);
let screen,restoring=false;
function setScreen(name) {
  screen=name;
  if(db){
    household.activeProfile=db.id;
    if(gameScreen(name))db.lastGame=name;
  }
  household.screen=name;
  const state={profileId:db?.id};
  if(location.hash!=='#'+name)history[restoring||!location.hash?'replaceState':'pushState'](state,'','#'+name);
  else if(history.state?.profileId!==state.profileId)history.replaceState(state,'','#'+name);
  save();
}
function renderScreen(name,id=household.activeProfile) {
  if(name==='perfiles'){choose();return;}
  db=household.profiles.find(p=>p.id===id);
  if(name==='crear-perfil'){db=null;editProfile();return;}
  if(!db){choose();return;}
  if(name==='lectura'){resumePractice(true);return;}
  const game=Object.keys(adventureScreens).find(id=>adventureScreens[id]===name);
  if(game){launchAdventure(game,undefined,true);return;}
  if(name==='trazos'){launchTracing();return;}
  if(name==='familia'){panel();return;}
  if(name==='mapa'){storyMap(db.mapSection);return;}
  if(name==='mundo'){changeWorld();return;}
  if(name==='perfil'||name==='ajustar-letra'){editProfile(db,name==='ajustar-letra');return;}
  home();
}
let db, item, attempt, help, done, session, sessionCorrect, sessionSteps, lastInteraction, period='all', manualReading=false, hintShown=false, answerOrder=[], pendingFeedback=null, selectedVote=null, questionOpen=false, pendingCorrect=false, replay=false;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(household));return true}catch{
  root.querySelector('#storage-warning')?.removeAttribute('hidden');return false;
}};
const clock=gameClock({now:()=>Date.now(),visible:()=>!document.hidden,persist:save});
setInterval(()=>clock.flush(),15000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)storeReadingScroll();clock.visibility();});
window.addEventListener('pagehide',()=>{storeReadingScroll();clock.suspend();});
window.addEventListener('pageshow',e=>{if(e.persisted)clock.resume();});
const log=(type,extra={})=>{db.events.push({type,at:Date.now(),item:item?.id,...extra});save()};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bind(id,fn){document.getElementById(id)?.addEventListener('click',fn)}
function leave(next) {
  storeReadingScroll();
  clock.change(db,null);
  item=null;
  next();
}
function syncSoundButton() {
  const button=root.querySelector('#effects-toggle');
  if(!button)return;
  const on=effects.enabled();
  button.setAttribute('aria-pressed',String(on));
  button.title=on?'Silenciar efectos':'Activar efectos';
  button.firstElementChild.textContent=on?'🔊':'🔇';
}
function shell(html,mode=null,reader=Boolean(mode)) {
  const onHome=screen==='inicio'&&Boolean(db);
  root.classList.toggle('reader-page',reader);
  root.classList.toggle('home-page',onHome);
  stopReading();
  clock.change(db,mode);
  document.body.dataset.world=getWorld(db?.world).id;
  applyReadingStyle(document.body,db?.reading);
  const sound=effects.supported?'<button id="effects-toggle" type="button" aria-label="Efectos de sonido"><span aria-hidden="true"></span></button>':'';
  const wordmark='<span aria-hidden="true">✦</span> Ludoteca';
  const header=(reader||onHome)&&db
    ? '<header class="game-toolbar">'+(onHome
      ? '<button id="profiles" type="button" aria-label="Cambiar perfil">Perfil</button>'
      : '<button id="game-home" type="button"><span aria-hidden="true">‹</span> Inicio</button>')+
      '<h1 class="game-brand">'+(onHome?'<button id="brand-home" aria-label="Ludoteca: ir al inicio">'+wordmark+'</button>':wordmark)+'</h1><nav aria-label="Navegación"><button id="parents" type="button">Familia</button>'+sound+'</nav></header>'
    : '<header><div class="brand-row"><h1 class="brand"><button id="brand-home" aria-label="Ludoteca: ir al inicio">'+wordmark+'</button></h1>'+sound+'</div>'+(db?'<nav class="row" aria-label="Navegación"><button id="profiles">Cambiar perfil</button><button id="parents">Familia</button></nav>':'')+'</header>';
  root.innerHTML=header+'<p id="storage-warning" role="alert" hidden>No se ha podido guardar el progreso. Revisa el almacenamiento del navegador.</p>'+html;
  syncSoundButton();
  bind('effects-toggle',()=>{
    const on=effects.toggle();
    syncSoundButton();
    if(on)effects.play('tap');
  });
  if(mode)window.scrollTo(0,0);
  bind('brand-home',()=>leave(db?home:choose));
  bind('game-home',()=>leave(home));
  bind('parents',()=>leave(panel));
  bind('profiles',()=>leave(choose));
}
const labels=levelLabels;
const levelLabel=p=>{const level=readingLevel(p.model);return 'Nivel '+level+' · '+labels[level]};
function choose() {
  db=null;
  setScreen('perfiles');
  shell('<section class="world-welcome"><p class="eyebrow">Tu próxima historia</p><h2>¿Quién va a leer?</h2><p>Elige tu personaje para entrar en tu mundo.</p></section>'+
    '<div class="profile-list">'+household.profiles.map((p,i)=>{
      const w=getWorld(p.world);
      return '<button class="profile-card world-'+w.id+'" data-profile="'+i+'"><span class="profile-avatar" aria-hidden="true">'+esc(p.avatar)+'</span><strong>'+esc(p.name)+'</strong><span class="profile-world">'+w.name+'</span><span class="profile-level">'+levelLabel(p)+'</span></button>';
    }).join('')+'</div><button id="add-profile" class="primary">＋ Crear perfil</button><p class="muted">Usa un apodo. Tu perfil se guarda en este navegador.</p>');
  root.querySelectorAll('[data-profile]').forEach(button=>button.onclick=()=>{
    db=household.profiles[Number(button.dataset.profile)];
    save();home();
  });
  bind('add-profile',()=>editProfile());
}
function worldPicks(selected) {
  return '<fieldset class="world-options"><legend>Elige tu mundo</legend><div class="world-options-grid">'+worlds.map(w=>
    '<label class="world-choice world-'+w.id+'"><input type="radio" name="world" value="'+w.id+'"'+(w.id===selected?' checked':'')+'><span class="world-choice-icon" aria-hidden="true">'+w.icon+'</span><strong>'+w.name+'</strong></label>'
  ).join('')+'</div></fieldset>';
}
function changeWorld() {
  setScreen('mundo');
  shell('<section class="panel"><h2>¿A qué mundo viajamos?</h2><p>Tu nivel y tus lecturas se guardan aunque cambies de mundo.</p><form id="world-form">'+worldPicks(getWorld(db.world).id)+'<div class="row"><button id="world-back" type="button">Volver</button><button class="primary">Entrar en mi mundo</button></div></form></section>');
  bind('world-back',home);
  root.querySelector('#world-form').addEventListener('submit',e=>{
    e.preventDefault();db.world=getWorld(new FormData(e.target).get('world')).id;home();save();
  });
}
function readingFields(value) {
  const prefs=readingOptions(value);
  const fields=[
    ['font','Tipo de letra',readingFonts],
    ['size','Tamaño de letra',[['normal','Normal'],['large','Grande'],['larger','Muy grande']]],
    ['spacing','Espacio entre letras',[['normal','Normal'],['roomy','Un poco más']]],
    ['punctuation','Inicio y final de frase',[['natural','Como en un libro'],['marked','Marcar mayúscula y punto'],['lines','Marcar y separar frases']]]
  ];
  return '<fieldset class="reading-settings"><legend>Cómo se ve la lectura</legend><div class="reading-fields">'+fields.map(([id,label,choices])=>
    '<label>'+label+'<select name="read-'+id+'">'+choices.map(([key,text])=>
    '<option value="'+key+'"'+(key===prefs[id]?' selected':'')+'>'+text+'</option>').join('')+'</select></label>'
  ).join('')+'</div><p class="muted">Prueba la letra y las pausas; no hay una combinación que funcione mejor para todos.</p><div id="reading-preview"><p class="muted">Vista previa</p><article class="story"></article><div class="cue-preview"><p class="reader-hint"><strong>💡 Pista:</strong> Lee la primera frase.</p><p class="reader-question">¿Qué lleva Mía?</p><p class="reader-answer-sample">Un farol</p></div></div></fieldset>';
}
function readFormat(form) {
  const data=new FormData(form);
  return readingOptions(Object.fromEntries(['font','size','spacing','punctuation'].map(key=>[key,data.get('read-'+key)])));
}
function castFields(value) {
  const cast=normalizeCast(value);
  return '<fieldset class="reading-settings"><legend>Nombres de los personajes</legend><label>Lista de nombres<select name="cast-mode">'+
    Object.entries(castPresets).map(([id,preset])=>'<option value="'+id+'"'+(id===cast.mode?' selected':'')+'>'+preset.label+'</option>').join('')+
    '</select></label><div class="reading-fields" id="custom-cast"'+(cast.mode==='custom'?'':' hidden')+'>'+
    slots.map((slot,i)=>'<label for="cast-'+slot+'">Nombre '+slot+' <input id="cast-'+slot+'" name="cast-'+slot+'" maxlength="24" autocomplete="off" value="'+esc(cast.names[i])+'"></label>').join('')+
    '</div><p class="muted" id="cast-preview"></p><p class="muted">Puedes usar apodos o dejar huecos. Los nombres personalizados no salen de este navegador ni se incluyen al exportar.</p></fieldset>';
}
function readCast(form) {
  const data=new FormData(form);
  return {mode:data.get('cast-mode'),names:slots.map(slot=>normalizeName(data.get('cast-'+slot)))};
}
function editProfile(profile,focusReading=false) {
  setScreen(!profile?'crear-perfil':focusReading?'ajustar-letra':'perfil');
  const avatar=profile?.avatar??avatars[household.profiles.length%avatars.length];
  shell('<h2>'+(profile?'Editar perfil':'Crear perfil')+'</h2><form id="profile-form" class="panel"><label for="profile-name">Apodo</label><input id="profile-name" name="name" required maxlength="24" autocomplete="off" value="'+esc(profile?.name??'')+'"><label for="profile-avatar">Dibujo</label><select id="profile-avatar" name="avatar">'+avatars.map((emoji,i)=>'<option value="'+emoji+'"'+(avatar===emoji?' selected':'')+'>'+emoji+' '+['Zorro','Gato','Unicornio','Rana','Búho','Panda'][i]+'</option>').join('')+'</select>'+worldPicks(getWorld(profile?.world).id)+readingFields(profile?.reading)+castFields(profile?.cast)+'<p id="profile-error" role="alert"></p><div class="row"><button id="cancel-profile" type="button">Volver</button><button class="primary">Guardar perfil</button></div></form>');
  bind('cancel-profile',profile?panel:choose);
  const form=root.querySelector('#profile-form');
  const preview=root.querySelector('#reading-preview');
  function showPreview() {
    const prefs=applyReadingStyle(preview,readFormat(form));
    renderReading(preview.querySelector('article'),'Mía lleva un farol. La luz brilla. ¿Qué verá al cruzar el puente?',prefs);
  }
  function showCast() {
    const cast=normalizeCast(readCast(form));
    form.querySelector('#custom-cast').hidden=cast.mode!=='custom';
    const fill=characterResolver(cast,{A:'Vera',B:'Teo',C:'Ariel'});
    form.querySelector('#cast-preview').textContent='Ejemplo: '+fill('{{A:Vera}} encuentra un mapa y llama a {{B:Teo}} y a {{C:Ariel}}.');
  }
  form.addEventListener('change',()=>{showPreview();showCast();});
  form.querySelector('#custom-cast').addEventListener('input',showCast);
  showPreview();showCast();
  if(focusReading)form.querySelector('[name=read-font]').focus();
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const name=cleanName(root.querySelector('#profile-name').value);
    const error=root.querySelector('#profile-error');
    if(!name){error.textContent='Escribe un apodo.';return;}
    if(household.profiles.some(p=>p!==profile&&p.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'))) {
      error.textContent='Ese apodo ya existe. Elige otro.';return;
    }
    const cast=readCast(form);
    const customNames=cast.names.filter(Boolean);
    if(cast.mode==='custom'&&(!customNames.every(validName)||new Set(customNames.map(n=>n.toLocaleLowerCase('es'))).size!==customNames.length)) {
      error.textContent='Usa letras, espacios, guiones o apóstrofos y pon nombres distintos.';
      form.querySelector('#custom-cast input').focus();return;
    }
    const selected=root.querySelector('#profile-avatar').value;
    if(profile){profile.name=name;profile.avatar=selected;db=profile;}
    else {db=createProfile(crypto.randomUUID(),name,selected);household.profiles.push(db);}
    db.world=getWorld(new FormData(e.target).get('world')).id;
    db.reading=readFormat(form);db.cast=normalizeCast(cast);if(profile)panel();else home();
  });
}
function home() {
  setScreen('inicio');
  item = null;
  const w=getWorld(db.world);
  const readingSaved=readingToResume();
  const routeGame=Object.keys(adventureScreens).find(id=>adventureScreens[id]===db.lastGame);
  const openPreview=routeGame&&db.openRoute?.[routeGame];
  const resumePizza=db.pizzaGame&&db.pizzaGame.index<6;
  const resumeLantern=usableLantern(db.lantern)&&db.lantern.phase!=='finished';
  const elfActive=story=>usableLantern(db[story.id],story)&&db[story.id].phase!=='finished';
  const elfPreference=[1,2].includes(db.elfLevel)?db.elfLevel:elfActive(elfStory)?2:1;
  const elvesByLevel={1:elfShortStory,2:elfStory};
  const getElfLabel=story=>elfActive(story)?'Retomar la búsqueda':'Buscar a los elfos';
  const firstElf=elvesByLevel[elfPreference];
  const elfPicker='<label class="game-level-picker" for="elf-level">Nivel del cuento <select id="elf-level">'+
    [[1,'Nivel 1 · 1 o 2 frases'],[2,'Nivel 2 · Versión original']].map(([n,label])=>
      '<option value="'+n+'"'+(n===elfPreference?' selected':'')+'>'+label+'</option>').join('')+'</select></label>';
  const card=(id,icon,title,text,label,restart='',extra='',between='',hideRestart=false)=>
    '<section class="panel game-card '+extra+'"><div class="game-card-title"><span class="game-icon" aria-hidden="true">'+icon+'</span><h3>'+title+'</h3></div><p>'+text+'</p>'+
    between+'<div class="game-actions"><button class="primary game-start" id="'+id+'">'+label+'</button>'+
    (restart?'<button class="game-restart" id="'+restart+'" aria-label="Nueva partida: '+title+'"'+(hideRestart?' hidden':'')+'>Nueva partida</button>':'')+'</div></section>';
  shell('<section class="world-hero"><div class="world-copy"><p class="eyebrow">El mundo de '+esc(db.name)+'</p><h2>'+w.name+'</h2><p>'+w.invitation+'</p><span class="level-pill">'+levelLabel(db)+'</span><div><button id="change-world">Cambiar mundo</button></div></div>'+
    '<div class="world-art" aria-hidden="true"><div class="world-orb">'+w.icon+'</div>'+w.stickers.map((icon,i)=>'<span class="sticker sticker-'+i+'">'+icon+'</span>').join('')+'</div></section>'+
    '<section class="game-library" aria-labelledby="home-games"><div class="row home-games-heading"><h2 id="home-games">Elige un juego</h2><div class="row home-shortcuts"><button id="home-map">🗺️ Mapa de historias</button>'+
    (openPreview?'<button id="home-resume-route">Volver a la ruta elegida</button>':'')+'</div></div><div class="game-cards">'+
    card('elves','🎄','El escondite de los elfos','Sigue las pistas y descubre qué travesura han preparado.',getElfLabel(firstElf),'elves-new','christmas-card',elfPicker,!elfActive(firstElf))+
    card('start','📖','Historias de mi mundo','Cinco retos de lectura a tu ritmo.',readingSaved?'Continuar lectura':'Jugar a las historias',readingSaved?'restart-reading':'','','<p class="game-level-note">Niveles 1 a 3</p>')+
    card('pizza','🍕','La pizza de la fiesta','Elige cómo será tu pizza y prepárala en seis capítulos.',resumePizza?'Retomar la pizza':'Jugar a la pizza',resumePizza?'pizza-new':'','',readingLevelBadge(pizzaLevel))+
    card('lantern','🏮','El farol perdido','Busca el farol por dos caminos y elige qué hacer al encontrarlo.',resumeLantern?'Retomar el cuento':'Jugar al cuento',resumeLantern?'lantern-new':'','',readingLevelBadge(lanternStory.level))+
    card('trace-launch','✏️','El camino de las letras','Practica cómo se dibuja una letra o un número.','Practicar trazos')+'</div></section>');
  bind('change-world',changeWorld);
  bind('trace-launch',launchTracing);
  bind('home-map',()=>storyMap());
  bind('home-resume-route',()=>launchAdventure(routeGame,undefined,true));
  const picker=root.querySelector('#elf-level');
  const pickedElf=()=>elvesByLevel[picker.value]??elfShortStory;
  picker.onchange=()=>{
    const story=pickedElf();
    db.elfLevel=story.level;save();
    root.querySelector('#elves').textContent=getElfLabel(story);
    root.querySelector('#elves-new').hidden=!elfActive(story);
  };
  bind('elves',()=>launchAdventure(pickedElf().id));
  bind('elves-new',()=>{
    const {id}=pickedElf();delete db[id];launchAdventure(id);
  });
  for(const id of ['lantern','pizza']){
    bind(id,()=>launchAdventure(id));
    bind(id+'-new',()=>{
      if(id==='pizza')delete db.pizzaGame;else delete db[id];
      launchAdventure(id);
    });
  }
  bind('start',()=>resumePractice());
  bind('restart-reading',()=>startPractice());
}
function launchTracing() {
  setScreen('trazos');
  playTracing(root,shell,home,db,save);
}
function launchAdventure(id,route,reopen=false) {
  const map=()=>storyMap(id);
  const adventure=adventureCatalog.find(a=>a.id===id);
  if(!adventure)return home();
  if(reopen)route=adventure.routes.find(r=>r.id===db.openRoute?.[id]);
  db.openRoute={...db.openRoute,[id]:route?.id};
  if(id==='elves'||id==='elves-short')db.elfLevel=adventure.level;
  setScreen(adventureScreens[id]);
  if(adventure.story)playLantern(root,shell,home,db,save,log,adventure.story,{route,map,reopen});
  else playPizza(root,shell,home,db.settings,log,db.reading,db.cast,{route,map,reopen,profile:db,save});
}
const personalizedReadings=()=>[...readBaseItems(db.cast),...readWorldItems(db.cast)];
const readingSlot=()=>manualReading?'single':'practice';
function readCheckpoint(kind) {
  return practiceCheckpoint(db.readingGames?.[kind],personalizedReadings(),kind,
    reading=>practiceEligible(reading,db.settings));
}
function readingToResume() {
  return [db.lastReading,db.lastReading==='single'?'practice':'single'].some(kind=>{
    const checked=readCheckpoint(kind);
    return checked&&checked.state.step<checked.state.marks.length;
  });
}
function storeReadingScroll() {
  if(screen!=='lectura'||!item)return;
  const saved=db?.readingGames?.[readingSlot()];
  if(saved?.readingId===item.id){saved.scroll=window.scrollY;save();}
}
function checkpoint(scroll=window.scrollY) {
  db.lastReading=readingSlot();
  db.readingGames??={};
  db.readingGames[readingSlot()]={readingId:item.id,step:session,marks:sessionSteps,order:answerOrder,
    attempt,help,hintShown,pendingFeedback,selectedVote,questionOpen,pendingCorrect,replay,scroll};
}
function resumePractice(reopen=false) {
  const slots=[db.lastReading,db.lastReading==='single'?'practice':'single'];
  const candidates=slots.map(kind=>[kind,readCheckpoint(kind)]);
  const entry=reopen?candidates[0]:candidates.find(([,c])=>c&&c.state.step<c.state.marks.length);
  if(!entry?.[1]){
    if(!reopen){startPractice();return;}
    setScreen('lectura');
    shell('<section class="panel"><h2>No se puede retomar esta lectura</h2><p>Puede que haya cambiado el catálogo o los filtros de Familia. El progreso anterior sigue guardado.</p><div class="row"><button id="back">← Inicio</button><button class="primary" id="start-new">Nueva partida</button></div></section>');
    bind('back',home);bind('start-new',()=>startPractice());return;
  }
  const [kind,{state,reading}]=entry;
  manualReading=kind==='single';
  session=state.step;sessionSteps=[...state.marks];sessionCorrect=sessionSteps.filter(mark=>mark==='correct').length;
  if(session===sessionSteps.length){setScreen('lectura');renderReadingEnd(reading.level);return;}
  next(reading,state);
}
function startPractice(chosen) {
  if(chosen){
    const pending=readCheckpoint('single');
    if(pending?.reading.id===chosen.id&&pending.state.step===0){db.lastReading='single';setScreen('lectura');resumePractice(true);return;}
  }
  manualReading=Boolean(chosen);
  session=0;sessionCorrect=0;sessionSteps=Array(chosen?1:5).fill('pending');next(chosen);
}
function next(chosen,restored) {
  const w=getWorld(db.world);
  const pool=readingsFor(db.world,personalizedReadings());
  const settings={...db.settings,world:w.id};
  item=chosen??select(pool,db.model,db.events,settings);
  if(!item){shell('<p>No hay actividades compatibles con los filtros.</p><button id="back">Volver</button>');bind('back',home);return}
  const canReplace=!manualReading&&pool.some(other=>other.id!==item.id&&practiceEligible(other,settings));
  attempt=restored?.attempt??0;help=restored?.help===true;hintShown=restored?.hintShown===true;
  pendingFeedback=restored?.pendingFeedback??null;selectedVote=restored?.selectedVote??null;
  const credited=sessionSteps[session]==='correct';
  replay=credited&&restored?.replay===true;
  pendingCorrect=restored?.pendingCorrect===true;
  done=pendingCorrect||(credited&&!replay);
  questionOpen=restored?.questionOpen===true||done||pendingFeedback!==null;
  lastInteraction=performance.now();
  const rightIndex=item.answers.indexOf(item.correct);
  answerOrder=restored?.order??item.answers.map((_,index)=>index);
  if(!restored)for(let i=answerOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[answerOrder[i],answerOrder[j]]=[answerOrder[j],answerOrder[i]]}
  const answers=answerOrder.map(index=>({text:item.answers[index],index}));
  checkpoint(restored?.scroll??0);setScreen('lectura');
  if(!restored)log('started');
  const quiz=questionGateMarkup('<h2 tabindex="-1" id="reading-question" class="reader-question">'+esc(item.question)+'</h2><div class="answers">'+
    answers.map((answer,i)=>'<button data-answer="'+i+'">'+esc(answer.text)+'</button>').join('')+'</div><button id="hint">💡 Pista</button>');
  const alternative=manualReading?'<button id="change-reading">Volver al mapa</button>':canReplace?'<button id="change-reading">Cambiar lectura</button>':'';
  shell('<p class="world-trail"><span aria-hidden="true">'+w.icon+'</span> '+w.name+'</p>'+readingRunMeta('<span>'+(manualReading?'Lectura elegida':'Reto '+(session+1)+' de '+sessionSteps.length)+'</span>',item.level)+'<div id="reading-steps">'+stepsMarkup(sessionSteps,session)+'</div><article tabindex="-1" id="reading-story" class="story">'+esc(item.text)+'</article>'+readingHintMarkup('message')+
    quiz+(alternative?'<div class="row">'+alternative+'</div>':''),'practice');
  const gate=bindQuestionGate(root,{revealed:questionOpen,onChange:open=>{questionOpen=open;checkpoint();save();}});
  enableWordAudio(root.querySelector('#reading-story'),item.text,()=>{help=true;checkpoint();save();},db.reading,privateCharacterWords(db.cast));
  function mark(state) {
    sessionSteps[session]=state;
    root.querySelector('#reading-steps').innerHTML=stepsMarkup(sessionSteps,session);
  }
  function showHint() {
    if(done)return;
    help=true;hintShown=true;checkpoint();log('hint');
    showReadingHint(root.querySelector('#message'),item.hint);
  }
  function dismissFeedback() {
    pendingFeedback=null;checkpoint();save();
  }
  function changeReading() {
    if(done||credited)return;
    if(manualReading) {
      const level=item.level;
      leave(()=>storyMap('level-'+level));
      return;
    }
    const replacement=select(pool,db.model,db.events,{...settings,excludeItem:item.id});
    if(!replacement)return;
    mark('pending');
    next(replacement);
  }
  function recordAnswer(correct) {
    attempt++;
    if(!manualReading)db.model=update(db.model,item,{first:attempt===1,correct,help});
    mark(correct?'correct':'retry');
    if(correct)sessionCorrect++;
    checkpoint();
    log('answer',{correct,attempt,help,gapMs:performance.now()-lastInteraction});
    if(correct)log('completed',{words:countWords(item.text),timeSource:'clock',attempt,help});
    lastInteraction=performance.now();
  }
  function feedback(silent=false) {
    if(done) {
      answerDialog(root,{
        correct:true,silent,message:'Encontraste la respuesta.',next:session===sessionSteps.length-1?'Terminar':'Siguiente reto',
        onNext:vote=>{
          pendingCorrect=false;replay=false;
          if(!credited)recordAnswer(true);
          if(vote===null)log('feedback.omitted');else log('feedback',{value:vote});
          advance();
        },
        onRetry:()=>{
          done=false;pendingCorrect=false;pendingFeedback=null;selectedVote=null;
          replay=credited;questionOpen=false;gate.reset();checkpoint();save();
        },
        initialVote:selectedVote,onVoteChange:vote=>{selectedVote=vote;checkpoint();save();}
      });
    } else {
      answerDialog(root,{silent,message:'Vuelve a mirar el texto o pide una pista.',
        onRetry:()=>{const button=root.querySelector('[data-answer="'+pendingFeedback+'"]');dismissFeedback();button?.focus();},
        onHint:()=>{dismissFeedback();showHint();},
        onNext:!credited&&(manualReading||canReplace)?()=>{dismissFeedback();changeReading();}:undefined,
        alternativeLabel:manualReading?'Volver al mapa':'Cambiar lectura'});
    }
  }
  root.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>{
    if(!gate.isOpen()||done||root.querySelector('.answer-dialog'))return;
    stopReading();
    pendingFeedback=Number(button.dataset.answer);
    if(answers[pendingFeedback].index===rightIndex) {
      done=true;pendingCorrect=true;checkpoint();save();
    } else if(!credited)recordAnswer(false);
    else {checkpoint();save();}
    feedback();
  });
  bind('hint',showHint);
  bind('change-reading',changeReading);
  if(credited)root.querySelector('#change-reading')?.setAttribute('hidden','');
  root.querySelector('#reading-story').focus({preventScroll:true});
  if(hintShown)showReadingHint(root.querySelector('#message'),item.hint);
  if(restored?.scroll)window.scrollTo(0,restored.scroll);
  if(done||pendingFeedback!==null)feedback(true);
}
function advance() {
  session++;
  if(session<sessionSteps.length){next();return}
  checkpoint(0);
  if(sessionCorrect&&!manualReading)log('session.completed');else save();
  renderReadingEnd(item.level);
}
function renderReadingEnd(currentLevel) {
  item=null;
  shell('<section class="panel"><h2 tabindex="-1" id="reading-end">🌟 '+(manualReading?'¡Lectura completada!':'¡Práctica terminada!')+'</h2>'+(manualReading?readingLevelBadge(currentLevel):'')+stepsMarkup(sessionSteps,-1)+'<p>Lecturas completadas: '+sessionCorrect+' de '+sessionSteps.length+'.</p><div class="row"><button id="back">← Inicio</button><button id="end-map">Mapa de historias</button>'+(!manualReading?'<button class="primary" id="again">Otra partida</button>':'')+'</div></section>',null,true);
  bind('back',home);bind('end-map',()=>storyMap(manualReading?'level-'+currentLevel:'readings'));bind('again',()=>startPractice());
  root.querySelector('#reading-end').focus();
}
function storyMap(open='') {
  db.mapSection=open??'';
  setScreen('mapa');
  const readings=personalizedReadings();
  const recent=catalogProgress(db.events);
  const status=(kind,label)=>'<span class="catalog-status status-'+kind+'"><span aria-hidden="true">'+
    ({pending:'○',active:'◐',skipped:'↪',complete:'✓'}[kind])+'</span> '+label+'</span>';
  const readingStatus=n=>status(['pending','active','skipped','complete'][n??0],['Pendiente','Empezada','Saltada','Superada'][n??0]);
  const adventures=adventureCatalog.map(a=>{
    const current=a.story&&usableLantern(db[a.id],a.story)&&db[a.id].phase!=='finished'?db[a.id]:null;
    const available=a.story?lanternAllowed(db.settings,personalizeStory(a.story,db.cast)):pizzaAllowed(db.settings,db.cast);
    const routeCount=a.routes.filter(r=>recent.routes.has(a.id+'/'+r.id)).length;
    const finished=recent.finishes.get(a.id)??0;
    const marker=current?status('active','En curso · capítulo '+(a.story.nodes[current.node].step+1)+' de '+a.total):
      routeCount||finished?status('complete','Con finales alcanzados'):a.chapters.some(c=>recent.chapters.has(a.id+'/'+c.id))?status('active','Empezada'):status('pending','Pendiente');
    return '<details class="panel catalog-group" id="map-'+a.id+'"'+(open===a.id?' open':'')+'><summary><strong>'+a.icon+' '+a.title+'</strong>'+readingLevelBadge(a.level)+'<span>'+marker+' '+a.total+' capítulos por partida · '+routeCount+'/'+a.routes.length+' rutas registradas</span></summary>'+
      (!available?'<p class="muted">No disponible con los filtros actuales de Familia.</p>':'')+
      '<button data-free="'+a.id+'" aria-label="'+(current?'Retomar':'Jugar')+' '+esc(a.title)+' · Nivel '+a.level+'"'+(available?'':' disabled')+'>'+(current?'Retomar cuento':'Jugar eligiendo sobre la marcha')+'</button>'+
      '<h3>Rutas y variantes</h3>'+(current?'<p class="muted">Probar una ruta no cambia el punto guardado del cuento.</p>':'')+'<ul class="catalog-list">'+a.routes.map(r=>{
        const plays=recent.routes.get(a.id+'/'+r.id)??0;
        return '<li><div><strong>'+esc(r.label)+'</strong><div class="catalog-meta">'+(plays?status('complete','Final alcanzado · '+plays+(plays===1?' vez':' veces')):status('pending','Sin final registrado'))+'</div></div><button data-game="'+a.id+'" data-map-route="'+esc(r.id)+'" aria-label="'+(plays?'Repetir ':'Probar ')+esc(r.label)+'"'+(available?'':' disabled')+'>'+(plays?'Repetir':'Probar')+'</button></li>';
      }).join('')+'</ul>'+
      '<details><summary>Ver todos los capítulos y su estado</summary><ul class="catalog-list">'+a.chapters.map(c=>
        '<li><div><strong>'+(c.step+1)+'. '+esc(c.title)+'</strong><div class="catalog-meta">'+readingStatus(recent.chapters.get(a.id+'/'+c.id))+'</div></div></li>'
      ).join('')+'</ul></details></details>';
  }).join('');
  const levels=[1,2,3].map(level=>{
    const group=readings.filter(r=>r.level===level);
    const count=group.filter(r=>recent.readings.get(r.id)===3).length;
    return '<details id="map-level-'+level+'"'+(open==='level-'+level?' open':'')+'><summary>Nivel '+level+' · '+labels[level]+' ('+count+'/'+group.length+' superadas)</summary><ul class="catalog-list">'+group.map(r=>{
      const available=practiceEligible(r,db.settings);
      const played=recent.readings.get(r.id)===3;
      const title=r.text.match(/^.*?[.!?](?=\s|$)/u)?.[0]??r.text;
      return '<li><div><strong>'+esc(title)+'</strong><div class="catalog-meta">'+readingStatus(recent.readings.get(r.id))+'<span>'+esc(r.world?getWorld(r.world).name:'Todos los mundos')+(available?'':' · Filtrada')+'</span></div></div><button data-reading="'+r.id+'" aria-label="'+(played?'Repetir: ':'Leer: ')+esc(title)+'"'+(available?'':' disabled')+'>'+(played?'Repetir':'Leer')+'</button></li>';
    }).join('')+'</ul></details>';
  }).join('');
  shell('<section class="catalog"><h2 tabindex="-1" id="catalog-title">🗺️ Mapa de historias</h2><p>'+esc(db.name)+' · '+levelLabel(db)+'</p><p class="muted">La barra de cada partida solo muestra sus pasos. Aquí puedes elegir una lectura, ver el progreso y probar cualquier ruta sin desbloquear niveles.</p><div class="row catalog-launch"><button id="catalog-home">← Inicio</button><button id="catalog-family">Familia</button></div>'+
    '<h3>Aventuras con capítulos</h3>'+adventures+
    '<p class="muted">El mapa distingue llegar a un final y acertar cada capítulo. Las rutas cuentan desde esta actualización; las lecturas y capítulos anteriores conservan su propio historial.</p>'+
    '<details class="panel catalog-group" id="map-readings"'+(open.startsWith('level-')||open==='readings'?' open':'')+'><summary><strong>📖 Lecturas cortas</strong><span>'+readings.length+' textos · 3 niveles de dificultad</span></summary><p class="muted">En una partida normal el juego elige cinco textos. Desde aquí eliges uno sin recalcular el nivel del perfil.</p>'+levels+'</details></section>');
  bind('catalog-home',home);bind('catalog-family',panel);
  root.querySelectorAll('[data-free]').forEach(button=>button.onclick=()=>launchAdventure(button.dataset.free));
  root.querySelectorAll('[data-map-route]').forEach(button=>button.onclick=()=>{
    const a=adventureCatalog.find(a=>a.id===button.dataset.game);
    const route=a.routes.find(r=>r.id===button.dataset.mapRoute);
    if(route)launchAdventure(a.id,route);
  });
  root.querySelectorAll('[data-reading]').forEach(button=>button.onclick=()=>startPractice(readings.find(r=>r.id===button.dataset.reading)));
  const target=open?document.getElementById('map-'+open)?.querySelector('summary'):null;
  (target??root.querySelector('#catalog-title')).focus();
  if(target)target.scrollIntoView({block:'start'});
}
function panel() {
  setScreen('familia');
  const resume=gameScreen(db.lastGame)?'<button class="primary" id="family-resume">'+(db.lastGame==='lectura'?'Volver a la lectura':'Volver a la partida')+'</button>':'';
  const e=engagement(db.events);
  const n=summarize(db,items,period);
  const fmt=new Intl.NumberFormat('es-ES');
  const card=(label,number,detail='')=>'<div class="metric-card"><dt>'+label+'</dt><dd>'+number+'</dd>'+(detail?'<dd class="muted">'+detail+'</dd>':'')+'</div>';
  shell('<h2>Panel familiar</h2><p>'+esc(db.name)+' · '+levelLabel(db)+'</p><div class="row profile-tools">'+resume+'<button id="family-map">🗺️ Mapa de historias</button><button id="edit-profile">Editar perfil</button><button id="adjust-reading">🔤 Ajustar lectura</button></div>'+
    '<section class="panel"><h3>Actividad de lectura</h3><label for="metric-period">Periodo</label><select id="metric-period">'+
    [['all','Desde el inicio'],['week','Últimos 7 días'],['today','Hoy']].map(([value,label])=>'<option value="'+value+'"'+(period===value?' selected':'')+'>'+label+'</option>').join('')+
    '</select><dl class="metrics-grid">'+
    card('Partidas terminadas',fmt.format(n.games),n.practice+' de práctica · '+(n.pizza+n.lantern+n.elves)+' de aventuras')+
    card('Lecturas completadas',fmt.format(n.readings))+
    card('Palabras de esas lecturas',fmt.format(n.words))+
    card('Tiempo con el juego visible',duration(n.visibleMs))+
    card('Tiempo total de partida',duration(n.totalMs),'Incluye tiempo en segundo plano')+
    card('Pistas pedidas',fmt.format(n.hints),n.skips+' lecturas saltadas')+
    '</dl><p class="muted">Las palabras se cuentan en los textos superados, también si se repiten. El tiempo visible no mide la atención.</p></section>'+
    '<details class="panel"><summary>Detalle de la práctica (histórico)</summary><p>👍 '+e.likes+' · 👎 '+e.dislikes+'</p><p class="muted">Estimaciones orientativas, no diagnósticas.</p>'+
    Object.entries(db.model).map(([k,s])=>'<p>'+({literal:'Comprensión literal',inference:'Inferencias',vocabulary:'Vocabulario',sequence:'Secuencias'})[k]+': '+
      (s.n?Math.round(s.a/(s.a+s.b)*100)+'% estimado · '+s.n+' observaciones':'Sin evidencia')+'</p>').join('')+'</details>'+
    '<section class="panel"><label>Máximo de palabras del texto <input id="words" type="number" min="1" max="100" value="'+db.settings.maxWords+'"></label><label>Evitar temporalmente texto que contenga <input id="avoid" value="'+esc(db.settings.avoid)+'"></label><button id="settings">Guardar ajustes</button></section>'+
    '<div class="row"><button id="export">Exportar datos</button><button id="back">Volver al inicio</button></div>');
  root.querySelector('#metric-period').addEventListener('change',event=>{
    period=event.target.value;panel();root.querySelector('#metric-period').focus();
  });
  bind('family-resume',()=>{setScreen(db.lastGame);renderScreen(db.lastGame);});
  bind('family-map',()=>storyMap());
  bind('edit-profile',()=>editProfile(db));
  bind('adjust-reading',()=>editProfile(db,true));
  bind('settings',()=>{db.settings.maxWords=Math.max(1,Math.min(100,Number(document.getElementById('words').value)||100));db.settings.avoid=document.getElementById('avoid').value.trim();save();panel();});
  bind('export',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(publicBackup(db),null,2)],{type:'application/json'}));a.download='ludoteca-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});
  bind('back',home);
}
function restoreNavigation(fromHistory=false) {
  if(fromHistory){storeReadingScroll();clock.change(db,null);item=null;}
  const name=screenOnLoad(location.hash,household.screen);
  restoring=true;
  try {renderScreen(name,history.state?.profileId??household.activeProfile);}
  finally {restoring=false;}
}
history.scrollRestoration='manual';
window.addEventListener('popstate',()=>restoreNavigation(true));
restoreNavigation();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // La instalación no es necesaria para jugar en el navegador.
  });
}
