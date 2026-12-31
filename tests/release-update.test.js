import test from 'node:test';
import assert from 'node:assert/strict';
import {refreshRelease,watchRelease,validRelease,fetchRelease} from '../src/release-update.js';
test('reload once with no worker or failed update',async()=>{
  let reloaded=0;
  await refreshRelease(undefined,()=>reloaded++);
  const w=new EventTarget();
  w.getRegistration=async()=>({update:async()=>{throw new Error('offline');}});
  await refreshRelease(w,()=>reloaded++);
  assert.equal(reloaded,2);
});
test('ask a waiting worker to activate, then reload without touching storage',async()=>{
  const w=new EventTarget();let reloaded=0;
  w.getRegistration=async()=>({update:async()=>{},waiting:{postMessage(msg){assert.equal(msg.type,'LUDOTECA_ACTIVATE_UPDATE');w.dispatchEvent(new Event('controllerchange'));}}});
  await refreshRelease(w,()=>reloaded++);
  assert.equal(reloaded,1);
});

test('static version probe bypasses the existing release cache',async()=>{
  let url,mode;
  const version=await fetchRelease(async(input,opts)=>{url=new URL(input);mode=opts.cache;return {ok:true,json:async()=>({version:'0123456789ab'})};},()=>1234);
  assert.equal(version,'0123456789ab');
  assert.equal(url.pathname.endsWith('/release.json'),true);
  assert.equal(url.searchParams.get('check'),'1234');
  assert.equal(mode,'no-store');assert.equal(validRelease('nonsense'),false);
});
test('checks when visible, notifies once and never reloads automatically',async()=>{
  const target=new EventTarget(),visibility=new EventTarget();visibility.hidden=false;
  let current='0123456789ab',now=0,notices=0,checks=0;
  const watcher=watchRelease({localVersion:current,target,visibility,intervalMs:600000,now:()=>now,minCheckMs:10,
    fetchVersion:async()=>{checks++;return current;},onAvailable:()=>notices++});
  await new Promise(setImmediate);assert.equal(notices,0);
  current='1123456789ab';visibility.hidden=true;now=20;await watcher.check(true);assert.equal(notices,0);
  visibility.hidden=false;visibility.dispatchEvent(new Event('visibilitychange'));await new Promise(setImmediate);
  assert.equal(notices,1);now=40;await watcher.check(true);assert.equal(notices,1);
  assert.equal(checks,3);watcher.dispose();
});
test('waiting worker on an established session is offered; first install is quiet',async()=>{
  for(const controller of [null,{}]){
    const target=new EventTarget(),registration=new EventTarget();registration.waiting={};let notices=0;
    const watcher=watchRelease({workers:{getRegistration:async()=>registration,controller},localVersion:null,fetchVersion:async()=>null,target,visibility:{hidden:false},onAvailable:()=>notices++,intervalMs:600000});
    await new Promise(setImmediate);
    assert.equal(notices,controller?1:0);watcher.dispose();
  }
});

test('waiting worker must not advertise an update when the running static version matches',async()=>{
  const registration=new EventTarget();registration.waiting={};let notices=0;
  const watcher=watchRelease({workers:{getRegistration:async()=>registration,controller:{}},localVersion:'0123456789ab',fetchVersion:async()=>'0123456789ab',target:new EventTarget(),visibility:{hidden:false},onAvailable:()=>notices++,intervalMs:600000});
  await new Promise(setImmediate);assert.equal(notices,0);watcher.dispose();
});
test('cache-busted navigation retains route and temporarily prevents repeated offers for the attempted release',async()=>{
  const {reloadUrl,recentlyAttempted}=await import('../src/release-update.js');
  const href=reloadUrl('https://example.com/ludoteca/?x=1#dibujar/libre','0123456789ab',()=>1000);
  assert.equal(new URL(href).hash,'#dibujar/libre');assert.equal(new URL(href).searchParams.get('x'),'1');
  assert.equal(recentlyAttempted(href,'0123456789ab',()=>2000),true);
  assert.equal(recentlyAttempted(href,'ffffffffffff',()=>2000),false);
  assert.equal(recentlyAttempted(href,'0123456789ab',()=>121001),false);
});
