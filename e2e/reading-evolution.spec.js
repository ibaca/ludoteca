import {expect,test} from '@playwright/test';

test('Mi evolución une las vistas sin mezclar el ritmo del juego con la referencia oral',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    const at=Date.now();
    data.profiles[0].events=[
      {type:'reading.timed',at,mode:'practice',ms:9000,words:3,letters:15},
      {type:'reading.timed',at,mode:'dynamic',run:'demo',turn:1,ms:6000,words:6,letters:20}
    ];
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#home-reading-stats').tap();
  const tabs=page.getByRole('navigation',{name:'Vistas de Mi evolución'});
  const general=tabs.getByRole('link',{name:'General',exact:true});
  const speed=tabs.getByRole('link',{name:'Reto de lectura',exact:true});
  await expect(page.getByRole('heading',{name:'Mi evolución'})).toBeFocused();
  await expect(general).toHaveAttribute('aria-current','page');
  await expect(page.locator('[data-reading-today]')).toHaveText('9');
  await expect(page.locator('[data-reading-today-pace]')).toHaveText('36 pal/min');

  await page.getByText('Referencia de lectura oral: 1.º de Primaria',{exact:true}).tap();
  await expect(page.getByText('No son metas ni son comparables con el ritmo del juego.')).toBeVisible();
  expect(await page.locator('.evolution-reference meter').count()).toBe(3);
  await speed.tap();
  await expect(page).toHaveURL(/#estadisticas\/reto$/);
  await expect(speed).toHaveAttribute('aria-current','page');
  await expect(page.locator('[data-reading-units="wpm"]')).toBeVisible();
  await expect(page.locator('[data-reading-units="wpm"] [data-reading-value]')).toContainText('60 pal/min');
  await page.locator('[data-reading-metric]').selectOption('words');
  await general.tap();
  await expect(page.locator('#global-reading-metric')).toHaveValue('words');
  await page.goBack();
  await expect(speed).toHaveAttribute('aria-current','page');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Elegir modo'}).tap();
  await page.locator('#speed-history').tap();
  await expect(speed).toHaveAttribute('aria-current','page');

  await page.getByRole('button',{name:'Familia',exact:true}).tap();
  await page.locator('#family-global-reading').tap();
  await expect(general).toHaveAttribute('aria-current','page');
  await speed.tap();
  await expect(page).toHaveURL(/#estadisticas\/familia\/reto$/);
  await page.getByRole('button',{name:'Volver a Familia'}).tap();
  await expect(page.getByRole('heading',{name:'Panel familiar'})).toBeVisible();

  await page.goto('./#reto-lectura/historial');
  await expect(speed).toHaveAttribute('aria-current','page');
  await expect(page).toHaveURL(/#estadisticas\/reto$/);
});
