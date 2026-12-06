import {qrcode} from './qrcode.mjs';
import {collectDescription,createLocalPeer,decodeDescription,parseDemo} from './peer.js';

const $=id=>document.getElementById(id);
let peer,channel,watchdog;
const status=message=>{$('status').textContent=message;};
function reset(message='Sin conexión.') {
  const old=peer;
  peer=undefined;channel=undefined;
  old?.close();
  clearTimeout(watchdog);
  $('send').disabled=true;$('finish').disabled=true;
  $('generated').hidden=true;$('output').value='';$('qr').replaceChildren();
  status(message);
}
function connectTimeout() {
  clearTimeout(watchdog);
  watchdog=setTimeout(()=>reset('No se pudo conectar. Comprueba que ambos dispositivos pueden verse en la Wi‑Fi; algunas redes de invitados lo bloquean.'),18000);
}
function setupChannel(p,dc) {
  if(dc.label!=='ludoteca-demo'){dc.close();return;}
  channel=dc;
  dc.onopen=()=>{
    if(peer!==p)return;
    clearTimeout(watchdog);
    $('send').disabled=false;
    $('finish').disabled=true;
    $('generated').hidden=true;$('output').value='';$('qr').replaceChildren();
    status('Conectado directamente. Ya puedes enviar el perfil de prueba.');
  };
  dc.onclose=()=>{if(peer===p)reset('Conexión cerrada. Crea una invitación nueva para volver a conectar.');};
  dc.onmessage=event=>{
    if(peer!==p)return;
    try {
      const d=parseDemo(event.data);
      $('theme').value=d.theme;
      $('readings').value=d.readings;
      $('received').textContent='Recibido: '+d.readings+' lecturas · '+d.theme+'.';
    } catch { $('received').textContent='Se ignoró un mensaje que no era un perfil de prueba válido.'; }
  };
}
function startPeer() {
  reset('Preparando conexión…');
  const p=peer=createLocalPeer();
  p.onconnectionstatechange=()=>{
    if(peer===p&&p.connectionState==='failed')reset('Falló la conexión directa. Comprueba la red y crea una invitación nueva.');
  };
  return p;
}
function showCode(code,offer) {
  $('output-label').textContent=offer?'Invitación para el segundo dispositivo':'Respuesta para el primer dispositivo';
  $('output').value=code;$('generated').hidden=false;
  $('qr').replaceChildren();
  if(!offer)return;
  try {
    const url=new URL(location.href);url.search='';url.hash=code;
    const qr=qrcode(0,'M');
    qr.addData(url.href);qr.make();
    // Generated strictly from the encoded local WebRTC description, not from user HTML.
    $('qr').innerHTML=qr.createSvgTag({cellSize:4,margin:16,scalable:true,alt:'QR de invitación'});
  } catch {
    $('qr').textContent='La invitación no cabe en un QR. Usa Copiar código.';
  }
}
function failure(p,error) {
  if(!peer||peer===p)reset(error?.message||'No se pudo iniciar WebRTC.');
}
$('start').onclick=async()=>{
  let p;
  try {
    p=startPeer();setupChannel(p,p.createDataChannel('ludoteca-demo'));
    const code=await collectDescription(p,await p.createOffer());
    if(peer!==p)return;
    showCode(code,true);$('finish').disabled=false;
    status('Invitación lista. Deja esta pestaña abierta y pega aquí la respuesta.');
    watchdog=setTimeout(()=>reset('La invitación caducó. Crea una nueva.'),180000);
  } catch(e){failure(p,e);}
};
$('answer').onclick=async()=>{
  let p;
  try {
    const offer=decodeDescription($('input').value,'offer');
    p=startPeer();
    p.ondatachannel=e=>{if(peer===p)setupChannel(p,e.channel);};
    await p.setRemoteDescription(offer);
    const code=await collectDescription(p,await p.createAnswer());
    if(peer!==p)return;
    showCode(code,false);
    status('Respuesta lista. Cópiala al primer dispositivo y pulsa Conectar allí.');
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>reset('La sesión de prueba caducó. Vuelve a generar la respuesta.'),180000);
  } catch(e){if(p)failure(p,e);else status(e.message);}
};
$('finish').onclick=async()=>{
  const p=peer;
  if(!p||p.signalingState!=='have-local-offer')return;
  try {
    const answer=decodeDescription($('input').value,'answer');
    await p.setRemoteDescription(answer);
    if(peer!==p)return;
    if(channel?.readyState!=='open'){
      $('finish').disabled=true;status('Conectando…');connectTimeout();
    }
  } catch(e){if(peer===p)status(e.message);}
};
$('copy').onclick=async()=>{
  try {await navigator.clipboard.writeText($('output').value);status('Código copiado.');}
  catch {$('output').focus();$('output').select();status('Código seleccionado. Usa Copiar en tu dispositivo.');}
};
$('reset').onclick=()=>reset();
$('send').onclick=()=>{
  if(channel?.readyState!=='open')return;
  try {
    const data=parseDemo(JSON.stringify({v:1,id:'demo',theme:$('theme').value,readings:$('readings').valueAsNumber}));
    channel.send(JSON.stringify(data));status('Perfil de prueba enviado.');
  } catch(e){status(e.message);}
};
if(location.hash){
  $('input').value=location.hash.slice(1);
  history.replaceState(null,'',location.pathname+location.search);
  status('Invitación recibida. Pulsa Generar respuesta.');
}
if(!globalThis.RTCPeerConnection){
  $('start').disabled=true;$('answer').disabled=true;
  status('Este navegador no ofrece WebRTC.');
}
window.addEventListener('pagehide',()=>reset());
