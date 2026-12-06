const maxCode=12500;
export function encodeDescription(description) {
  return btoa(JSON.stringify({v:1,type:description.type,sdp:description.sdp})).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}
export function decodeDescription(code,type) {
  code=code.trim();
  if(code.includes('#'))code=code.slice(code.lastIndexOf('#')+1);
  if(!code||code.length>maxCode||!/^[A-Za-z0-9_-]+$/.test(code))throw new Error('Código no válido.');
  let offer;
  try {offer=JSON.parse(atob(code.replace(/-/g,'+').replace(/_/g,'/')));}
  catch {throw new Error('Código no válido.');}
  if(offer?.v!==1||offer.type!==type||typeof offer.sdp!=='string'||!offer.sdp.startsWith('v=0'))throw new Error('Este código no corresponde a este paso.');
  return {type,sdp:offer.sdp};
}
export function createLocalPeer(Peer=globalThis.RTCPeerConnection) {
  return new Peer({iceServers:[]});
}
export async function collectDescription(peer,description,timeout=7000) {
  await peer.setLocalDescription(description);
  if(peer.iceGatheringState!=='complete'){
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{peer.removeEventListener('icegatheringstatechange',done);reject(new Error('No se pudo preparar la conexión local.'));},timeout);
      function done(){
        if(peer.iceGatheringState!=='complete')return;
        peer.removeEventListener('icegatheringstatechange',done);clearTimeout(timer);resolve();
      }
      peer.addEventListener('icegatheringstatechange',done);
      done();
    });
  }
  if(!/ typ host\b/.test(peer.localDescription.sdp))throw new Error('El navegador no ha ofrecido una ruta local.');
  return encodeDescription(peer.localDescription);
}
export function parseDemo(text) {
  if(typeof text!=='string'||text.length>3000)throw new Error('Mensaje demasiado grande.');
  const d=JSON.parse(text);
  if(d?.v!==1||d.id!=='demo'||!Number.isInteger(d.readings)||d.readings<0||d.readings>9999||!['estrellas','dinosaurios'].includes(d.theme))
    throw new Error('El perfil de prueba no es válido.');
  return {v:1,id:'demo',readings:d.readings,theme:d.theme};
}
