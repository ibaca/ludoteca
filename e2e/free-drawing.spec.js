import {test,expect} from '@playwright/test';

async function open(page){
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#aprendo-dibujar').click();
  await page.locator('#drawing-free').click();
  await expect(page).toHaveURL(/#dibujar\/libre$/);
  await expect(page.locator('#free-storage')).toHaveText('Guardado en este dispositivo');
}
async function stroke(page,x=.35,y=.35){
  const b=await page.locator('#free-pad').boundingBox();
  await page.mouse.move(b.x+b.width*x,b.y+b.height*y);
  await page.mouse.down();await page.mouse.move(b.x+b.width*(x+.1),b.y+b.height*(y+.1),{steps:8});await page.mouse.up();
}
test('virtual paper: draw, pan offscreen, add another mark, return and persist',async({page})=>{
  await page.setViewportSize({width:1024,height:768});
  await open(page);
  const pad=page.locator('#free-pad'),b=await pad.boundingBox();
  expect(b.width).toBeGreaterThan(1010);
  expect(b.height).toBeGreaterThan(290);
  await stroke(page);
  const first=await pad.locator('.drawing-ink path').getAttribute('d');
  await page.locator('#free-pan').click();
  for(let i=0;i<3;i++){
    await page.mouse.move(b.x+b.width*.9,b.y+b.height*.5);await page.mouse.down();
    await page.mouse.move(b.x+b.width*.1,b.y+b.height*.5,{steps:10});await page.mouse.up();
  }
  await expect(pad.locator('.drawing-ink path')).toHaveCount(0);
  await page.locator('#free-draw').click();
  await stroke(page);
  await expect(pad.locator('.drawing-ink path')).toHaveCount(1);
  expect(await pad.locator('.drawing-ink path').getAttribute('d')).not.toBe(first);
  await page.locator('#free-home').click();
  await expect(pad.locator('.drawing-ink path')).toHaveAttribute('d',first);
  await page.reload();
  await expect(page.locator('#free-storage')).toHaveText('Guardado en este dispositivo');
  await expect(pad.locator('.drawing-ink path')).toHaveAttribute('d',first);
  await expect(page.locator('#free-undo')).toBeEnabled();
  await page.locator('#free-undo').click();// Undoes last far-away mark, not the visible first one.
  await expect(pad.locator('.drawing-ink path')).toHaveAttribute('d',first);
  await page.locator('#free-undo').click();
  await expect(pad.locator('.drawing-ink path')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#free-storage')).toHaveText('Guardado en este dispositivo');
  await expect(pad.locator('.drawing-ink path')).toHaveCount(0);
});
test('drag a mountain guide, draw the steps, and drop another without stamping art',async({page})=>{
  await page.setViewportSize({width:1024,height:768});
  await open(page);
  const pad=page.locator('#free-pad'),b=await pad.boundingBox();
  const tile=await page.locator('[data-free-guide="montana"]').boundingBox();
  await page.mouse.move(tile.x+tile.width/2,tile.y+tile.height/2);await page.mouse.down();
  await page.mouse.move(b.x+b.width*.65,b.y+b.height*.45,{steps:8});await page.mouse.up();
  await expect(page.locator('#free-start')).toBeVisible();
  await expect(page.locator('#free-ghost path')).toHaveCount(4);
  await expect(pad.locator('.drawing-ink path,.drawing-paint path')).toHaveCount(0);
  const transform=await page.locator('#free-ghost').getAttribute('transform');
  await page.locator('#free-size-plus').click();
  expect(await page.locator('#free-ghost').getAttribute('transform')).not.toBe(transform);
  await page.locator('#free-start').click();
  await expect(page.locator('#free-guide path')).toHaveCount(1);
  await expect(page.locator('#free-ghost path')).toHaveCount(0);
  await expect(page.locator('#free-next')).toBeDisabled();
  for(let i=0;i<4;i++){await stroke(page,.4,.35);await expect(page.locator('#free-next')).toBeEnabled();await page.locator('#free-next').click();}
  await expect(page.locator('#free-guide path')).toHaveCount(0);
  await expect(pad.locator('.drawing-ink path')).toHaveCount(4);
  await page.locator('[data-free-guide="pajaro"]').click();
  await expect(page.locator('#free-start')).toBeVisible();
  await page.locator('#free-start').click();
  await expect(page.locator('#free-guide path')).toHaveCount(1);
  await expect(pad.locator('.drawing-ink path')).toHaveCount(4);
  await page.reload();
  await expect(page.locator('#free-guide path')).toHaveCount(1);
  await expect(pad.locator('.drawing-ink path')).toHaveCount(4);
});
test('mobile: first pen wins and controls stay within width',async({page})=>{
  await page.setViewportSize({width:390,height:844});await open(page);
  const pad=page.locator('#free-pad');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(page.locator('#free-pan')).toBeInViewport({ratio:1});
  await expect(page.locator('#free-undo')).toBeInViewport({ratio:1});
  const result=await page.evaluate(()=>{
    const pad=document.querySelector('#free-pad'),r=pad.getBoundingClientRect();
    const fire=(target,type,id,pointerType,x=.4,y=.4)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType,button:0,buttons:type==='pointerup'?0:1,clientX:r.x+r.width*x,clientY:r.y+r.height*y}));
    fire(pad,'pointerdown',31,'pen');fire(pad,'pointermove',31,'pen',.45,.45);
    fire(pad,'pointerdown',32,'touch');fire(pad,'pointerup',32,'touch');fire(pad,'pointercancel',32,'touch');
    fire(pad,'pointermove',31,'pen',.55,.55);fire(pad,'pointerup',31,'pen',.6,.6);
    return pad.querySelector('.drawing-ink path')?.getAttribute('d');
  });
  expect(result.split(' L').length).toBeGreaterThanOrEqual(4);
  await expect(pad.locator('.drawing-ink path')).toHaveCount(1);
});
