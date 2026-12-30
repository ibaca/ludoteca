import {test,expect} from '@playwright/test';

test('tableta: catálogo, voz, dibujo con puntero, pasos y reanudación',async({page})=>{
  await page.setViewportSize({width:1180,height:820});
  await page.addInitScript(()=>{
    const voices=[];window.testSpoken=voices;
    window.speechSynthesis.speak=utterance=>{voices.push(utterance.text);utterance.onstart?.();utterance.onend?.();};
  });
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  expect(await page.locator('#app').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(1100);
  await expect(page.getByRole('button',{name:'Actualizar'})).toBeVisible();
  await page.locator('#aprendo-dibujar').click();
  await expect(page).toHaveURL(/#dibujar\/catalogo$/);
  await page.locator('#drawing-unicornio').click();
  await expect(page.locator('.drawing-title')).toContainText('Paso 1 de 16');
  await expect(page.locator('#drawing-next')).toBeDisabled();
  await page.locator('#drawing-listen').click();
  expect(await page.evaluate(()=>window.testSpoken.at(-1))).toContain('curva');
  const pad=page.locator('#drawing-pad');const bounds=await pad.boundingBox();
  await page.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.3);
  await page.mouse.down();await page.mouse.move(bounds.x+bounds.width*.35,bounds.y+bounds.height*.4,{steps:10});await page.mouse.up();
  await expect(page.locator('.drawing-ink path')).toHaveCount(1);
  await page.locator('#drawing-next').click();
  await expect(page.locator('.drawing-title')).toContainText('Paso 2 de 16');
  await expect(page.locator('.drawing-ink path')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.drawing-title')).toContainText('Paso 2 de 16');
  await expect(page.locator('.drawing-ink path')).toHaveCount(1);
  await page.locator('#drawing-undo').click();
  await expect(page.locator('.drawing-ink path')).toHaveCount(0);
  await page.locator('#game-local-back').click();
  await page.locator('#drawing-sirena').click();
  await expect(page.locator('.drawing-title')).toContainText('Paso 1 de 18');
  await expect(page.locator('.drawing-ink path')).toHaveCount(0);
});

test('móvil: portada conserva anchura y botón de actualización recarga el perfil',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.locator('#home-update').click();
  await expect(page.locator('#home-update')).toHaveText('↻ Actualizar',{timeout:15000});
  await expect(page.locator('.world-hero')).toContainText('Nube');
});
