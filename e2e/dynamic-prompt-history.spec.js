import {test,expect} from '@playwright/test';

test('historial dinámico: registra el enunciado al mostrarlo sin duplicar la pausa',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-dynamic').tap();
  await page.locator('#adaptive-start').tap();
  await page.locator('#adaptive-pause').tap();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3', data=JSON.parse(localStorage.getItem(key));
    const state=data.profiles[0].adaptiveReading;
    state.prompt={id:'dinamico-tema-pintor',order:[0,1,2,3]};
    state.recent=[state.prompt.id];
    state.recentKinds=['facts'];
    data.profiles[0].events=data.profiles[0].events.filter(event=>event.type!=='dynamic.prompt');
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#adaptive-resume').tap();
  const reading=await page.locator('#adaptive-title').textContent();
  expect(reading).toContain('El pintor usa una paleta.');
  const cards=page.locator('[data-adaptive-choice]');
  await expect(cards).toHaveCount(4);
  await expect(cards.first().locator('.speed-pictogram')).toHaveText(['🧑‍🎨','🎨']);
  for(const width of [320,360,412]){
    await page.setViewportSize({width,height:680});
    expect(await cards.evaluateAll(nodes=>nodes.every(card=>{
      const box=card.getBoundingClientRect();
      const [left,right]=[...card.querySelectorAll('.speed-pictogram')].map(icon=>icon.getBoundingClientRect());
      return card.querySelectorAll('.speed-art-row').length===1
        && Math.abs(box.width-box.height)<=1 && Math.abs(left.top-right.top)<=1
        && left.left>=box.left && right.right<=box.right && left.right<=right.left
        && Math.abs((left.left+right.right)-(box.left+box.right))<=2;
    }))).toBe(true);
  }
  await page.locator('#adaptive-pause').tap();
  await page.locator('#adaptive-resume').tap();
  await page.locator('#adaptive-finish').tap();
  await page.locator('#adaptive-history').tap();
  const list=page.locator('.reading-prompt-details');
  await expect(list.locator('summary')).toHaveText('Ver qué retos salieron (1)');
  await list.locator('summary').tap();
  await expect(list.locator('li')).toContainText(reading.trim());
  await expect(list.getByText('Frases temáticas: 1')).toBeVisible();
  await expect(list.getByText('Sin resolver',{exact:false})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('dinámico: empieza con palabras, pasa a expresiones y reinicia fácil',async({page})=>{
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-dynamic').tap();
  await page.clock.install();
  await page.locator('#adaptive-start').tap();
  const text=page.locator('#adaptive-title');
  const current=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].adaptiveReading);
  const seen=new Set();
  for(let turn=0;turn<3;turn++){
    await expect(text).toHaveText(/^\p{L}+$/u);
    const id=(await current()).prompt.id;
    expect(id).toMatch(/^palabra-/);
    seen.add(id);
    await page.clock.fastForward(2000);
    await page.locator('[data-adaptive-choice="0"]').tap();
  }
  expect(seen.size).toBe(3);
  await expect(text).toHaveText(/^\p{L}+( \p{L}+){1,2}$/u);
  const expression=(await current()).prompt;
  await page.locator('#adaptive-pause').tap();
  await page.reload();
  await page.locator('#adaptive-resume').tap();
  expect((await current()).prompt).toEqual(expression);
  await page.locator('#adaptive-finish').tap();
  await page.locator('#adaptive-again').tap();
  await expect(text).toHaveText(/^\p{L}+$/u);
  expect((await current()).prompt.id).toMatch(/^palabra-/);
});
