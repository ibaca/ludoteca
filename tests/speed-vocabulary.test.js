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

test('both fixed vocabularies and the dynamic mode use the same catalog without changing the original basic prompt IDs',()=>{
  const basic=speedLevels.find(level=>level.id==='palabras');
  const advanced=speedLevels.find(level=>level.id==='vocabulario');
  const dynamic=new Map(adaptivePool({}).flat().map(item=>[item.id,item]));
  assert.deepEqual(basic.items.slice(0,20).map(item=>item.id),[
    'rana','gato','perro','robot','pato','oso','zorro','mono','pizza','pera','libro','llave',
    'pelota','globo','fresa','caja','dado','silla','flor','regalo'
  ].map(id=>'palabra-'+id));
  assert.equal(basic.items.length,78);
  assert.equal(advanced.items.length,194);
  assert.equal(advanced.items.filter(item=>item.text.includes(' ')).length,44);
  const all=[...basic.items,...advanced.items];
  assert.equal(new Set(all.map(item=>item.text.toLocaleLowerCase('es'))).size,all.length);
  for(const item of all){
    const shared=dynamic.get(item.id);
    assert.equal(shared.text,item.text);
    assert.deepEqual(shared.choices,item.choices);
    assert.equal(new Set(item.choices.map(choice=>pictogramKey(choice.art[0]))).size,4);
    assert.equal(new Set(item.choices.map(choice=>choice.label.toLocaleLowerCase('es'))).size,4);
  }
  assert.equal(dynamic.get('palabra-pelota').words,1);
  assert.equal(dynamic.get('vocabulario-pelotafutbol').words,3);
});
