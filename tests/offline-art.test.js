import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

test('la siguiente versión reutiliza solo ilustraciones con el mismo hash',async()=>{
  const base='https://ludoteca.test/ludoteca/';
  const unchanged='./art/alba-jardin/01.00000000000000000001.webp';
  const changed='./art/alba-jardin/04.00000000000000000002.webp';
  const legacy='./art/alba-jardin/04.webp';
  const older='./art/alba-jardin/04.00000000000000000003.webp';
  const absolute=path=>new URL(path,base).href;
  const previous=new Map([[absolute(unchanged),'puerta'],[absolute(older),'polilla'],[absolute(legacy),'polilla']]);
  const handlers={},downloaded=[],copied=new Map();
  const cache=await readFile(new URL('../sw.js',import.meta.url),'utf8');
  runInNewContext(cache.replace('__BUILD_ID__','current')
    .replace('/* @precache */ []',JSON.stringify(['./',unchanged,changed])),{
    URL,Request,fetch,
    self:{location:absolute('sw.js'),addEventListener:(name,fn)=>{handlers[name]=fn}},
    caches:{
      keys:async()=>['ludoteca-current','ludoteca-previous'],
      open:async name=>name==='ludoteca-previous'?{match:async url=>previous.get(url)}:{
        put:async(url,response)=>{copied.set(url,response)},
        addAll:async requests=>{downloaded.push(...requests.map(({url})=>url))}
      }
    }
  });
  let installed;
  handlers.install({waitUntil:promise=>{installed=promise}});
  await installed;
  assert.deepEqual([...copied],[[absolute(unchanged),'puerta']]);
  assert.deepEqual(downloaded,[base,absolute(changed)]);
});
