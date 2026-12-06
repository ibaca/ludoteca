import {createHash} from 'node:crypto';
import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';

const js=(await readdir('src')).filter(name=>name.endsWith('.js')).sort().map(name=>'src/'+name);
const icons=(await readdir('icons')).filter(name=>name.endsWith('.png')).sort().map(name=>'icons/'+name);
const fonts=(await readdir('fonts')).sort().map(name=>'fonts/'+name);
const styles=['ui.css','style.css'];
const files=['index.html','manifest.webmanifest',...styles,'sw.js',...js,...icons,...fonts];
const assets=new Map(await Promise.all(files.map(async file=>[file,await readFile(file)])));
const hash=createHash('sha256');
for(const [file,body] of assets)hash.update(file+'\0').update(body);
const tag=hash.digest('hex').slice(0,12);
const version='?v='+tag;
const precache=['./','./manifest.webmanifest',...icons.map(file=>'./'+file),...fonts.filter(file=>file.endsWith('.woff2')).map(file=>'./'+file),...[...styles,...js].map(file=>'./'+file+version)];
await rm('dist',{recursive:true,force:true});
await mkdir('dist/src',{recursive:true});
await cp('icons','dist/icons',{recursive:true});
await cp('fonts','dist/fonts',{recursive:true});
// The isolated WebRTC lab is intentionally not precached with the game.
await cp('laboratorio-red','dist/laboratorio-red',{recursive:true});
for(const [file,body] of assets) {
  if(file.startsWith('icons/')||file.startsWith('fonts/'))continue;
  let content=body.toString();
  if(file==='index.html')for(const asset of [...styles,'src/app.js'])content=content.replace(asset+'"',asset+version+'"');
  if(js.includes(file))content=content.replace(/(from ['"]\.\/[^'"?]+\.js)(?:\?[^'"]*)?(['"])/g,'$1'+version+'$2');
  if(file==='sw.js')content=content.replace('__BUILD_ID__',tag).replace('/* @precache */ []',JSON.stringify(precache));
  await writeFile('dist/'+file,content);
}
console.log('Ludoteca: release '+tag);
