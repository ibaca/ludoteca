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
  await expect(page.getByLabel('Nivel',{exact:true})).toHaveValue('1');
  await page.getByRole('button',{name:'Empezar',exact:true}).tap();
  await expect(page.locator('#riddle-text')).toHaveText('Primero la luna. Luego el sol.');
  await expect(page.getByRole('button',{name:'Acertijo 1 de 4. Elegir acertijo'})).toBeVisible();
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
  await page.getByRole('button',{name:'Elegir otro nivel'}).tap();
  await expect(page).toHaveURL(/#acertijos\/niveles$/);
});

test('Acertijos: un selector, vuelta real de navegador, enlace directo y preferencias antiguas',async({page})=>{
  const level=page.getByLabel('Nivel',{exact:true});
  await expect(page.locator('.riddle-settings select')).toHaveCount(1);
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3';
    const data=JSON.parse(localStorage.getItem(key));
    data.profiles[0].riddleOptions={length:'long',clues:2};
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await expect(level).toHaveValue('3');
  await level.selectOption('2');
  await page.getByRole('button',{name:'Empezar',exact:true}).tap();
  await expect(page).toHaveURL(/#acertijos\/jugar\/2$/);
  await expect(page.locator('#riddle-text')).toHaveText('La tortuga va primero. El conejo va al final.');
  await page.goBack();
  await expect(page).toHaveURL(/#acertijos\/niveles$/);
  await expect(level).toHaveValue('2');
  await page.goto('./#acertijos/jugar/3');
  await expect(page.locator('#riddle-text')).toContainText('Los animales cruzan el puente');
  await page.getByRole('button',{name:'Elegir nivel',exact:false}).tap();
  await expect(page).toHaveURL(/#acertijos\/niveles$/);
  await expect(level).toHaveValue('3');
});

test('Acertijos: la barra salta a un número y la revisión familiar conserva el juego',async({page})=>{
  await page.getByRole('button',{name:'Empezar',exact:true}).tap();
  await page.getByRole('button',{name:'Luna',exact:true}).tap();
  await page.locator('#riddle-progress').tap();
  const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('heading',{name:'Ir a acertijo'})).toBeVisible();
  await dialog.getByRole('button',{name:'Ver todos con respuestas'}).tap();
  await expect(dialog.getByRole('heading',{name:'Acertijos con respuestas'})).toBeVisible();
  await expect(dialog.getByText('Pon el globo encima de la silla. Pon la pelota debajo.')).toBeVisible();
  await dialog.getByRole('button',{name:'Cerrar',exact:true}).tap();
  await expect(page.locator('#riddle-progress')).toBeFocused();
  await expect(page.getByRole('img',{name:'Puesto 1: Luna'})).toBeVisible();
  await page.locator('#riddle-progress').tap();
  await dialog.getByRole('button',{name:'Acertijo 3',exact:true}).tap();
  await expect(page.locator('#riddle-text')).toHaveText('Primero la fresa. Luego la pera.');
  await expect(page.locator('#riddle-progress')).toHaveAccessibleName('Acertijo 3 de 4. Elegir acertijo');
  await page.locator('#riddle-progress').tap();
  await dialog.getByRole('button',{name:'Acertijo 1',exact:true}).tap();
  await expect(page.getByRole('img',{name:'Puesto 1: Luna'})).toBeVisible();
});
