import {test,expect} from '@playwright/test';

test('a static release check offers an optional update without destroying the profile',async({page})=>{
  await page.route('**/release.json?*',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({version:'ffffffffffff'})}));
  await page.goto('./');
  await expect(page.locator('#release-notice')).toBeVisible({timeout:15000});
  await expect(page.getByRole('button',{name:'Actualizar ahora'})).toBeVisible();
  await page.getByRole('button',{name:'Luego',exact:true}).click();
  await expect(page.locator('#release-notice')).toHaveCount(0);
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await expect(page.locator('.world-hero')).toContainText('Nube');
  await expect(page.locator('#release-notice')).toHaveCount(0);
});
