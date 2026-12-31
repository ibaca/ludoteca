import {test,expect} from '@playwright/test';

test.use({launchOptions:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}});
test('lápiz natural dibuja píxeles transparentes y conserva presión al recargar',async({page})=>{
  page.on('console',message=>{if(message.text().includes('[Ludoteca pinceles]'))console.log(message.text());});
  await page.setViewportSize({width:1024,height:768});
  await page.goto('./');
  const hasGL=await page.evaluate(()=>Boolean(document.createElement('canvas').getContext('webgl2')));
  test.skip(!hasGL,'Chromium no expone WebGL2');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#aprendo-dibujar').click();
  await page.locator('#drawing-unicornio').click();
  const paper=page.locator('.drawing-paper');
  await expect(paper).toHaveAttribute('data-renderer','p5',{timeout:15000});
  const hasInk=()=>page.locator('.drawing-natural-ink').evaluate(c=>{
    const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let ink=0,clear=0;for(let i=3;i<data.length;i+=4){if(data[i]>15)ink++;else if(data[i]===0)clear++;}
    return {ink,clear};
  });
  expect((await hasInk()).ink).toBe(0);
  await page.evaluate(()=>{
    const svg=document.querySelector('#drawing-pad'),b=svg.getBoundingClientRect();
    const fire=(type,x,y,pressure)=>svg.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'pen',pointerId:53,button:0,buttons:type==='pointerup'?0:1,pressure,clientX:b.x+b.width*x,clientY:b.y+b.height*y}));
    fire('pointerdown',.3,.3,.2);fire('pointermove',.4,.4,.5);fire('pointermove',.5,.4,.8);fire('pointerup',.6,.5,.9);
  });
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
