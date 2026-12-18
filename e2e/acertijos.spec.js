import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#acertijos').tap();
});

test('Acertijos: lectura corta, toca en orden y coloca con dos toques, sin reloj ni notas',async({page})=>{
  await expect(page.getByRole('heading',{name:'Acertijos'})).toBeVisible();
  await expect(page.getByLabel('Cantidad de lectura')).toHaveValue('short');
  await expect(page.getByLabel('Dificultad de lógica')).toHaveValue('1');
  await page.getByRole('button',{name:'Empezar',exact:true}).tap();
  await expect(page.locator('#riddle-text')).toHaveText('Primero la luna. Luego el sol.');
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await page.getByRole('button',{name:'Sol',exact:true}).tap();
  await expect(page.locator('#riddle-status')).toHaveText(/prueba otra vez/);
  await page.getByRole('button',{name:'Luna',exact:true}).tap();
  await expect(page.getByRole('img',{name:'Puesto 1: Luna'})).toBeVisible();
  await page.getByRole('button',{name:'Sol',exact:true}).tap();
  await expect(page.locator('#riddle-status')).toHaveText('¡Lo has resuelto!');
  await page.getByRole('button',{name:'Siguiente',exact:true}).tap();
  await page.getByRole('button',{name:'Dentro',exact:true}).tap();
  await expect(page.locator('#riddle-status')).toHaveText('Primero toca un dibujo.');
  await page.getByRole('button',{name:'Estrella',exact:true}).tap();
  await page.getByRole('button',{name:'Encima',exact:true}).tap();
  await expect(page.locator('#riddle-status')).toHaveText(/prueba otra vez/);
  await page.getByRole('button',{name:'Dentro',exact:true}).tap();
  await expect(page.getByRole('button',{name:'Dentro: Estrella',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Siguiente',exact:true}).tap();
  for(const name of ['Fresa','Pera'])await page.getByRole('button',{name,exact:true}).tap();
  await page.getByRole('button',{name:'Siguiente',exact:true}).tap();
  await page.getByRole('button',{name:'Pelota',exact:true}).tap();
  await page.getByRole('button',{name:'Debajo',exact:true}).tap();
  await page.getByRole('button',{name:'Terminar',exact:true}).tap();
  await expect(page.getByRole('heading',{name:'¡Acertijos resueltos!'})).toBeVisible();
  expect(await page.evaluate(()=>{
    const profile=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {events:profile.events,playTime:profile.playTime?.acertijos};
  })).toEqual({events:[],playTime:undefined});
});

test('Acertijos: texto ampliado y dos pistas son dos selecciones independientes',async({page})=>{
  await page.getByLabel('Dificultad de lógica').selectOption('2');
  await page.getByRole('button',{name:'Empezar',exact:true}).tap();
  await expect(page.locator('#riddle-text')).toHaveText('La tortuga va primero. El conejo va al final.');
  await page.getByRole('button',{name:'Inicio',exact:true}).tap();
  await page.locator('#acertijos').tap();
  await expect(page.getByLabel('Dificultad de lógica')).toHaveValue('2');
  await page.getByLabel('Dificultad de lógica').selectOption('1');
  await page.getByLabel('Cantidad de lectura').selectOption('long');
  await page.getByRole('button',{name:'Empezar',exact:true}).tap();
  await expect(page.locator('#riddle-text')).toContainText('Va a empezar el desfile del cielo.');
  await expect(page.locator('[data-riddle-piece]')).toHaveCount(2);
  await page.reload();
  await expect(page.getByLabel('Cantidad de lectura')).toHaveValue('long');
  await expect(page.getByLabel('Dificultad de lógica')).toHaveValue('1');
});
