import {countWords, gameClock, summarize, duration} from './metrics.js';
import {playPizza} from './pizza.js';
import {key, avatars, cleanName, readProfiles, createProfile} from './profiles.js';
import {update,select,engagement,readingLevel} from './engine.js?v=3';
import {items as forestItems} from './content.js';
import {getWorld, worlds, worldItems, readingsFor} from './worlds.js';
const items=[...forestItems,...worldItems];
const root=document.querySelector('#app');
const household=readProfiles(localStorage);
let db, item, attempt, help, done, vote, session, sessionCorrect, lastInteraction, period='all';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(household));return true}catch{
  root.querySelector('#storage-warning')?.removeAttribute('hidden');return false;
}};
const clock=gameClock({now:()=>Date.now(),visible:()=>!document.hidden,persist:save});
setInterval(()=>clock.flush(),15000);
document.addEventListener('visibilitychange',()=>clock.visibility());
window.addEventListener('pagehide',()=>clock.suspend());
window.addEventListener('pageshow',e=>{if(e.persisted)clock.resume();});
const log=(type,extra={})=>{db.events.push({type,at:Date.now(),item:item?.id,...extra});save()};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bind(id,fn){document.getElementById(id)?.addEventListener('click',fn)}
function leave(next) {
  clock.change(db,null);
  if(item&&!done)log('paused');
  item=null;
  next();
}
function shell(html,mode=null) {
  clock.change(db,mode);
  document.body.dataset.world=getWorld(db?.world).id;
  root.innerHTML='<header><h1 class="brand"><span aria-hidden="true">✦</span> Ludoteca</h1>'+(db?'<nav class="row" aria-label="Perfil y familia"><button id="profiles">Cambiar perfil</button><button id="parents">Familia</button></nav>':'')+'</header><p id="storage-warning" role="alert" hidden>No se ha podido guardar el progreso. Revisa el almacenamiento del navegador.</p>'+html;
  bind('parents',()=>leave(panel));
  bind('profiles',()=>leave(choose));
}
const labels=['','Primeras frases','Lecturas breves','Pequeñas historias'];
const levelLabel=p=>{const level=readingLevel(p.model);return 'Nivel '+level+' · '+labels[level]};
function choose() {
  db=null;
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
  shell('<section class="panel"><h2>¿A qué mundo viajamos?</h2><p>Tu nivel y tus lecturas se guardan aunque cambies de mundo.</p><form id="world-form">'+worldPicks(getWorld(db.world).id)+'<div class="row"><button id="world-back" type="button">Volver</button><button class="primary">Entrar en mi mundo</button></div></form></section>');
  bind('world-back',home);
  root.querySelector('#world-form').addEventListener('submit',e=>{
    e.preventDefault();db.world=getWorld(new FormData(e.target).get('world')).id;home();save();
  });
}
function editProfile(profile) {
  const avatar=profile?.avatar??avatars[household.profiles.length%avatars.length];
  shell('<h2>'+(profile?'Editar perfil':'Crear perfil')+'</h2><form id="profile-form" class="panel"><label for="profile-name">Apodo</label><input id="profile-name" name="name" required maxlength="24" autocomplete="off" value="'+esc(profile?.name??'')+'"><label for="profile-avatar">Dibujo</label><select id="profile-avatar" name="avatar">'+avatars.map((emoji,i)=>'<option value="'+emoji+'"'+(avatar===emoji?' selected':'')+'>'+emoji+' '+['Zorro','Gato','Unicornio','Rana','Búho','Panda'][i]+'</option>').join('')+'</select>'+worldPicks(getWorld(profile?.world).id)+'<p id="profile-error" role="alert"></p><div class="row"><button id="cancel-profile" type="button">Volver</button><button class="primary">Guardar perfil</button></div></form>');
  bind('cancel-profile',profile?panel:choose);
  root.querySelector('#profile-form').addEventListener('submit',e=>{
    e.preventDefault();
    const name=cleanName(root.querySelector('#profile-name').value);
    const error=root.querySelector('#profile-error');
    if(!name){error.textContent='Escribe un apodo.';return;}
    if(household.profiles.some(p=>p!==profile&&p.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'))) {
      error.textContent='Ese apodo ya existe. Elige otro.';return;
    }
    const selected=root.querySelector('#profile-avatar').value;
    if(profile){profile.name=name;profile.avatar=selected;db=profile;}
    else {db=createProfile(crypto.randomUUID(),name,selected);household.profiles.push(db);}
    db.world=getWorld(new FormData(e.target).get('world')).id;
    home();save();
  });
}
function home() {
  item = null;
  const w=getWorld(db.world);
  shell('<section class="world-hero"><div class="world-copy"><p class="eyebrow">El mundo de '+esc(db.name)+'</p><h2>'+w.name+'</h2><p>'+w.invitation+'</p><span class="level-pill">'+levelLabel(db)+'</span><div><button id="change-world">Cambiar mundo</button></div></div>'+
    '<div class="world-art" aria-hidden="true"><div class="world-orb">'+w.icon+'</div>'+w.stickers.map((icon,i)=>'<span class="sticker sticker-'+i+'">'+icon+'</span>').join('')+'</div></section>'+
    '<div class="game-cards"><section class="panel game-card"><span class="game-icon" aria-hidden="true">📖</span><h3>Historias de mi mundo</h3><p>Cinco retos de lectura a tu ritmo.</p><button class="primary" id="start">Jugar a las historias</button></section>'+
    '<section class="panel game-card"><span class="game-icon" aria-hidden="true">🍕</span><h3>La pizza de la fiesta</h3><p>Elige cómo será tu pizza y prepárala en seis capítulos.</p><button id="pizza">Jugar a la pizza</button></section></div>');
  bind('change-world',changeWorld);
  bind('pizza', () => playPizza(root, shell, home, db.settings, log));
  bind('start', () => { session = 0; sessionCorrect = 0; next(); });
}
function next(){item=select(readingsFor(db.world,items),db.model,db.events,{...db.settings,world:getWorld(db.world).id});if(!item){shell('<p>No hay actividades compatibles con los filtros.</p><button id="back">Volver</button>');bind('back',home);return}
attempt=0;help=false;done=false;vote=null;lastInteraction=performance.now();log('started');
const answers=[...item.answers];for(let i=answers.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[answers[i],answers[j]]=[answers[j],answers[i]]}
shell('<p class="world-trail"><span aria-hidden="true">'+getWorld(db.world).icon+'</span> '+getWorld(db.world).name+'</p><p class="muted">Reto · '+(session+1)+' de 5 · Lectura de nivel '+item.level+'</p><progress max="5" value="'+session+'"></progress><article class="story">'+esc(item.text)+'</article><h2>'+esc(item.question)+'</h2><div class="answers">'+answers.map((a,i)=>'<button data-answer="'+i+'">'+esc(a)+'</button>').join('')+'</div><p id="message" aria-live="polite"></p><div class="row"><button id="hint">💡 Pista</button><button id="skip">Otra historia</button></div><div id="after"></div>','practice');
root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(done)return;attempt++;const correct=answers[Number(b.dataset.answer)]===item.correct;log('answer',{correct,attempt,help,gapMs:performance.now()-lastInteraction});db.model=update(db.model,item,{first:attempt===1,correct,help});save();lastInteraction=performance.now();document.getElementById('message').textContent=correct?'¡Has encontrado la respuesta!':'Vuelve a leer la historia. Puedes pedir una pista.';if(correct)complete()});
bind('hint',()=>{if(done)return;help=true;log('hint');document.getElementById('message').textContent=item.hint});bind('skip',()=>{if(!done){log('skipped');advance()}})}
function complete(){done=true;sessionCorrect++;log('completed',{words:countWords(item.text),timeSource:'clock',attempt,help});root.querySelectorAll('[data-answer],#hint,#skip').forEach(b=>b.disabled=true);document.getElementById('after').innerHTML='<section class="panel feedback"><p>¿Te ha gustado?</p><div class="row"><button id="like" aria-label="Me gusta" aria-pressed="false">👍</button><button id="dislike" aria-label="No me gusta" aria-pressed="false">👎</button><button class="primary" id="continue">Continuar</button></div></section>';for(const [id,value] of [['like',1],['dislike',-1]])bind(id,()=>{vote=value;document.getElementById('like').setAttribute('aria-pressed',String(value===1));document.getElementById('dislike').setAttribute('aria-pressed',String(value===-1));document.getElementById('like').style.background=value===1?'#c5e8ce':'';document.getElementById('dislike').style.background=value===-1?'#f5d9c9':''});bind('continue',()=>{if(vote!==null)log('feedback',{value:vote});else log('feedback.omitted');advance()})}
function advance(){session++;if(session<5)next();else{if(sessionCorrect)log('session.completed');item=null;shell('<section class="panel"><h2>🌟 ¡Aventura terminada!</h2><p>Lecturas completadas: '+sessionCorrect+' de 5.</p><button id="back">Descansar</button><button class="primary" id="again">Otra aventura</button></section>');bind('back',home);bind('again',()=>{session=0;sessionCorrect=0;next()})}}
function panel() {
  const e=engagement(db.events);
  const n=summarize(db,items,period);
  const fmt=new Intl.NumberFormat('es-ES');
  const card=(label,number,detail='')=>'<div class="metric-card"><dt>'+label+'</dt><dd>'+number+'</dd>'+(detail?'<dd class="muted">'+detail+'</dd>':'')+'</div>';
  shell('<h2>Panel familiar</h2><p>'+esc(db.name)+' · '+levelLabel(db)+'</p><button id="edit-profile">Editar perfil</button>'+
    '<section class="panel"><h3>Actividad de lectura</h3><label for="metric-period">Periodo</label><select id="metric-period">'+
    [['all','Desde el inicio'],['week','Últimos 7 días'],['today','Hoy']].map(([value,label])=>'<option value="'+value+'"'+(period===value?' selected':'')+'>'+label+'</option>').join('')+
    '</select><dl class="metrics-grid">'+
    card('Partidas terminadas',fmt.format(n.games),n.practice+' de práctica · '+n.pizza+' de aventuras')+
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
  bind('edit-profile',()=>editProfile(db));
  bind('settings',()=>{db.settings.maxWords=Math.max(1,Math.min(100,Number(document.getElementById('words').value)||100));db.settings.avoid=document.getElementById('avoid').value.trim();save();panel();});
  bind('export',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='ludoteca-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});
  bind('back',home);
}
choose();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // La instalación no es necesaria para jugar en el navegador.
  });
}
