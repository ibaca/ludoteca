import {test} from 'node:test';
import assert from 'node:assert/strict';
import {branchRoutes,catalogProgress,practiceEligible} from '../src/catalog.js';
import {beginLantern,nextLantern,lanternStory} from '../src/lantern.js';
import {elfStory} from '../src/elves.js';
import {pizzaRoutes,pizzaTitles} from '../src/pizza.js';
import {items} from '../src/content.js';
import {worldItems} from '../src/worlds.js';

test('map routes run through the same checkpoints and produce the same stable IDs as play',()=>{
  for(const [story,count] of [[lanternStory,4],[elfStory,2]]) {
    const routes=branchRoutes(story);
    assert.equal(routes.length,count);
    assert.equal(new Set(routes.map(route=>route.id)).size,count);
    assert.deepEqual(new Set(routes.flatMap(route=>route.chapters)),new Set(Object.keys(story.nodes)));
    for(const route of routes) {
      let state=beginLantern(story);
      let decision=0;
      for(let step=0;step<story.total;step++) {
        assert.equal(state.node,route.chapters[step]);
        state=nextLantern({...state,phase:'result'},undefined,story);
        if(state.phase==='choice')state=nextLantern(state,route.choices[decision++],story);
      }
      assert.equal(state.phase,'finished');
      assert.equal(state.trail.join('/'),route.id);
    }
  }
  assert.equal(pizzaTitles.length,6);
  assert.deepEqual(pizzaRoutes.map(r=>r.id),['round/olive','round/mushroom','heart/olive','heart/mushroom']);
});

test('historical successes survive skips and a finished route is not proof of chapter success',()=>{
  const a=branchRoutes(lanternStory)[0];
  const events=[{type:'started',item:'es-1'},{type:'completed',item:'es-1'},{type:'skipped',item:'es-1'},
    {type:'started',item:'es-2'},{type:'skipped',item:'es-3'},
    {type:'lantern.chapter',chapter:'start'},{type:'lantern.skipped',chapter:'start'},
    {type:'lantern.skipped',chapter:'tower'},{type:'lantern.completed'},
    {type:'lantern.routeFinished',route:a.id},{type:'lantern.routeFinished',route:a.id}];
  const result=catalogProgress(events);
  assert.deepEqual([...result.readings],[['es-1',3],['es-2',1],['es-3',2]]);
  assert.equal(result.chapters.get('lantern/start'),3);
  assert.equal(result.chapters.get('lantern/tower'),2);
  assert.equal(result.finishes.get('lantern'),1);
  assert.deepEqual([...result.routes],[['lantern/'+a.id,2]]);
  assert.equal(catalogProgress([]).routes.size,0);
  assert.equal(catalogProgress([{type:'elves.completed'}]).routes.size,0);
});

test('legacy saves can still run without inventing their earlier choices',()=>{
  const legacy={node:'workshop',phase:'result',marks:['correct','correct','correct','correct','pending']};
  const choice=nextLantern(legacy,undefined);
  const next=nextLantern(choice,'plaza');
  assert.equal(next.node,'plaza');
  assert.equal(next.trail,undefined);
});

test('the three-level short reading inventory honors family filters',()=>{
  const texts=[...items,...worldItems];
  assert.equal(texts.length,32);
  assert.deepEqual([...new Set(texts.map(r=>r.level))].sort(),[1,2,3]);
  assert.equal(texts.filter(r=>practiceEligible(r,{maxWords:1})).length,0);
  assert.equal(practiceEligible({text:'Llueve mucho.'},{avoid:'LLUEVE'}),false);
});

test('a pinned route starts from chapter one without overwriting a saved checkpoint',async()=>{
  const {playLantern}=await import('../src/lantern.js');
  const saved={...beginLantern(),node:'river',trail:['start','river']};
  const profile={settings:{maxWords:100},lantern:saved};
  const captured=new Error('captured rendered page');
  const shell=html=>{assert.match(html,/aria-current="step"><span class="sr-only">Capítulo 1:/);assert.match(html,/Qué falta en la plaza/);throw captured;};
  assert.throws(()=>playLantern({},shell,()=>{},profile,()=>{},()=>{},
    lanternStory,{route:branchRoutes(lanternStory)[3]}),err=>err===captured);
  assert.equal(profile.lantern,saved);
  assert.equal(profile.branchPreviews.lantern.state.node,'start');
});

test('changing a reading cannot draw the same text or bypass the family filters',async()=>{
  const {initial,select}=await import('../src/engine.js');
  const current={id:'a',text:'Hola.',level:1,skill:'literal'};
  const other={id:'b',text:'Llueve.',level:2,skill:'literal'};
  assert.equal(select([current,other],initial(),[],{excludeItem:'a'}).id,'b');
  assert.equal(select([current,other],initial(),[],{excludeItem:'a',avoid:'llueve'}),undefined);
  assert.equal(select([current],initial(),[],{excludeItem:'a'}),undefined);
});
