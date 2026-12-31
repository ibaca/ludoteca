import {test,expect} from '@playwright/test';

test.use({launchOptions:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}});
test('lápiz natural dibuja píxeles transparentes y conserva presión al recargar',async({page})=>{
  page.on('console',message=>{if(message.text().includes('[Ludoteca pinceles]'))console.log(message.text());});
  await page.setViewportSize({width:390,height:844});
  await page.goto('./');
  const hasGL=await page.evaluate(()=>Boolean(document.createElement('canvas').getContext('webgl2')));
  test.skip(!hasGL,'Chromium no expone WebGL2');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#aprendo-dibujar').click();
  await page.locator('#drawing-unicornio').click();
  const paper=page.locator('.drawing-paper');
  await expect(paper).toHaveAttribute('data-renderer','svg');
  await page.getByLabel('Estilo de trazo').selectOption('natural');
  await expect(paper).toHaveAttribute('data-renderer','p5',{timeout:15000});
  const hasInk=()=>page.locator('.drawing-natural-ink').evaluate(c=>{
    const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let ink=0,clear=0;for(let i=3;i<data.length;i+=4){if(data[i]>15)ink++;else if(data[i]===0)clear++;}
    return {ink,clear};
  });
  expect((await hasInk()).ink).toBe(0);
  await expect(page.locator('.drawing-natural-live')).toHaveCount(0);
  // SVG guide is above raster textures, and no canvas can overflow the paper.
  expect(await page.evaluate(()=>{const p=document.querySelector('.drawing-paper'),r=p.getBoundingClientRect(),svg=p.querySelector('svg'),guide=p.querySelector('.drawing-guide path');return Boolean(guide)&&Number(getComputedStyle(svg).zIndex)>Number(getComputedStyle(p.querySelector('.drawing-natural-ink')).zIndex)&&[...p.querySelectorAll('canvas')].every(c=>{const b=c.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom+1&&b.left>=r.left&&b.right<=r.right+1;});})).toBe(true);
  await page.evaluate(()=>{
    const svg=document.querySelector('#drawing-pad'),b=svg.getBoundingClientRect();
    const fire=(type,x,y,pressure)=>svg.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'pen',pointerId:53,button:0,buttons:type==='pointerup'?0:1,pressure,clientX:b.x+b.width*x,clientY:b.y+b.height*y}));
    fire('pointerdown',.3,.3,.2);fire('pointermove',.4,.4,.5);fire('pointermove',.5,.4,.8);
    if(getComputedStyle(svg.querySelector('.drawing-ink path')).visibility!=='visible')throw new Error('Live SVG stroke is hidden');
    window.finishNaturalTest=()=>fire('pointerup',.6,.5,.9);
  });
  // Wait for a real texture while the pointer is still held down.
  await expect.poll(()=>page.locator('.drawing-natural-preview').evaluate(c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>15)n++;return n;}),{timeout:8000}).toBeGreaterThan(10);
  await page.evaluate(()=>window.finishNaturalTest());
  const pixels=await hasInk();
  expect(pixels.ink).toBeGreaterThan(10);
  expect(pixels.clear).toBeGreaterThan(pixels.ink);
  await page.reload();
  await expect(paper).toHaveAttribute('data-renderer','p5',{timeout:15000});
  expect((await hasInk()).ink).toBeGreaterThan(10);
  await page.locator('#drawing-undo').click();
  await expect(paper).toHaveAttribute('data-renderer','p5',{timeout:15000});
  expect((await hasInk()).ink).toBe(0);
});
