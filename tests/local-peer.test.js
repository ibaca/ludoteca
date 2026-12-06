import test from 'node:test';
import assert from 'node:assert/strict';
import {collectDescription,createLocalPeer,decodeDescription,encodeDescription,parseDemo} from '../laboratorio-red/peer.js';

const offer={type:'offer',sdp:'v=0\r\na=candidate:9 1 udp 100 test.local 123 typ host\r\n'};
test('pairing code carries the offer but no demo data and accepts a URL fragment',()=>{
  const code=encodeDescription(offer);
  assert.match(code,/^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeDescription('https://example.test/lab/#'+code,'offer'),offer);
  assert.throws(()=>decodeDescription(code,'answer'));
  assert.throws(()=>decodeDescription('a'.repeat(13000),'offer'));
  assert.throws(()=>decodeDescription('<untrusted input>','offer'));
});
test('local peer uses no STUN or TURN; missing host candidate is reported',async()=>{
  class Peer {
    constructor(config){this.config=config;}
    iceGatheringState='complete';
    async setLocalDescription(description){this.localDescription=description;}
  }
  const peer=createLocalPeer(Peer);
  assert.deepEqual(peer.config,{iceServers:[]});
  assert.deepEqual(decodeDescription(await collectDescription(peer,offer),'offer'),offer);
  await assert.rejects(collectDescription(peer,{type:'offer',sdp:'v=0'}),/ruta local/);
});
test('demo accepts only bounded simulated state, dropping unknown fields',()=>{
  const data={v:1,id:'demo',readings:15,theme:'dinosaurios'};
  assert.deepEqual(parseDemo(JSON.stringify({...data,profileName:'Not part of this protocol'})),data);
  for(const patch of [{v:2},{id:'profile-1'},{readings:-1},{readings:1.9},{readings:10000},{theme:'invalid'}]){
    assert.throws(()=>parseDemo(JSON.stringify({...data,...patch})));
  }
});
