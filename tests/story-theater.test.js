import test from 'node:test';
import assert from 'node:assert/strict';
import {illustratedStories,witchStory} from '../src/illustrated-story-content.js';
import {theaterReadingLoads,theaterScript,theaterTurns} from '../src/story-theater-content.js';
import {gameScreen,screenFromHash,theaterEntry,theaterPath} from '../src/navigation.js';

test('theater is limited to Mara and follows the original art and plot order',()=>{
  assert.deepEqual(illustratedStories.filter(theaterScript).map(entry=>entry.id),['bruja-arcoiris']);
  const script=theaterScript(witchStory),turns=theaterTurns(witchStory);
  assert.deepEqual(script.scenes.map(([id])=>id),witchStory.chapters.map(scene=>scene.id));
  const roles=new Set(script.roles.map(role=>role.id));
  assert.deepEqual(new Set(turns.map(turn=>turn.role)),roles);
  assert.ok(script.roles.every(role=>['mama','active'].includes(role.reader)));
  assert.ok(script.scenes.every(([,lines])=>lines.length>1&&lines.every(([,line])=>line.trim()===line&&line.length>0)));
  assert.ok(turns.every((turn,i)=>!i||turn.role!==turns[i-1].role));
  const beats=['cayó','trueno','llanto','dar','puente sobre el agua','Lo siento','¡Chof!'];
  let from=-1;
  for(const beat of beats){
    from=turns.findIndex((turn,i)=>i>from&&turn.text.includes(beat));
    assert.notEqual(from,-1,beat);
  }
  const route=theaterPath(witchStory);
  assert.equal(theaterEntry(route).id,witchStory.id);
  assert.equal(screenFromHash('#'+route),route);
  assert.equal(gameScreen(route),false);
  assert.equal(theaterEntry('teatro/alba-cielo'),null);
});

test('dialogue reads like a book and keeps its attributions out of the reader label',()=>{
  const turns=theaterTurns(witchStory);
  const names={mara:'Mara',lia:'Lía',nico:'Ñico'};
  const voices=turns.filter(turn=>turn.role!=='narrador');
  for(const turn of voices){
    assert.ok(turn.text.startsWith('—'),turn.text);
    assert.match(turn.text,new RegExp(' —[a-záéíóúñ]+(?: decir)? '+names[turn.role]+'[.]'));
    assert.doesNotMatch(turn.text,/[.] —/u);
  }
  assert.equal(voices[0].text,'—¡Mirad! ¡Hay un arcoíris sobre el puente! —exclamó Ñico.');
  assert.equal(voices.at(-1).text,'—¡Este sí que lo salto! —exclamó Lía.\n\n¡Chof!');
  assert.equal(theaterReadingLoads([voices[0]]).get('nico').words,9);
});

test('cast reading loads are calculated afresh from role and dialogue',()=>{
  const turns=[
    {role:'narrador',text:'¿Qué pasó?\n\nLuego salió.'},
    {role:'lia',text:'¡Ven!'},
    {role:'lia',text:'¡Qué alegría!'}
  ];
  assert.deepEqual([...theaterReadingLoads(turns)],[['narrador',{turns:1,words:4}],['lia',{turns:2,words:3}]]);
  turns[1].text='¡Ven conmigo!';
  assert.deepEqual(theaterReadingLoads(turns).get('lia'),{turns:2,words:4});
  turns.push({role:'lia',text:'Vale.'});
  assert.deepEqual(theaterReadingLoads(turns).get('lia'),{turns:3,words:5});
});
