import {openProfileStore} from './profile-storage.js';
import {publicBackup} from './character-names.js';

export const driveScope='https://www.googleapis.com/auth/drive.appdata';
export const backupName='ludoteca-copia-v1.json';
export const maxBackupBytes=4*1024*1024;
const format='ludoteca-backup';
const api='https://www.googleapis.com/drive/v3';
const upload='https://www.googleapis.com/upload/drive/v3';
const jsonHeaders={'Content-Type':'application/json; charset=UTF-8'};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const size=x=>new TextEncoder().encode(x).byteLength;
export const validClientId=value=>/^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(value);
export function createBackup(storage,now=new Date()) {
  // Read through the existing migration rules, intentionally without setItem:
  // opening this screen never promotes, replaces or edits anything on disk.
  const {household,status}=openProfileStore({getItem:key=>storage.getItem(key)});
  if(!household.profiles.length)throw new Error('No hay perfiles legibles en este navegador.');
  if(status.source==='backup'||status.recovered)
    throw new Error('Hay una copia local anterior. Abre primero Ludoteca para revisar la recuperación.');
  const result={format,version:1,createdAt:now.toISOString(),profiles:household.profiles.map(publicBackup)};
  decodeBackup(JSON.stringify(result));
  return result;
}
export function decodeBackup(text) {
  if(typeof text!=='string'||size(text)>maxBackupBytes)throw new Error('La copia supera los 4 MB permitidos.');
  let snapshot;
  try {snapshot=JSON.parse(text);} catch {throw new Error('La copia no contiene JSON válido.');}
  if(!object(snapshot)||snapshot.format!==format||snapshot.version!==1)
    throw new Error('Esta versión de la copia no se puede revisar.');
  if(!Number.isFinite(Date.parse(snapshot.createdAt))||!Array.isArray(snapshot.profiles)||!snapshot.profiles.length)
    throw new Error('La copia no contiene perfiles válidos.');
  const ids=new Set();
  for(const p of snapshot.profiles){
    if(!object(p)||typeof p.id!=='string'||!p.id||ids.has(p.id)||typeof p.name!=='string'||
      !Array.isArray(p.events)||!object(p.model)||!object(p.settings)||Object.hasOwn(p,'cast'))
      throw new Error('La copia contiene un perfil no compatible.');
    ids.add(p.id);
  }
  return snapshot;
}
export class DriveError extends Error {
  constructor(status){super(status===401?'La sesión de Google ha caducado. Vuelve a conectar.':
    status===403?'Google no ha permitido esta operación. Comprueba el permiso y el usuario de prueba.':
    status===429?'Google está limitando las peticiones. Prueba más tarde.':
    'Google Drive no pudo completar la operación.');this.status=status;}
}
export function createDriveClient(token,request=fetch) {
  const headers={Authorization:'Bearer '+token};
  async function send(url,options={}){
    const res=await request(url,{...options,headers:{...headers,...options.headers},cache:'no-store',credentials:'omit'});
    if(!res.ok)throw new DriveError(res.status);
    return res;
  }
  return {
    async list() {
      const q=new URLSearchParams({spaces:'appDataFolder',q:"name = '"+backupName+"'",
        orderBy:'createdTime desc',pageSize:'20',fields:'files(id,createdTime,size)'});
      return (await (await send(api+'/files?'+q)).json()).files??[];
    },
    async save(snapshot,boundary='Ludoteca_'+globalThis.crypto.randomUUID()) {
      const text=JSON.stringify(snapshot);
      decodeBackup(text);
      const metadata=JSON.stringify({name:backupName,mimeType:'application/json',parents:['appDataFolder']});
      const part=value=>'--'+boundary+'\r\nContent-Type: '+jsonHeaders['Content-Type']+'\r\n\r\n'+value+'\r\n';
      const body=part(metadata)+part(text)+'--'+boundary+'--\r\n';
      // Each write is a separate file. Concurrent uploads cannot overwrite a backup.
      return (await send(upload+'/files?uploadType=multipart&fields=id,createdTime,size',{method:'POST',
        headers:{'Content-Type':'multipart/related; boundary='+boundary},body})).json();
    },
    async read(id) {
      if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,160}$/.test(id))throw new Error('Identificador de copia no válido.');
      const res=await send(api+'/files/'+id+'?alt=media');
      if(Number(res.headers.get('Content-Length'))>maxBackupBytes)throw new Error('La copia supera los 4 MB permitidos.');
      return decodeBackup(await res.text());
    }
  };
}
