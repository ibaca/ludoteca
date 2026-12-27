import {expect,test} from '@playwright/test';
import {curiosities} from '../src/curiosity-content.js';
import {curiosityDifficulty} from '../src/curiosity-difficulty.js';
import {readingTextSize} from '../src/metrics.js';

test('curiosidades: lectura autónoma, audio compartido, corrección, bolsa y métricas',async({page})=>{
  test.setTimeout(180_000);
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  const launch=page.locator('#curiosidades');
  await expect(launch).toHaveText('Ver curiosidades');
  await launch.tap();
  await expect(page).toHaveURL(/#curiosidades\/catalogo$/);
  await page.locator('#curiosity-level').selectOption('all');
  await page.locator('#curiosity-start').tap();
  await expect(page).toHaveURL(/#curiosidades\/leer$/);
  const title=page.locator('#illustrated-book');
  const current=await title.textContent();
  const art=page.locator('.illustrated-art');
  await expect(art).toHaveAttribute('src',/art\/curiosidades\/[^/]+\.[a-f0-9]{20}\.webp$/);
  await expect.poll(()=>art.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('#illustrated-text')).toHaveCount(0);
  await page.getByRole('button',{name:'Empezar a leer'}).tap();
  await expect(page.locator('#illustrated-text .word-button').first()).toBeVisible();
  await expect(page.locator('#illustrated-later')).toHaveCount(0);
  await expect(page.locator('#illustrated-pages')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await expect(launch).toHaveText('Ver curiosidades');
  await launch.tap();
  await expect(page).toHaveURL(/#curiosidades\/catalogo$/);
  await page.locator('#curiosity-start').tap();
  await expect(title).toHaveText(current);
  const reveal=page.getByRole('button',{name:'Ver pregunta',exact:true});
  await page.getByRole('button',{name:'Empezar a leer'}).tap();
  await reveal.tap();
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await expect(launch).toHaveText('Ver curiosidades');
  await launch.tap();
  await expect(page).toHaveURL(/#curiosidades\/catalogo$/);
  await page.locator('#curiosity-start').tap();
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
    if(i>0){await page.getByRole('button',{name:'Empezar a leer'}).tap();await reveal.tap();}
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
    if(i<curiosities.length-1){
      await expect(page.locator('#curiosity-start')).toHaveText('🎲 Curiosidad al azar');
      // Both ways of moving forward use the same bag.
      if(i%2===0)await page.locator('#curiosity-start').tap();
      else await page.locator('.curiosity-recommendations [data-curiosity]').first().tap();
    }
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
  await page.locator('#curiosity-start').tap();
  await expect(title).not.toHaveText(last);
  await page.locator('#game-local-back').tap();
  await expect(page.locator('#curiosity-progress')).toHaveText(curiosities.length+' de '+curiosities.length+' descubiertas');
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
    const review=page.getByRole('region',{name:'Curiosidades con respuestas'});
    await expect(review).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(review.getByRole('heading',{name:'Curiosidades con respuestas'})).toBeFocused();
    const cards=review.locator('.ui-review-entry');
    await expect(cards).toHaveCount(curiosities.length);
    expect(await cards.locator('summary strong').allTextContents()).toEqual(curiosities.map(c=>c.title));
    await expect(cards.locator('summary small').first()).toContainText('palabras');
    await expect(review.locator('.ui-review-entry[open]')).toHaveCount(0);
    const first=cards.first(),card=curiosities[0];
    await first.locator('summary').tap();
    await expect(first.getByRole('img')).toHaveAttribute('src',/art\/curiosidades\/.+\.[a-f0-9]{20}\.webp$/);
    await expect(first).toContainText('Respuesta: '+card.options[card.correct]);
    await expect(first.getByRole('link',{name:'Fuente'})).toHaveAttribute('href',card.source);
    await expect.poll(()=>first.getByRole('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    expect(await review.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await first.locator('summary').tap();
    await cards.last().locator('summary').scrollIntoViewIfNeeded();
    expect(await review.getByRole('button',{name:'Volver'}).evaluate(button=>{const box=button.getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight;})).toBe(true);
    return review;
  };
  await page.getByRole('button',{name:'Familia',exact:true}).tap();
  const family=page.getByRole('button',{name:'Ver todas las curiosidades'});
  await family.tap();
  await expect(page).toHaveURL(/#revision-curiosidades\/familia$/);
  let dialog=await checkReview();
  await dialog.getByRole('button',{name:'Volver'}).tap();
  await expect(page).toHaveURL(/#familia$/);
  await expect(family).toBeFocused();
  expect((await saved()).events).toEqual([]);
  expect((await saved()).curiosityDeck).toBeUndefined();
  await page.getByRole('button',{name:'Volver al inicio',exact:true}).tap();
  await page.clock.install();
  await page.locator('#curiosidades').tap();
  await page.locator('#curiosity-start').tap();
  await expect.poll(()=>page.locator('.illustrated-art').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  const title=await page.locator('#illustrated-book').textContent();
  const checkpoint=(await saved()).curiosityReading;
  const deck=(await saved()).curiosityDeck;
  const control=page.getByRole('button',{name:'Ver todas las curiosidades'});
  await expect(control).toBeVisible();
  await page.clock.fastForward(30_000);
  await expect(page.locator('#illustrated-text')).toHaveCount(0);
  expect((await saved()).events).toEqual([]);
  expect((await saved()).playTime?.curiosidades??0).toBe(0);
  await page.getByRole('button',{name:'Empezar a leer'}).tap();
  await page.clock.fastForward(3000);
  await control.tap();
  await expect(page).toHaveURL(/#revision-curiosidades\/curiosidades$/);
  dialog=await checkReview();
  await page.clock.fastForward(60_000);
  await page.goBack();
  await expect(page).toHaveURL(/#curiosidades\/leer$/);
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
  dialog=page.getByRole('region',{name:'Curiosidades con respuestas'});
  await dialog.getByRole('button',{name:'Volver'}).tap();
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
  const medium=curiosities.find(c=>c.id==='velcro');
  await page.evaluate(({id,words,letters})=>{
    const key='ludoteca-profiles-v3',store=JSON.parse(localStorage.getItem(key)),p=store.profiles[0];
    p.curiosityDeck={current:id,seen:[id]};
    p.curiosityReading={version:1,index:0,phase:'done'};
    p.events.push({type:'reading.timed',mode:'curiosidades',chapter:id,at:Date.now(),ms:120_000,words,letters});
    localStorage.setItem(key,JSON.stringify(store));
  },{id:medium.id,...readingTextSize(medium.text)});
  await page.reload();
  await page.locator('#curiosidades').tap();
  await page.locator('#curiosity-start').tap();
  const title=await page.locator('#illustrated-book').textContent();
  const next=curiosities.find(c=>c.title===title);
  expect(next.id).not.toBe(medium.id);
  expect(readingTextSize(next.text).words).toBeLessThan(21);
  await page.getByRole('button',{name:'Empezar a leer'}).tap();
  await expect(page.getByRole('button',{name:'Ver pregunta',exact:true})).toBeVisible();
});

test('catálogo familiar: recupera una ruta de revisión tras recargar y vuelve al origen',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.getByRole('button',{name:'Familia',exact:true}).tap();
  await page.getByRole('button',{name:'Ver todas las curiosidades'}).tap();
  await page.reload();
  await expect(page.getByRole('region',{name:'Curiosidades con respuestas'})).toBeVisible();
  const topics=page.getByLabel('Tema',{exact:true});
  await topics.selectOption('science');
  await expect(page.locator('.ui-review-entry')).toHaveCount(25);
  await expect(page.locator('#curiosity-count')).toContainText('25 curiosidades');
  await topics.selectOption('Física');
  await expect(page.locator('.ui-review-entry')).toHaveCount(8);
  await topics.selectOption('all');
  await expect(page.locator('.ui-review-entry')).toHaveCount(curiosities.length);
  await page.locator('#curiosity-review-back').tap();
  await expect(page).toHaveURL(/#familia$/);
  await expect(page.getByRole('heading',{name:'Panel familiar'})).toBeVisible();
});

test('el catálogo ofrece tres recomendaciones y elección directa; marca solo fichas terminadas',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.clock.install();
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0]);
  await page.locator('#curiosidades').tap();
  await page.locator('#curiosity-level').selectOption('all');
  const tiles=page.locator('#curiosity-catalogue [data-curiosity]');
  const choices=page.locator('.curiosity-recommendations [data-curiosity]');
  await expect(tiles).toHaveCount(curiosities.length);
  await expect(choices).toHaveCount(3);
  await expect(page.locator('#curiosity-progress')).toHaveText('0 de '+curiosities.length+' descubiertas');
  expect((await saved()).curiosityDeck).toBeUndefined();
  await page.clock.fastForward(60_000);
  expect((await saved()).events).toEqual([]);
  const card=curiosities.find(c=>c.id==='grillo');
  await page.locator('#curiosity-catalogue [data-curiosity="grillo"]').tap();
  await expect(page.locator('#illustrated-book')).toHaveText(card.title);
  await expect(page.locator('#illustrated-text')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Ver pregunta'})).toHaveCount(0);
  await page.clock.fastForward(30_000);
  await page.getByRole('button',{name:'Empezar a leer'}).tap();
  await page.clock.fastForward(5000);
  await page.getByRole('button',{name:'Ver pregunta',exact:true}).tap();
  const reading=(await saved()).events.find(e=>e.type==='reading.timed');
  expect(reading.ms).toBeGreaterThanOrEqual(4900);
  expect(reading.ms).toBeLessThan(12_000);
  await page.locator('[data-quiz-answer]').nth(card.correct).tap();
  await page.getByRole('dialog').getByRole('button',{name:'Terminar'}).tap();
  await expect(choices).toHaveCount(3);
  await expect(page.locator('.curiosity-recommendations [data-curiosity="grillo"]')).toHaveCount(0);
  await page.locator('#game-local-back').tap();
  await expect(page.locator('#curiosity-progress')).toHaveText('1 de '+curiosities.length+' descubiertas');
  await expect(page.locator('#curiosity-catalogue [data-curiosity="grillo"]')).toHaveAttribute('aria-label',card.title+', descubierta');
  await page.reload();
  await expect(page.locator('#curiosity-progress')).toHaveText('1 de '+curiosities.length+' descubiertas');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('curiosidades: nivel inicial fácil, selector persistente, dificultad conceptual y fotos claras',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#curiosidades').tap();
  const select=page.locator('#curiosity-level');
  const choices=page.locator('.curiosity-recommendations [data-curiosity]');
  const catalogue=page.locator('#curiosity-catalogue [data-curiosity]');
  const idsForLevel=level=>curiosities.filter(c=>curiosityDifficulty(c).level===level).map(c=>c.id);
  const ids=locator=>locator.evaluateAll(els=>els.map(el=>el.dataset.curiosity));
  await expect(select).toHaveValue('1');
  expect(await ids(catalogue)).toEqual(idsForLevel(1));
  expect(await ids(choices)).not.toContain('hierro-oxido');
  await expect(page.locator('#curiosity-catalogue [data-curiosity="elefante-salto"]')).toBeVisible();
  await page.locator('#curiosity-start').tap();
  const picked=await page.locator('#illustrated-book').textContent();
  expect(idsForLevel(1)).toContain(curiosities.find(c=>c.title===picked)?.id);
  await page.locator('#game-local-back').tap();
  await select.selectOption('3');
  expect(await ids(catalogue)).toEqual(idsForLevel(3));
  expect((await ids(choices)).every(id=>idsForLevel(3).includes(id))).toBe(true);
  await page.reload();await expect(select).toHaveValue('3');
  const iron=page.locator('#curiosity-catalogue [data-curiosity="hierro-oxido"]');
  await expect(iron).toBeVisible();
  const photo=iron.locator('img');
  await expect.poll(()=>photo.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  expect(await photo.evaluate(img=>getComputedStyle(img).objectFit)).toBe('contain');
  expect(await iron.evaluate(el=>getComputedStyle(el,'::before').content)).toBe('none');
  await iron.tap();await expect(page.locator('#illustrated-book')).toHaveText('Hierro que cambia de color');
  await page.getByRole('button',{name:'Empezar a leer'}).tap();
  await page.getByRole('button',{name:'Ver pregunta',exact:true}).tap();
  await page.locator('[data-quiz-answer]').first().tap();
  await page.getByRole('dialog').getByRole('button',{name:'Terminar'}).tap();
  expect((await ids(choices)).every(id=>idsForLevel(3).includes(id))).toBe(true);
  await page.locator('#curiosity-start').tap();
  const next=await page.locator('#illustrated-book').textContent();
  expect(next).not.toBe('Hierro que cambia de color');
  expect(idsForLevel(3)).toContain(curiosities.find(c=>c.title===next)?.id);
  await expect(page.locator('#illustrated-text')).toHaveCount(0);
  await page.locator('#game-local-back').tap();await select.selectOption('1');
  await expect(catalogue).toHaveCount(idsForLevel(1).length);
  await expect(page.locator('#curiosity-catalogue [data-curiosity="pulpo"] img')).toHaveAttribute('data-art-tone','lift');
  await page.locator('#curiosity-catalogue [data-curiosity="pulpo"]').tap();
  expect(await page.locator('.illustrated-art').evaluate(img=>getComputedStyle(img).filter)).not.toBe('none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
