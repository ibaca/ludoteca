import test from 'node:test';
import assert from 'node:assert/strict';
import {homeGameCard,homeViewMarkup} from '../src/home-view.js';

const entry={id:'a',title:'A & B',description:'<cuento>',icon:'📖',level:2};
test('one game card renders the chosen level, main action and restart state',()=>{
  const html=homeGameCard({entry,id:'story',label:'Leer',variants:[{id:'b',level:1},entry],
    restart:{id:'story-new',hidden:true}});
  assert.match(html,/<h3>A &amp; B<\/h3><\/div><p>&lt;cuento&gt;<\/p>/);
  assert.match(html,/for="level-for-story".*id="level-for-story"/);
  assert.match(html,/<option value="a" selected>Nivel 2<\/option>/);
  assert.match(html,/id="story">Leer<\/button>/);
  assert.match(html,/id="story-new" aria-label="Empezar de nuevo: A &amp; B" hidden>/);
});

test('the home view preserves the supplied card order and optional route shortcut',()=>{
  const view={world:{name:'Bosque',invitation:'Vamos',icon:'🌳',stickers:['🍄','🍃']},
    name:'Nube',level:'Primeras frases',gameCards:[{entry,label:'Leer'},
      {entry:{...entry,id:'b',title:'Otro cuento'},label:'Continuar'}]};
  const html=homeViewMarkup(view);
  assert.match(html,/id="a">Leer<\/button>.*id="b">Continuar<\/button>/);
  assert.match(html,/class="sticker sticker-0">🍄<\/span><span class="sticker sticker-1">🍃/);
  assert.doesNotMatch(html,/id="home-resume-route"/);
  assert.match(homeViewMarkup({...view,preview:true}),/id="home-resume-route"/);
});
