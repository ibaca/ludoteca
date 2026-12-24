import {expect,test} from '@playwright/test';
import {curiosities} from '../src/curiosity-content.js';
import {readingTextSize} from '../src/metrics.js';

test('curiosidades: lectura autónoma, audio compartido, corrección, bolsa y métricas',async({page})=>{
  test.setTimeout(90_000);
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  const launch=page.locator('#curiosidades');
  await expect(launch).toHaveText('Descubrir una curiosidad');
  await launch.tap();
  await expect(page).toHaveURL(/#curiosidades$/);
  const title=page.locator('#illustrated-book');
  const current=await title.textContent();
  const art=page.locator('.illustrated-art');
  await expect(art).toHaveAttribute('src',/art\/curiosidades\/[^/]+\.[a-f0-9]{20}\.webp$/);
  await expect.poll(()=>art.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('#illustrated-text .word-button').first()).toBeVisible();
  await expect(page.locator('#illustrated-later')).toHaveCount(0);
  await expect(page.locator('#illustrated-pages')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await expect(launch).toHaveText('Descubrir una curiosidad');
  await launch.tap();
  await expect(title).toHaveText(current);
  const reveal=page.getByRole('button',{name:'Ver pregunta',exact:true});
  await reveal.tap();
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await expect(launch).toHaveText('Continuar');
  await launch.tap();
  await expect(title).toHaveText(current);
  await expect(page.locator('#question-panel')).toBeVisible();
  // Completing all cards must explore each fact exactly once.
  const seen=new Set(),words=[];
  for(let i=0;i<curiosities.length;i++){
    const name=await title.textContent(),card=curiosities.find(c=>c.title===name);
    expect(card).toBeTruthy();
    expect(seen.has(name)).toBe(false);seen.add(name);
    words.push(readingTextSize(card.text).words);
    await expect.poll(()=>art.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    if(i>0)await reveal.tap();
    const options=page.locator('#question-panel [data-quiz-answer]');
    await expect(options).toHaveCount(3);
    if(i===0){
      await options.nth((card.correct+1)%3).tap();
      await expect(page.locator('#illustrated-feedback')).toContainText('Vuelve a mirar');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
    await options.nth(card.correct).tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button',{name:'Terminar'}).tap();
    await expect(page.getByRole('heading',{name:'¡Curiosidad descubierta!'})).toBeVisible();
    await expect(page.getByText('Para familias',{exact:true})).toBeVisible();
    if(i===0){
      await page.reload();
      await expect(page.getByRole('heading',{name:'¡Curiosidad descubierta!'})).toBeVisible();
    }
    if(i<curiosities.length-1)await page.getByRole('button',{name:'Otra curiosidad'}).tap();
  }
  expect(seen.size).toBe(curiosities.length);
  const records=await page.evaluate(count=>{
    const key='ludoteca-profiles-v2';
    // Store migrations may use a newer canonical key; find the saved profile.
    for(let i=0;i<localStorage.length;i++){
      const value=JSON.parse(localStorage.getItem(localStorage.key(i))||'null');
      const p=value?.profiles?.find(p=>p.name==='Nube');
      if(p?.events?.filter(e=>e.type==='curiosidades.completed').length===count)return p.events;
    }
    return [];
  },curiosities.length);
  const samples=records.filter(e=>e.type==='reading.timed'&&e.mode==='curiosidades');
  expect(samples.length).toBe(curiosities.length);
  expect(samples.map(e=>e.words)).toEqual(words);
  expect(new Set(samples.map(e=>e.session)).size).toBe(curiosities.length);
  const outcomes=records.filter(e=>e.type==='curiosidades.outcome');
  expect(outcomes).toHaveLength(curiosities.length);
  expect(outcomes[0].firstTry).toBe(false);
  expect(outcomes.slice(1).every(e=>e.firstTry)).toBe(true);
  const last=await title.textContent();
  await page.getByRole('button',{name:'Otra curiosidad'}).tap();
  await expect(title).not.toHaveText(last);
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await page.locator('#home-reading-stats').tap();
  await expect(page.locator('#global-reading-mode option[value="curiosidades"]')).toHaveText('Un mundo de curiosidades');
});

test('revisión familiar desde el panel y la cabecera sin cambiar el progreso ni contar ese tiempo',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0]);
  const checkReview=async()=>{
    const review=page.getByRole('dialog',{name:'Curiosidades con respuestas'});
    await expect(review).toBeVisible();
    await expect(review.getByRole('heading',{name:'Curiosidades con respuestas'})).toBeFocused();
    const cards=review.locator('.ui-page-book section');
    await expect(cards).toHaveCount(curiosities.length);
    for(const [index,card] of curiosities.entries()){
      await expect(cards.nth(index).getByRole('heading')).toHaveText(card.title);
      await expect(cards.nth(index).getByRole('img')).toHaveAttribute('src',/art\/curiosidades\/.+\.[a-f0-9]{20}\.webp$/);
      await expect(cards.nth(index)).toContainText('Respuesta: '+card.options[card.correct]);
      await expect(cards.nth(index).getByRole('link',{name:'Fuente'})).toHaveAttribute('href',card.source);
    }
    await expect.poll(()=>cards.first().getByRole('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    expect(await review.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await cards.last().getByRole('heading').scrollIntoViewIfNeeded();
    expect(await review.getByRole('button',{name:'Cerrar',exact:true}).evaluate(button=>{
      const box=button.getBoundingClientRect(),dialog=button.closest('dialog').getBoundingClientRect();
      return box.top>=dialog.top&&box.bottom<=dialog.bottom;
    })).toBe(true);
    return review;
  };
  await page.getByRole('button',{name:'Familia',exact:true}).tap();
  const family=page.getByRole('button',{name:'Ver todas las curiosidades'});
  await family.tap();
  let dialog=await checkReview();
  await dialog.getByRole('button',{name:'Cerrar',exact:true}).tap();
  await expect(family).toBeFocused();
  expect((await saved()).events).toEqual([]);
  expect((await saved()).curiosityDeck).toBeUndefined();
  await page.getByRole('button',{name:'Volver al inicio',exact:true}).tap();
  await page.clock.install();
  await page.locator('#curiosidades').tap();
  await expect.poll(()=>page.locator('.illustrated-art').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  const title=await page.locator('#illustrated-book').textContent();
  const checkpoint=(await saved()).curiosityReading;
  const deck=(await saved()).curiosityDeck;
  const control=page.getByRole('button',{name:'Ver todas las curiosidades'});
  await expect(control).toBeVisible();
  await page.clock.fastForward(3000);
  await control.tap();
  dialog=await checkReview();
  await page.clock.fastForward(60_000);
  await dialog.getByRole('button',{name:'Cerrar',exact:true}).tap();
  await expect(control).toBeFocused();
  await expect(page.locator('#illustrated-book')).toHaveText(title);
  expect((await saved()).curiosityReading).toEqual(checkpoint);
  expect((await saved()).curiosityDeck).toEqual(deck);
  expect((await saved()).events).toEqual([]);
  await page.clock.fastForward(2000);
  await page.getByRole('button',{name:'Ver pregunta',exact:true}).tap();
  const reading=(await saved()).events.find(e=>e.type==='reading.timed'&&e.mode==='curiosidades');
  expect(reading.ms).toBeGreaterThanOrEqual(4500);
  expect(reading.ms).toBeLessThan(12_000);
  // A review opened after reading returns to the same exposed question.
  await control.tap();
  dialog=page.getByRole('dialog',{name:'Curiosidades con respuestas'});
  await dialog.getByRole('button',{name:'Cerrar',exact:true}).tap();
  await expect(page.locator('#question-panel')).toBeVisible();
  expect((await saved()).events.filter(e=>e.type==='reading.timed')).toHaveLength(1);
});

test('curiosidades: una lectura de dos minutos prioriza una ficha breve sin repetir ni limitar el tiempo',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  // A returning reader has already read a medium-length fact. Simulate a
  // comparable timing without real child data and let the normal UI choose.
  const medium=curiosities.find(c=>c.id==='pulpo');
  await page.evaluate(({id,words,letters})=>{
    const key='ludoteca-profiles-v3',store=JSON.parse(localStorage.getItem(key)),p=store.profiles[0];
    p.curiosityDeck={current:id,seen:[id]};
    p.curiosityReading={version:1,index:0,phase:'done'};
    p.events.push({type:'reading.timed',mode:'curiosidades',chapter:id,at:Date.now(),ms:120_000,words,letters});
    localStorage.setItem(key,JSON.stringify(store));
  },{id:medium.id,...readingTextSize(medium.text)});
  await page.reload();
  await page.locator('#curiosidades').tap();
  const title=await page.locator('#illustrated-book').textContent();
  const next=curiosities.find(c=>c.title===title);
  expect(next.id).not.toBe(medium.id);
  expect(readingTextSize(next.text).words).toBeLessThan(21);
  await expect(page.getByRole('button',{name:'Ver pregunta',exact:true})).toBeVisible();
});
