import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {buttonClass,buttonModifiers,buttonVariants,escapeHtml,phaseTrack} from '../src/ui.js';

test('button variants are a shared, closed set with explicit modifiers',async()=>{
  assert.equal(buttonClass('tonal','large','reading'),'ui-button ui-button--tonal ui-button--large ui-button--reading');
  assert.throws(()=>buttonClass('custom'));
  assert.throws(()=>buttonClass('primary','custom'));
  const css=await readFile(new URL('../ui.css',import.meta.url),'utf8');
  for(const name of [...buttonVariants,...buttonModifiers])assert.match(css,new RegExp('\\.ui-button--'+name+'\\b'));
  assert.match(css,/\.ui-button:focus-visible\{outline:/);
  assert.match(css,/\.ui-focus-target\[tabindex="-1"\]:focus\{outline:none/);
});

test('every template button uses the component; screen CSS may position it but cannot re-skin it',async()=>{
  const src=new URL('../src/',import.meta.url);
  const items=await Promise.all((await readdir(src)).filter(f=>f.endsWith('.js')).map(async file=>[file,await readFile(new URL(file,src),'utf8')]));
  const selectors=new Set(['.word-button','.word-build-phrase-word','.ui-button']);
  for(const [file,code] of items){
    for(const tag of code.matchAll(/<button\b[^>]*>/g)){
      assert.match(tag[0],/buttonClass\(/,file+': '+tag[0]);
      assert.doesNotMatch(tag[0],/\bstyle\s*=/,file+': '+tag[0]);
      const id=tag[0].match(/\bid="([\w-]+)"/);
      if(id)selectors.add('#'+id[1]);
      for(const [,attr] of tag[0].matchAll(/\s(data-[\w-]+)/g))selectors.add('['+attr+']');
      const classes=tag[0].match(/buttonClass\([^)]*\)\+' ([^'"]+)/)?.[1];
      classes?.split(/\s+/).filter(Boolean).forEach(name=>selectors.add('.'+name));
    }
    for(const m of code.matchAll(/createElement\('button'\)/g)){
      assert.match(code.slice(m.index,m.index+240),/className\s*=\s*buttonClass\(/,file);
    }
  }
  const css=(await readFile(new URL('../style.css',import.meta.url),'utf8')).replace(/\/\*[\s\S]*?\*\//g,'');
  const paint=/\b(?:background(?:-[a-z-]+)?|color|border(?:-[a-z-]+)?|box-shadow|font(?:-[a-z-]+)?|padding(?:-[a-z-]+)?|text-decoration(?:-[a-z-]+)?|opacity|min-(?:height|block-size))\s*:/;
  for(const [,selector,body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    const parts=selector.trim();
    const direct=parts.split(/,\s*/).some(part=>[...selectors].some(token=>{
      // Include identity attributes with or without a value/matcher.
      const candidate=token.startsWith('[')?part.replace(/(\[data-[\w-]+)[^\]]*\]/g,'$1]'):part;
      const at=candidate.lastIndexOf(token);
      return at>=0&&/^(?:--[\w-]+)?(?:\[[^\]]+\]|:[\w-]+)*$/.test(candidate.slice(at+token.length));
    })||/(^|[\s>])button(?:\s*|:[\w-]+)$/.test(part));
    if(direct)assert.doesNotMatch(body,paint,parts);
  }
});
test('phase tracks are list-based and escape content',()=>{
  const html=phaseTrack(['Lee <esto>','Listo'],1,'Pasos');
  assert.match(html,/role="list"/);
  assert.match(html,/Lee &lt;esto&gt;/);
  assert.match(html,/aria-current="step">Listo/);
});

test('shared HTML escape preserves text and quoted attributes',()=>{
  assert.equal(escapeHtml(`Mía & Sol < > " '`),'Mía &amp; Sol &lt; &gt; &quot; &#39;');
});
