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

test('tres guías, boceto, coloreado por fases, sombras y guardado independiente',async({page})=>{
  await page.setViewportSize({width:1180,height:820});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#aprendo-dibujar').click();
  await page.locator('#drawing-unicornio').click();
  const mode=page.getByLabel('Modo de ayuda');
  await mode.selectOption('none');
  await expect(page.locator('.drawing-guide path,.drawing-ghost path,.drawing-sketch path')).toHaveCount(0);
  await mode.selectOption('step');
  await expect(page.locator('.drawing-guide path')).toHaveCount(1);
  await expect(page.locator('.drawing-sketch path')).toHaveCount(2);
  await expect(page.locator('.drawing-ghost path')).toHaveCount(0);
  await mode.selectOption('ghost');
  await expect(page.locator('.drawing-ghost path')).toHaveCount(16);
  await expect(page.locator('.drawing-guide path')).toHaveCount(1);
  const stroke=async()=>{
    const bounds=await page.locator('#drawing-pad').boundingBox();
    await page.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.3);
    await page.mouse.down();await page.mouse.move(bounds.x+bounds.width*.35,bounds.y+bounds.height*.4,{steps:5});await page.mouse.up();
  };
  for(let i=0;i<16;i++){await stroke();await page.locator('#drawing-next').click();}
  await expect(page.locator('.drawing-title')).toContainText('Colorear');
  await expect(page.locator('.drawing-ink path')).toHaveCount(16);
  await expect(page.locator('.drawing-guide path')).toHaveCount(0);
  await expect(page.locator('.drawing-ghost path')).toHaveCount(16);
  const rose=page.getByRole('button',{name:'Rosa',exact:true});
  await rose.click();await stroke();
  await expect(page.locator('.drawing-paint path')).toHaveAttribute('stroke','#F6A8D0');
  await page.getByRole('button',{name:'Rosa oscuro',exact:true}).click();
  await page.getByRole('button',{name:'Sombra suave'}).click();await stroke();
  await expect(page.locator('.drawing-paint path').nth(1)).toHaveAttribute('opacity','0.27');
  await expect(page.locator('.drawing-ink path')).toHaveCount(16);
  await page.reload();
  await expect(mode).toHaveValue('ghost');
  await expect(page.locator('.drawing-paint path')).toHaveCount(2);
  await expect(page.locator('[data-paint-tool="shadow"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('#drawing-undo').click();
  await expect(page.locator('.drawing-paint path')).toHaveCount(1);
  await expect(page.locator('.drawing-ink path')).toHaveCount(16);
  await page.locator('#drawing-finish').click();
  await expect(page.locator('.drawing-title')).toContainText('¡Terminado!');
  await page.locator('#drawing-other').click();
  await expect(page.locator('#drawing-unicornio')).toContainText('¡Terminado!');
  await page.locator('#drawing-sirena').click();
  await expect(page.locator('.drawing-ink path,.drawing-paint path')).toHaveCount(0);
  await expect(page.locator('.drawing-sketch path')).toHaveCount(3);
});

test('iPad horizontal: siguiente visible y el primer puntero no pierde el trazo',async({page})=>{
  await page.setViewportSize({width:1024,height:768});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#aprendo-dibujar').click();
  await page.locator('#drawing-sirena').click();
  await expect(page.locator('#drawing-next')).toBeInViewport({ratio:1});
  await expect(page.locator('#drawing-pad')).toBeInViewport({ratio:.75});
  await expect(page.getByText('Así va quedando',{exact:true})).toHaveCount(0);
  const paper=await page.locator('#drawing-pad').boundingBox();
  expect(paper.width).toBeGreaterThan(950);
  expect(paper.height).toBeGreaterThan(350);
  const result=await page.evaluate(()=>{
    const pad=document.querySelector('#drawing-pad'),next=document.querySelector('#drawing-next');
    const rect=pad.getBoundingClientRect();
    const fire=(target,type,pointerId,pointerType,x=.4,y=.4)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId,pointerType,button:0,buttons:type==='pointerup'?0:1,clientX:rect.x+rect.width*x,clientY:rect.y+rect.height*y}));
    fire(pad,'pointerdown',31,'pen');
    fire(pad,'pointermove',31,'pen',.45,.45);
    fire(next,'pointerdown',32,'touch');
    fire(next,'pointerup',32,'touch');
    fire(next,'click',32,'touch');
    fire(pad,'pointercancel',32,'touch');
    fire(pad,'lostpointercapture',31,'pen');
    fire(pad,'pointerdown',33,'pen',.7,.7);
    fire(pad,'pointerup',33,'pen',.7,.7);
    fire(pad,'pointermove',31,'pen',.55,.55);
    fire(pad,'pointerup',31,'pen',.6,.6);
    return {path:pad.querySelector('.drawing-ink path')?.getAttribute('d'),count:pad.querySelectorAll('.drawing-ink path').length};
  });
  expect(result.count).toBe(1);
  expect(result.path.split(' L').length).toBeGreaterThanOrEqual(4);
  await expect(page.locator('.drawing-title')).toContainText('Paso 1 de 18');
  await expect(page.locator('#drawing-next')).toBeEnabled();
  await page.locator('#drawing-next').click();
  await expect(page.locator('.drawing-title')).toContainText('Paso 2 de 18');
  await expect(page.locator('#drawing-next')).toBeInViewport({ratio:1});
});

test('pinceles: un dispositivo sin WebGL2 conserva papel, pasos y dibujo',async({page})=>{
  await page.addInitScript(()=>{
    const native=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:native.call(this,type,...args);};
  });
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#aprendo-dibujar').click();
  await page.locator('#drawing-unicornio').click();
  await expect(page.locator('.drawing-paper')).toHaveAttribute('data-renderer','svg');
  const box=await page.locator('#drawing-pad').boundingBox();
  await page.mouse.move(box.x+box.width*.3,box.y+box.height*.3);
  await page.mouse.down();await page.mouse.move(box.x+box.width*.6,box.y+box.height*.6,{steps:10});await page.mouse.up();
  await expect(page.locator('.drawing-ink path')).toBeVisible();
  await expect(page.locator('#drawing-next')).toBeEnabled();
});

test.describe('p5 WebGL real',()=>{
  test.use({launchOptions:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}});
  test('lápiz natural dibuja píxeles transparentes y conserva presión al recargar',async({page})=>{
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
});
