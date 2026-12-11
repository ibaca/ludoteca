import test from 'node:test';
import assert from 'node:assert/strict';
import {gameRoute,practiceInProgress} from '../src/navigation.js';
import {illustratedActive} from '../src/illustrated-story.js';
import {hasReadAlongToResume,advanceReadAlong} from '../src/read-along.js';
import {hasLanternToResume,beginLantern} from '../src/lantern.js';
import {hasPizzaToResume} from '../src/pizza.js';
import {planRestart} from '../src/session-restart.js';

test('adventure entry and restart hide Continue until first real progress',()=>{
  const arc=gameRoute('arcoiris').game;
  const drum=gameRoute('tambor-perdido').game;
  const together=gameRoute('bosque-cancion').game;
  const lantern=gameRoute('farol').game;
  const elves=gameRoute('elfos-breve').game;
  const pizza=gameRoute('pizza').game;
  const initial={version:1,index:0,phase:'reading'};
  const recipe={index:0,pick:{},results:Array(6).fill('pending')};
  const turn={version:1,index:0,turn:0,phase:'child'};
  const cases=[
    [arc,illustratedActive,initial,{...initial,phase:'question'}],
    [drum,illustratedActive,initial,{...initial,index:1}],
    [together,hasReadAlongToResume,turn,advanceReadAlong(together,turn).state],
    [lantern,hasLanternToResume,beginLantern(lantern.story),{...beginLantern(lantern.story),questionOpen:true}],
    [elves,hasLanternToResume,beginLantern(elves.story),{...beginLantern(elves.story),pendingCorrect:true}],
    [pizza,hasPizzaToResume,recipe,{...recipe,questionOpen:true}]
  ];
  for(const [entry,active,fresh,progress] of cases){
    const events=[{type:entry.id+'.completed'}];
    const profile={settings:{maxWords:1000},events,[entry.saveKey]:progress};
    assert.equal(active(entry,profile),true,entry.id);
    planRestart(entry,profile)();
    assert.equal(active(entry,profile),false,entry.id);
    profile[entry.saveKey]=fresh; // A renderer may save the initial page again.
    assert.equal(active(entry,profile),false,entry.id);
    assert.deepEqual(profile.events,events);
  }
});

test('preview resume ignores route presets and only uses the matching saved route',()=>{
  const entry=gameRoute('pizza').game;
  const route=entry.routes[0],other=entry.routes[1];
  const initial={index:0,pick:{shape:route.shape,topping:route.topping},results:Array(6).fill('pending')};
  const profile={pizzaPreview:{route:route.id,state:initial}};
  assert.equal(hasPizzaToResume(entry,profile,route),false);
  profile.pizzaPreview.state={...initial,questionOpen:true};
  assert.equal(hasPizzaToResume(entry,profile,route),true);
  assert.equal(hasPizzaToResume(entry,profile,other),false);
  assert.equal(hasPizzaToResume(entry,profile),false);
});

test('a practice checkpoint at the first page is only resumable if used',()=>{
  const initial={step:0,marks:Array(5).fill('pending'),scroll:120};
  assert.equal(practiceInProgress(initial),false);
  assert.equal(practiceInProgress({...initial,questionOpen:true}),true);
  assert.equal(practiceInProgress({...initial,pendingFeedback:0}),true);
  assert.equal(practiceInProgress({...initial,step:1}),true);
  assert.equal(practiceInProgress({...initial,step:5}),false);
});
