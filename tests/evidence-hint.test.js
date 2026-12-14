import test from 'node:test';
import assert from 'node:assert/strict';
import {renderReading,sentences} from '../src/reading-format.js';
import {showReadingHint} from '../src/reading-cue.js';
import {elfStory,elfShortStory} from '../src/elves.js';
import {lanternStory,personalizeStory} from '../src/lantern.js';
import {chapter,pizzaRoutes,total} from '../src/pizza.js';

function* descendants(element) {
  for(const node of element.children??[]) {yield node;yield* descendants(node);}
}

function documentStub() {
  const doc={
    createDocumentFragment:()=>doc.createElement('#fragment'),
    createTextNode:text=>({textContent:text}),
    createElement(tag) {
      const flags=new Set();
      return {
        tag,ownerDocument:doc,dataset:{},hidden:true,children:[],
        classList:{add:name=>flags.add(name),remove:name=>flags.delete(name),contains:name=>flags.has(name)},
        get textContent(){return this.children.map(node=>node.textContent).join('');},
        set textContent(text){this.replaceChildren(doc.createTextNode(text));},
        append(...nodes){this.children.push(...nodes.flatMap(node=>node.tag==='#fragment'?node.children:[node]));},
        replaceChildren(...nodes){this.children=[];this.append(...nodes);},
        querySelectorAll(selector){
          if(selector!=='.reading-evidence')throw new Error('Unsupported selector: '+selector);
          return [...descendants(this)].filter(node=>node.classList?.contains('reading-evidence'));
        },
        querySelector(selector){
          const index=selector.match(/^\[data-sentence-index="(\d+)"\]$/)?.[1];
          return index===undefined?null:[...descendants(this)].find(node=>node.dataset?.sentenceIndex===index);
        },
        focus(){this.focused=true;},
        scrollIntoView(){this.scrolled=true;}
      };
    }
  };
  return doc;
}

test('every punctuation mode exposes the same sentence indices without changing text or audio words',()=>{
  const text='Mía llega. ¿Qué lleva? Un farol.';
  const words=['Mía','llega','Qué','lleva','Un','farol'];
  for(const punctuation of ['natural','marked','lines']) {
    const doc=documentStub();
    const article=doc.createElement('article');
    const spoken=[];
    renderReading(article,text,{punctuation},word=>{spoken.push(word);return doc.createElement('button');});
    assert.equal(article.textContent,text);
    assert.deepEqual(spoken,words);
    assert.deepEqual(article.children.map(span=>span.dataset.sentenceIndex),['0','1','2']);
    assert.equal(article.children[1].textContent,'¿Qué lleva? ');
    assert.ok(!article.querySelectorAll('.reading-evidence').length);
    const cue=doc.createElement('p');
    showReadingHint(cue,'Lee la pregunta.',{article,evidence:1,focus:false});
    assert.equal(article.querySelectorAll('.reading-evidence')[0],article.children[1]);
    assert.equal(cue.hidden,false);
    assert.equal(cue.focused,undefined);
    assert.match(cue.textContent,/Lee la pregunta/);
    showReadingHint(cue,'Lee la primera frase.',{article,evidence:0});
    assert.deepEqual(article.querySelectorAll('.reading-evidence'),[article.children[0]]);
    assert.equal(cue.focused,true);
    showReadingHint(cue,'Lee otra vez.',{article,evidence:99});
    assert.equal(cue.textContent,'💡 Pista: Lee otra vez.');
    assert.equal(article.querySelectorAll('.reading-evidence').length,0);
    assert.equal(article.textContent,text);
  }
});

test('each authored adventure clue marks a relevant sentence with and without the native segmenter',()=>{
  const keywordLists=[
    ['calcetín','nota','cojines','azul','nota','cesta','gorros'],
    ['elfos','calcetín','dibujo','azul','árbol','cesta','cesta'],
    ['falta','pato','mojada','caseta','barro','mecha','lo alto','manos']
  ];
  const segmenter=Intl.Segmenter;
  try {
    for(const variant of [segmenter,undefined]) {
      Intl.Segmenter=variant;
      for(const [index,story] of [elfStory,elfShortStory,lanternStory].entries()) {
        for(const [i,node] of Object.values(personalizeStory(story,{mode:'custom',names:['Ana Luz','Álex','Lola']}).nodes).entries()) {
          const line=sentences(node.text)[node.evidence];
          assert.ok(line?.toLocaleLowerCase('es').includes(keywordLists[index][i]),node.title);
        }
      }
      for(const route of pizzaRoutes) {
        const keywords=['amigos','rodillo','borde','queso','campana','plato'];
        for(let i=0;i<total;i++) {
          const c=chapter(i,route);
          assert.ok(sentences(c.body)[c.evidence]?.includes(keywords[i]),c.title);
        }
      }
    }
  } finally {Intl.Segmenter=segmenter;}
});

test('paragraph breaks preserve text and do not increment the sentence index of a clue',()=>{
  const text='Mía llega con Luz. Dejan el farol.\n\nLa plaza se ilumina.';
  assert.equal(sentences(text).length,3);
  assert.equal(sentences(text).join(''),text);
  for(const punctuation of ['natural','marked','lines']) {
    const doc=documentStub();
    const article=doc.createElement('article');
    const words=[];
    renderReading(article,text,{punctuation},word=>{words.push(word);return doc.createElement('button');});
    assert.equal(article.textContent,text);
    assert.deepEqual(words,['Mía','llega','con','Luz','Dejan','el','farol','La','plaza','se','ilumina']);
    assert.equal(article.children.filter(p=>p.tag==='p').length,2);
    const cue=doc.createElement('p');
    showReadingHint(cue,'Lee lo que pasa en la plaza.',{article,evidence:2,focus:false});
    assert.deepEqual(article.querySelectorAll('.reading-evidence').map(n=>n.textContent),['La plaza se ilumina.']);
  }
});
