import {createHash} from 'node:crypto';
import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';

const js=(await readdir('src')).filter(name=>name.endsWith('.js')).sort().map(name=>'src/'+name);
const icons=(await readdir('icons')).filter(name=>name.endsWith('.png')).sort().map(name=>'icons/'+name);
const fonts=(await readdir('fonts')).sort().map(name=>'fonts/'+name);
const art=(await readdir('art',{recursive:true})).map(name=>name.replaceAll('\\','/')).filter(name=>name.endsWith('.webp')).sort().map(name=>'art/'+name);
const styles=['ui.css','style.css'];
const vendorFiles=(await readdir('vendor')).sort().map(file=>'vendor/'+file);
const pilotFiles=['index.html','drive.css','drive.js'].map(file=>'copia-drive/'+file);
const files=['index.html','manifest.webmanifest',...styles,'sw.js',...js,...icons,...fonts,...art,...pilotFiles,...vendorFiles];
const assets=new Map(await Promise.all(files.map(async file=>[file,await readFile(file)])));
const publishedArt=Object.fromEntries(art.map(file=>{
  const digest=createHash('sha256').update(assets.get(file)).digest('hex').slice(0,20);
  return ['./'+file,'./'+file.replace(/\.webp$/,'.'+digest+'.webp')];
}));
const hash=createHash('sha256').update(await readFile(new URL(import.meta.url)));
for(const [file,body] of assets)hash.update(file+'\0').update(body);
const tag=hash.digest('hex').slice(0,12);
const version='?v='+tag;
const precache=['./','./manifest.webmanifest',...Object.values(publishedArt),...icons.map(file=>'./'+file),...fonts.filter(file=>file.endsWith('.woff2')).map(file=>'./'+file),...[...styles,...js].map(file=>'./'+file+version),...vendorFiles.filter(file=>file.endsWith('.js')).map(file=>'./'+file)];
await rm('dist',{recursive:true,force:true});
await mkdir('dist/src',{recursive:true});
// Preserve old direct links, but only fingerprinted images are used by the app.
await cp('art','dist/art',{recursive:true});
await Promise.all(art.map(file=>writeFile('dist/'+publishedArt['./'+file].slice(2),assets.get(file))));
await cp('icons','dist/icons',{recursive:true});
await cp('fonts','dist/fonts',{recursive:true});
await cp('vendor','dist/vendor',{recursive:true});
// The isolated WebRTC lab is intentionally not precached with the game.
await cp('laboratorio-red','dist/laboratorio-red',{recursive:true});
await cp('copia-drive','dist/copia-drive',{recursive:true});
for(const [file,body] of assets) {
  if(file.startsWith('art/')||file.startsWith('icons/')||file.startsWith('fonts/')||pilotFiles.includes(file)||vendorFiles.includes(file))continue;
  let content=body.toString();
  if(file==='index.html')for(const asset of [...styles,'src/app.js'])content=content.replace(asset+'"',asset+version+'"');
  if(js.includes(file))content=content.replace(/(from ['"]\.\/[^'"?]+\.js)(?:\?[^'"]*)?(['"])/g,'$1'+version+'$2');
  if(file==='src/art-assets.js')content=content.replace('/* @art-paths */ {}',JSON.stringify(publishedArt));
  if(file==='sw.js')content=content.replace('__BUILD_ID__',tag).replace('/* @precache */ []',JSON.stringify(precache));
  await writeFile('dist/'+file,content);
}
for(const file of ['index.html','drive.css','drive.js']){
  const path='dist/copia-drive/'+file;
  let content=await readFile(path,'utf8');
  if(file==='index.html')content=content.replace('./drive.js"', './drive.js'+version+'"')
    .replace('./drive.css"', './drive.css'+version+'"').replace('../ui.css"', '../ui.css'+version+'"');
  if(file==='drive.js')content=content.replace('../src/drive-backup.js','../src/drive-backup.js'+version);
  await writeFile(path,content);
}
// Deliberately outside the service worker precache: a small static version probe.
await writeFile('dist/release.json',JSON.stringify({version:tag})+'\n');
console.log('Ludoteca: release '+tag);
