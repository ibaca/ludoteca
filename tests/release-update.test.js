import test from 'node:test';
import assert from 'node:assert/strict';
import {refreshRelease} from '../src/release-update.js';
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
