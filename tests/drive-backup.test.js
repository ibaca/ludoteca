import test from 'node:test';
import assert from 'node:assert/strict';
import {backupName,createBackup,createDriveClient,decodeBackup,driveScope,validClientId} from '../src/drive-backup.js';
import {storageKey,backupKey,legacyProfileKey} from '../src/profile-storage.js';

const now=new Date('2026-01-02T03:04:05.000Z');
const profile={id:'demo-a',name:'Demo',events:[{type:'answer',at:10,correct:true}],
  settings:{maxWords:34,avoid:'ejemplo'},world:'estrellas',readingGames:{single:{readingId:'r-3',step:2}},
  cast:{mode:'custom',names:['Demo privada']},traceStars:{s:3}};
function disk(data){return {getItem:k=>data[k]??null,setItem(){assert.fail('Backup must not edit local profiles');}};}
test('copy preserves profiles, statistics, settings and checkpoint but omits story cast',()=>{
  const saved=JSON.stringify({version:3,profiles:[profile,{...profile,id:'demo-b',name:'Otro'}]});
  const b=createBackup(disk({[storageKey]:saved}),now);
  assert.deepEqual(b.profiles.map(p=>p.id),['demo-a','demo-b']);
  assert.deepEqual(b.profiles[0].events,profile.events);
  assert.deepEqual(b.profiles[0].settings,profile.settings);
  assert.deepEqual(b.profiles[0].readingGames,profile.readingGames);
  assert.deepEqual(b.profiles[0].traceStars,profile.traceStars);
  assert.equal(b.profiles[0].world,profile.world);
  assert.equal(Object.hasOwn(b.profiles[0],'cast'),false);
});
test('copy can read v2 without migrating it and never promotes damaged or empty state',()=>{
  const v2=JSON.stringify({version:2,profiles:[profile]});
  assert.equal(createBackup(disk({[legacyProfileKey]:v2}),now).profiles[0].id,'demo-a');
  assert.throws(()=>createBackup(disk({}),now),/No hay perfiles/);
  const backup=JSON.stringify({version:3,profiles:[profile]});
  assert.throws(()=>createBackup(disk({[storageKey]:'{bad',[backupKey]:backup}),now),/copia local anterior/);
});
test('download validation refuses unknown version, duplicate profiles and invalid IDs',()=>{
  const snapshot=createBackup(disk({[storageKey]:JSON.stringify({version:3,profiles:[profile]})}),now);
  assert.deepEqual(decodeBackup(JSON.stringify(snapshot)),snapshot);
  assert.throws(()=>decodeBackup(JSON.stringify({...snapshot,version:2})),/versión/);
  assert.throws(()=>decodeBackup(JSON.stringify({...snapshot,profiles:[snapshot.profiles[0],snapshot.profiles[0]]})),/compatible/);
  assert.ok(validClientId('123-example.apps.googleusercontent.com'));
  assert.ok(!validClientId('not-the-client-secret'));
});
test('only appDataFolder is listed; uploads are additive; restore downloads via scoped API',async()=>{
  const snapshot=createBackup(disk({[storageKey]:JSON.stringify({version:3,profiles:[profile]})}),now);
  const requests=[];
  const request=async(url,options)=>{
    requests.push([new URL(url),options]);
    return new Response(JSON.stringify(url.includes('alt=media')?snapshot:url.includes('orderBy')?{files:[]}:{id:'safe_id'}));
  };
  const client=createDriveClient('demo-token',request);
  assert.equal(driveScope,'https://www.googleapis.com/auth/drive.appdata');
  assert.deepEqual(await client.list(),[]);
  assert.equal(requests[0][0].searchParams.get('spaces'),'appDataFolder');
  await client.save(snapshot,'test-boundary');
  await client.save(snapshot,'test-boundary');
  for(const [url,opts] of requests.slice(1)){
    assert.equal(url.pathname,'/upload/drive/v3/files');
    assert.equal(opts.method,'POST');
    assert.equal(opts.headers.Authorization,'Bearer demo-token');
    assert.ok(opts.body.includes(JSON.stringify({name:backupName,mimeType:'application/json',parents:['appDataFolder']})));
    assert.ok(!opts.body.includes('Demo privada'));
  }
  assert.deepEqual(await client.read('safe_id'),snapshot);
  await assert.rejects(client.read('../different'),/no válido/);
  assert.equal(requests.length,4);
});
test('expired authorization is not retried as a write',async()=>{
  let count=0;
  const client=createDriveClient('expired',async()=>{count++;return new Response('',{status:401});});
  await assert.rejects(client.list(),{status:401});
  assert.equal(count,1);
});
