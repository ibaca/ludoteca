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
  assert.equal(basic.items.length,216);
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

test('family catalogue covers all playable prompts, with search by type and accent-insensitive text',async()=>{
  const {vocabularyCatalogue}=await import('../src/speed-word-content.js');
  const {filteredVocabulary,vocabularyReviewMarkup}=await import('../src/vocabulary-review.js');
  const all=speedLevels.filter(level=>level.unit).flatMap(level=>level.items);
  const review=vocabularyCatalogue().flatMap(group=>group.items);
  assert.equal(review.length,all.length);
  const groups=vocabularyCatalogue();
  assert.equal(new Set(groups.map(group=>group.level+':'+group.topic)).size,groups.length);
  assert.equal(groups.find(group=>group.level==='basic'&&group.topic==='fruta').items.length,13);
  assert.equal(groups.find(group=>group.level==='basic'&&group.topic==='comida').items.length,25);
  assert.equal(groups.find(group=>group.level==='basic'&&group.topic==='transporte').items.length,12);
  assert.ok(groups.find(group=>group.level==='basic'&&group.topic==='animales').items.some(item=>item.text==='Conejo'));
  assert.equal(new Set(review.map(item=>item.id)).size,all.length);
  const byId=new Map(all.map(item=>[item.id,item]));
  for(const item of review){
    assert.equal(item.text,byId.get(item.id).text);
    assert.equal(item.icon,byId.get(item.id).choices[0].art[0]);
  }
  assert.equal(filteredVocabulary('basic').flatMap(group=>group.items).length,216);
  assert.equal(filteredVocabulary('advanced').flatMap(group=>group.items).length,194);
  assert.equal(filteredVocabulary('expressions').flatMap(group=>group.items).length,44);
  assert.deepEqual(filteredVocabulary('all','camion de bomberos').flatMap(group=>group.items).map(item=>item.text),['Camión de bomberos']);
  assert.ok(filteredVocabulary('basic','escuela').flatMap(group=>group.items).some(item=>item.text==='Lápiz'));
  assert.equal(filteredVocabulary('all','una palabra inexistente').length,0);
  assert.match(vocabularyReviewMarkup(),/410 de 410 retos/);
});
