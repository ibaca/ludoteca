import test from 'node:test';
import assert from 'node:assert/strict';
import {characterResolver,normalizeCast,personalizeExercise,privateCharacterWords,publicBackup} from '../src/character-names.js';
import {readBaseItems,items} from '../src/content.js';
import {readWorldItems} from '../src/worlds.js';
import {chapter} from '../src/pizza.js';
import {personalizeStory,lanternStory} from '../src/lantern.js';
import {elfStory} from '../src/elves.js';
import {createSpeaker} from '../src/word-audio.js';

const custom={mode:'custom',names:['Álex Mar','Cris','Zuri']};
test('reuses slots in the passage, question, answers, and across chapters',()=>{
  const base=readBaseItems(custom);
  assert.match(base[0].text,/Álex Mar/);
  assert.deepEqual(base.map(x=>x.id),items.map(x=>x.id));
  assert.ok(base.every(i=>i.answers.includes(i.correct)));
  assert.match(readWorldItems({mode:'classic'}).find(x=>x.id==='sparkles-star').text,/Elena/);
  const c=chapter(5,{shape:'round',topping:'olive'},custom);
  assert.match(c.body,/Álex Mar.*Cris/s);assert.match(c.answers[c.correct],/Cris/);
  const n=personalizeStory(lanternStory,custom).nodes;
  assert.match(n.start.text,/Álex Mar/);assert.match(n.river.answers[2],/Álex Mar/);
  assert.match(n.workshop.text,/Zuri/);assert.match(n.workshop.question,/Cris/);
  assert.match(personalizeStory(elfStory,custom).nodes.basket.ending,/Álex Mar/);
  assert.ok(!JSON.stringify(n).includes('{{'));
});
test('rejects unsafe and repeated names and avoids collisions with fallback names or choices',()=>{
  assert.deepEqual(normalizeCast({mode:'custom',names:['  Álex  Mar ','<script>','álex mar']}).names,['Álex Mar','','']);
  const resolve=characterResolver({mode:'custom',names:['Leo']},{A:'Sol',B:'Leo'});
  assert.equal(resolve('{{A:Sol}}'),'Leo');
  assert.notEqual(resolve('{{B:Leo}}'),'Leo');
  const example={id:'synthetic',text:'Llega {{A:Vera}}.',question:'¿Quién llega?',answers:['{{A:Vera}}','Inés'],correct:'{{A:Vera}}'};
  const rendered=personalizeExercise(example,{mode:'custom',names:['Inés']});
  assert.equal(rendered.correct,'Vera');assert.deepEqual(rendered.answers,['Vera','Inés']);
});
test('personal names are omitted from export and cannot be sent to a remote voice',()=>{
  assert.deepEqual(publicBackup({id:'demo',cast:custom,events:[]}),{id:'demo',events:[]});
  assert.deepEqual([...privateCharacterWords(custom)],['álex','mar','cris','zuri']);
  let spoken=0,error=0;
  const remote={lang:'es-ES',localService:false}, local={lang:'es-MX',localService:true};
  const synth={getVoices:()=>[remote],speak:()=>spoken++,cancel:()=>{}};
  const reader=createSpeaker(synth,class{});
  reader.speak('Álex',{localOnly:true,error:()=>error++});
  assert.equal(spoken,0);assert.equal(error,1);
  synth.getVoices=()=>[remote,local];
  reader.speak('Álex',{localOnly:true,error:()=>error++});
  assert.equal(spoken,1);assert.equal(error,1);
});
