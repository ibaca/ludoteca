import {test,expect} from '@playwright/test';

test('la puntuación permanece junto a la palabra con letra grande y audio',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  const metrics=await page.evaluate(async()=>{
    const app=new URL(document.querySelector('script[type="module"]').src);
    const module=name=>{const url=new URL(name,app);url.search=app.search;return import(url.href);};
    const {renderReading}=await module('reading-format.js');
    const {enableWordAudio}=await module('word-audio.js');
    const text='Va a empezar el desfile del cielo. Primero va la luna. Detrás va el sol.\n\nLa galleta no está aquí, está allí. ¿Hay 12? ¡Sí! Esternocleidomastoideo.';
    const article=document.createElement('article');
    article.className='story';article.style.margin='0';
    document.querySelector('main').append(article);
    let errors=0,checked=0,audioLinks=0;
    for(const mode of ['natural','marked','lines']){
      const format={font:'opendyslexic',size:'larger',spacing:'roomy',punctuation:mode};
      for(const audio of [false,true]){
        if(audio)enableWordAudio(article,text,undefined,format,undefined,{showGuide:false});
        else renderReading(article,text,format);
        if(article.textContent!==text)errors++;
        if(audio)audioLinks+=article.querySelectorAll('button[aria-label="Escuchar luna"]').length;
        for(const width of [180,207,242,276,289,320]){
          article.style.width=width+'px';
          for(const tail of article.querySelectorAll('.reading-punctuation-tail')){
            const head=tail.firstChild,end=tail.lastChild;
            const glyph=document.createRange(),punct=document.createRange();
            glyph.selectNodeContents(head);punct.selectNodeContents(end);
            const first=glyph.getBoundingClientRect(),last=punct.getBoundingClientRect();
            if(Math.min(first.bottom,last.bottom)<=Math.max(first.top,last.top)||last.left<first.left||last.right>article.getBoundingClientRect().right+1)errors++;
            checked++;
          }
        }
      }
    }
    return {errors,checked,audioLinks};
  });
  expect(metrics.checked).toBeGreaterThan(200);
  expect(metrics.errors).toBe(0);
  expect(metrics.audioLinks).toBe(3);
});
