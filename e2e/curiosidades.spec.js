import {expect,test} from '@playwright/test';
import {curiosities} from '../src/curiosity-content.js';
import {readingTextSize} from '../src/metrics.js';

test('curiosidades: lectura autónoma, audio compartido, corrección, bolsa y métricas',async({page})=>{
  test.setTimeout(60_000);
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
  expect(seen.size).toBe(10);
  const records=await page.evaluate(()=>{
    const key='ludoteca-profiles-v2';
    // Store migrations may use a newer canonical key; find the saved profile.
    for(let i=0;i<localStorage.length;i++){
      const value=JSON.parse(localStorage.getItem(localStorage.key(i))||'null');
      const p=value?.profiles?.find(p=>p.name==='Nube');
      if(p?.events?.filter(e=>e.type==='curiosidades.completed').length===10)return p.events;
    }
    return [];
  });
  const samples=records.filter(e=>e.type==='reading.timed'&&e.mode==='curiosidades');
  expect(samples.length).toBe(10);
  expect(samples.map(e=>e.words)).toEqual(words);
  expect(new Set(samples.map(e=>e.session)).size).toBe(10);
  const last=await title.textContent();
  await page.getByRole('button',{name:'Otra curiosidad'}).tap();
  await expect(title).not.toHaveText(last);
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await page.locator('#home-reading-stats').tap();
  await expect(page.locator('#global-reading-mode option[value="curiosidades"]')).toHaveText('Un mundo de curiosidades');
});
