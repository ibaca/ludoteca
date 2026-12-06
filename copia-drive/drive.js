import {createBackup,createDriveClient,driveScope,validClientId} from '../src/drive-backup.js';

const $=id=>document.getElementById(id);
const clientKey='ludoteca-drive-oauth-client';
const status=text=>{$('status').textContent=text;};
let sdk,tokenClient,session,reviewed,busy=false,localReady=false;
try {$('client-id').value=localStorage.getItem(clientKey)??'';} catch {}
$('config').open=true;

function previewLocal(){
  try{
    const b=createBackup(localStorage);
    localReady=true;
    $('profiles-status').textContent=b.profiles.length+' perfil(es) disponibles en este dispositivo.';
  }catch(e){localReady=false;$('profiles-status').textContent=e.message;}
}
function controls(){
  const connected=Boolean(session);
  $('connect').disabled=!tokenClient||busy;
  $('disconnect').hidden=!connected;
  $('disconnect').disabled=busy;
  $('save').disabled=!connected||busy||!localReady;
  $('local').disabled=busy||!localReady;
  $('refresh').disabled=!connected||busy;
  $('backup').disabled=!connected||busy;
  $('review').disabled=!connected||busy||!$('backup').value;
  $('download').disabled=!reviewed||busy;
  $('client-id').disabled=busy||connected;
  $('prepare').disabled=busy||connected;
}
function loadGoogle(){
  if(globalThis.google?.accounts?.oauth2)return Promise.resolve();
  if(!sdk)sdk=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const fail=()=>{
      clearTimeout(timer);script.remove();sdk=undefined;
      reject(new Error('No se pudo cargar Google. Comprueba la conexión o el bloqueador de contenido.'));
    };
    const timer=setTimeout(fail,12000);
    script.async=true;
    script.src='https://accounts.google.com/gsi/client';
    script.onload=()=>{clearTimeout(timer);if(globalThis.google?.accounts?.oauth2)resolve();else fail();};
    script.onerror=fail;
    document.head.append(script);
  });
  return sdk;
}
function clearReview(){reviewed=undefined;$('review-status').textContent='';}
function resetList(message='Pulsa Ver copias en Drive'){
  $('backup').replaceChildren(new Option(message,''));
  clearReview();
}
function disconnect(message){
  session=undefined;resetList('Conecta Google primero');status(message);controls();
}
function fileDownload(payload){
  const href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=href;link.download='ludoteca-'+payload.createdAt.slice(0,10)+'.json';
  link.click();setTimeout(()=>URL.revokeObjectURL(href),3000);
}
function getDrive(){
  if(!session||Date.now()>=session.expiresAt){
    const error=new Error('La sesión de Google ha caducado. Vuelve a conectar.');
    error.status=401;throw error;
  }
  return session.drive;
}
async function run(action){
  if(busy)return;
  busy=true;controls();
  try{await action();}
  catch(e){if(e.status===401)disconnect(e.message);else status(e.message==='Failed to fetch'?'Revisa la conexión y vuelve a intentarlo.':e.message);}
  finally{busy=false;controls();}
}
const dateFormat=new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeStyle:'short'});
async function list(){
  resetList();
  const files=await getDrive().list();
  $('backup').replaceChildren(new Option(files.length?'Elige una copia':'Todavía no hay copias',''));
  for(const file of files){
    if(typeof file.id!=='string'||!Number.isFinite(Date.parse(file.createdTime)))continue;
    const label=dateFormat.format(new Date(file.createdTime));
    $('backup').append(new Option(label,file.id));
  }
  return files.length;
}
let connectTimer;
function oauthEnd(){
  clearTimeout(connectTimer);busy=false;controls();
}
$('prepare').onclick=()=>run(async()=>{
  tokenClient=undefined;
  const setup=$('client-id').value.trim();
  if(!validClientId(setup))throw new Error('Pega el ID de cliente web completo de Google OAuth, no el secreto.');
  status('Cargando el acceso de Google…');
  await loadGoogle();
  const oauth=globalThis.google.accounts.oauth2;
  tokenClient=oauth.initTokenClient({client_id:setup,scope:driveScope,include_granted_scopes:false,
    callback:r=>{
      if(!busy)return;
      if(r.error||!r.access_token||!oauth.hasGrantedAllScopes(r,driveScope)){
        disconnect('Google no concedió acceso a la carpeta de Ludoteca.');oauthEnd();return;
      }
      const lifetime=Math.max(0,Number(r.expires_in)||0)*1000;
      session={drive:createDriveClient(r.access_token),expiresAt:Date.now()+lifetime};
      resetList();status('Google conectado en esta pestaña. Ya puedes guardar o ver copias.');oauthEnd();
    },
    error_callback:e=>{
      if(!busy)return;
      status(e.type==='popup_failed_to_open'?'No se abrió Google. Permite ventanas emergentes o prueba desde Chrome o Safari.':
        'No se completó el acceso a Google. Puedes intentarlo de nuevo.');oauthEnd();
    }});
  try {localStorage.setItem(clientKey,setup);} catch {}
  status('Listo. Pulsa Conectar Google y elige la cuenta del adulto.');
});
$('client-id').oninput=()=>{tokenClient=undefined;controls();};
$('connect').onclick=()=>{
  if(!tokenClient||busy)return;
  session=undefined;resetList('Conecta Google primero');
  busy=true;controls();status('Completa la autorización en la ventana de Google.');
  connectTimer=setTimeout(()=>{if(busy){status('La autorización de Google no se completó. Vuelve a conectar.');oauthEnd();}},120000);
  try{tokenClient.requestAccessToken({prompt:'select_account'});}catch(e){status(e.message);oauthEnd();}
};
$('disconnect').onclick=()=>disconnect('Modo local. No se han borrado copias ni revocado el acceso en Google.');
$('backup').onchange=()=>{clearReview();controls();};
$('local').onclick=()=>run(async()=>{fileDownload(createBackup(localStorage));status('Copia local descargada.');});
$('save').onclick=()=>run(async()=>{
  const drive=getDrive();
  await drive.save(createBackup(localStorage));
  status('Copia guardada en tu Drive. Las copias anteriores siguen disponibles.');
});
$('refresh').onclick=()=>run(async()=>{const count=await list();status(count?count+' copia(s) reciente(s) encontradas.':'Todavía no hay copias en esta cuenta.');});
$('review').onclick=()=>run(async()=>{
  clearReview();
  reviewed=await getDrive().read($('backup').value);
  const names=reviewed.profiles.map(p=>p.name||'Sin nombre');
  $('review-status').textContent=dateFormat.format(new Date(reviewed.createdAt))+' · '+names.length+
    ' perfil(es): '+names.join(', ')+'. No se ha modificado el guardado local.';
});
$('download').onclick=()=>{if(reviewed)fileDownload(reviewed);};
window.addEventListener('focus',()=>{previewLocal();controls();});
previewLocal();controls();
