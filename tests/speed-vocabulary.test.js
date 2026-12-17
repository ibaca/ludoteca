import test from 'node:test';
import assert from 'node:assert/strict';
import {speedLevels} from '../src/speed-content.js';
import {adaptivePool} from '../src/adaptive-reading.js';
import {pictogramKey,vocabularyFigures,vocabularyPictograms} from '../src/speed-word-content.js';

test('a shared pictogram can have different readings without a duplicate catalog entry',()=>{
  const keys=Object.values(vocabularyPictograms).map(pictogramKey);
  assert.equal(new Set(keys).size,keys.length);
  assert.equal(Object.hasOwn(vocabularyPictograms,'pelotafutbol'),false);
  assert.deepEqual(vocabularyFigures.pelota,['⚽','pelota']);
  assert.deepEqual(vocabularyFigures.pelotafutbol,['⚽','Pelota de fútbol']);
});

test('both fixed vocabularies and the dynamic mode use the same catalog without changing the basic selection',()=>{
  const basic=speedLevels.find(level=>level.id==='palabras');
  const advanced=speedLevels.find(level=>level.id==='vocabulario');
  const dynamic=new Map(adaptivePool({}).flat().map(item=>[item.id,item]));
  assert.deepEqual(basic.items.map(item=>item.id),[
    'rana','gato','perro','robot','pato','oso','zorro','mono','pizza','pera','libro','llave',
    'pelota','globo','fresa','caja','dado','silla','flor','regalo'
  ].map(id=>'palabra-'+id));
  for(const item of [...basic.items,...advanced.items]){
    const shared=dynamic.get(item.id);
    assert.equal(shared.text,item.text);
    assert.deepEqual(shared.choices,item.choices);
  }
  assert.equal(dynamic.get('palabra-pelota').words,1);
  assert.equal(dynamic.get('vocabulario-pelotafutbol').words,3);
});
