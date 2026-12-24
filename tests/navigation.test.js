import test from 'node:test';
import assert from 'node:assert/strict';
import {gameScreen,gameRoute,gamePath,screenFromHash,screenOnLoad,practiceCheckpoint} from '../src/navigation.js';
import {validPizzaSave} from '../src/pizza.js';
import {beginLantern,lanternStory,playLantern} from '../src/lantern.js';
import {branchRoutes} from '../src/catalog.js';

const reading={id:'es-12',level:2,answers:['A','B','C']};
const value={readingId:'es-12',step:1,marks:['correct','retry','pending','pending','pending'],
  order:[2,0,1],attempt:1,help:true,pendingFeedback:0,scroll:120};
test('stable navigation uses a screen hash or remembered screen without a profile or title in the URL',()=>{
  assert.equal(screenOnLoad('#familia','lectura'),'familia');
  assert.equal(screenOnLoad('','lectura'),'lectura');
  assert.equal(screenOnLoad('#viejo','pizza'),'pizza');
  assert.equal(screenOnLoad('',undefined),'perfiles');
  assert.equal(screenFromHash('#lectura/42'),null);
  assert.equal(gameScreen('mapa'),false);
});
test('reading restore keeps the same difficulty, position, order, and feedback instead of reselecting',()=>{
  const result=practiceCheckpoint(value,[reading],'practice');
  assert.equal(result.reading,reading);
  assert.equal(result.state.step,1);
  assert.deepEqual(result.state.order,[2,0,1]);
  assert.equal(result.state.pendingFeedback,0);
  assert.equal(result.state.scroll,120);
  assert.equal(result.state.help,true);
});
test('a stale ID, incompatible filters, or invalid checkpoint never resumes a different reading implicitly',()=>{
  assert.equal(practiceCheckpoint(value,[],'practice'),null);
  assert.equal(practiceCheckpoint(value,[reading],'practice',()=>false),null);
  assert.equal(practiceCheckpoint({...value,order:[0,0,2]},[reading],'practice'),null);
  assert.equal(practiceCheckpoint(value,[reading],'single'),null);
  assert.equal(practiceCheckpoint({...value,step:5},[reading],'practice'),null);
  assert.ok(practiceCheckpoint({...value,step:5,marks:Array(5).fill('correct')},[reading],'practice'));
});
test('pizza accepts a chapter with its ingredient choice and rejects missing or unknown selections',()=>{
  const saved={index:4,results:['correct','correct','skip','correct','pending','pending'],
    pick:{shape:'heart',topping:'olive'},hintShown:true};
  assert.ok(validPizzaSave(saved));
  assert.equal(validPizzaSave({...saved,pick:{shape:'heart'}}),false);
  assert.equal(validPizzaSave({...saved,pick:{shape:'constructor',topping:'olive'}}),false);
});
test('a pinned route reloads its own chapter without touching the free story',()=>{
  const route=branchRoutes(lanternStory)[0];
  const saved={...beginLantern(),node:'river',trail:['start','river']};
  const profile={settings:{maxWords:100},lantern:beginLantern(),
    branchPreviews:{lantern:{route:route.id,state:saved}}};
  const rendered=new Error('rendered');
  assert.throws(()=>playLantern({},html=>{assert.match(html,/aria-current="step"><span class="sr-only">Capítulo 2:/);throw rendered;},
    ()=>{},profile,()=>{},()=>{},lanternStory,{route,reopen:true}),err=>err===rendered);
  assert.equal(profile.lantern.node,'start');
  assert.equal(profile.branchPreviews.lantern.state,saved);
});

test('registered game subpages have stable links and a declarative in-game back destination',()=>{
  const select=gameRoute('dictado/series');
  const resume=gameRoute('dictado/jugar/frases-punto');
  assert.equal(gamePath(select.game,select.view,select.key),'dictado/series');
  assert.equal(gameScreen('dictado/jugar/frases-punto'),true);
  assert.equal(screenOnLoad('#dictado/series','lectura'),'dictado/series');
  assert.equal(resume.page.back.view,'series');
  for(const path of ['dictado/constructor','dictado/series/extra','dictado/jugar','dictado/jugar/bebida','palabras/series'])
    assert.equal(screenFromHash('#'+path),null,path);
});

test('tracing picker is a directly addressable view while drawing has a shared back route',()=>{
  assert.equal(screenFromHash('#trazos/elegir'),'trazos/elegir');
  assert.equal(gameRoute('trazos/elegir').page.restart,false);
  assert.equal(gameRoute('trazos/dibujar').page.back.view,'elegir');
  assert.equal(screenFromHash('#reto-lectura/resultado/1'),'reto-lectura/resultado/1');
});

test('the compact curiosity catalogue is a normal auxiliary route',()=>{
  for(const origin of ['familia','curiosidades']){
    const route='revision-curiosidades/'+origin;
    assert.equal(screenFromHash('#'+route),route);
    assert.equal(gameScreen(route),false);
  }
  assert.equal(screenFromHash('#revision-curiosidades/invalid'),null);
});
