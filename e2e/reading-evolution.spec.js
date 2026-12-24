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

  await page.getByText('Referencias de lectura oral: 1.º a 6.º de Primaria',{exact:true}).tap();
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

test('Mi evolución: palabras y ritmo comparten fechas y los filtros no se solapan',async({page})=>{
  await page.setViewportSize({width:400,height:820});
  await page.clock.setFixedTime(new Date('2026-03-20T12:00:00Z'));
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    data.profiles[0].events=[
      {type:'reading.timed',at:Date.now()-3*86400000,mode:'practice',ms:4000,words:4,letters:18},
      {type:'reading.timed',at:Date.now()-86400000,mode:'dynamic',run:'demo',turn:1,ms:6000,words:6,letters:20},
      {type:'reading.volume',at:Date.now(),mode:'dictation',words:12,letters:36}
    ];
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#home-reading-stats').tap();
  const figure=page.locator('.global-reading-overview'),chart=figure.locator('svg');
  const bar=day=>chart.locator('[data-word-day="'+day+'"]');
  const point=day=>chart.locator('[data-pace-day="'+day+'"]');
  await expect(chart.locator('rect')).toHaveCount(3);
  await expect(chart.locator('circle')).toHaveCount(2);
  await expect(chart.locator('.reading-trendline--guide')).toHaveCount(1);
  await expect(bar('2026-03-20').locator('title')).toHaveText(/12 palabras · Sin ritmo medido/);
  await expect(point('2026-03-20')).toHaveCount(0);
  const x=Number(await bar('2026-03-19').getAttribute('x'));
  const width=Number(await bar('2026-03-19').getAttribute('width'));
  expect(x+width/2).toBeCloseTo(Number(await point('2026-03-19').getAttribute('cx')));
  const barsBefore=await chart.locator('rect').evaluateAll(all=>all.map(rect=>rect.outerHTML.split('<title>')[0]));
  await page.locator('#global-reading-only').check();
  await expect(chart.locator('circle')).toHaveCount(1);
  expect(await chart.locator('rect').evaluateAll(all=>all.map(rect=>rect.outerHTML.split('<title>')[0]))).toEqual(barsBefore);
  await page.locator('#global-reading-mode').selectOption('dictation');
  await expect(chart.locator('rect')).toHaveCount(1);
  await expect(chart.locator('circle')).toHaveCount(0);
  await expect(figure.getByText('Sin ritmo medido en este periodo.')).toBeVisible();
  for(const viewportWidth of [320,400,480,600]){
    await page.setViewportSize({width:viewportWidth,height:820});
    const layout=await page.locator('.global-reading-controls').evaluate(root=>{
      const all=[...root.querySelectorAll('select')];
      const rects=all.map(el=>el.getBoundingClientRect());
      const overlap=rects.some((a,i)=>rects.slice(i+1).some(b=>
        Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5));
      const fits=all.every((el,i)=>rects[i].right<=el.parentElement.getBoundingClientRect().right+.5);
      return {overlap,fits,compact:Math.abs(rects[0].top-rects[1].top)<.5,viewport:document.documentElement.scrollWidth<=innerWidth+1};
    });
    const {compact,...checks}=layout;
    expect(checks).toEqual({overlap:false,fits:true,viewport:true});
    if(viewportWidth===400)expect(compact).toBe(true);
  }
});

test('Registro diario explica lecturas excluidas y conserva los filtros tras recargar',async({page})=>{
  await page.setViewportSize({width:393,height:860});
  await page.clock.setFixedTime(new Date('2026-03-20T12:00:00Z'));
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key)),at=Date.now();
    data.profiles[0].events=[
      ...Array.from({length:5},(_,i)=>({type:'reading.timed',at:at-(25+i)*86400000,mode:'arcoiris',ms:36000,words:12,letters:50})),
      {type:'reading.timed',at,mode:'arcoiris',ms:200000,words:20,letters:90},
      {type:'reading.timed',at,mode:'arcoiris',ms:80000,words:20,letters:90,audioPlays:1,assisted:true},
      {type:'reading.timed',at,mode:'arcoiris',ms:8000,words:15,letters:70,audioPlays:2,assisted:true},
      {type:'reading.timed',at,mode:'arcoiris',ms:null,words:4,letters:16},
      {type:'reading.timed',at,mode:'practice',ms:4000,words:4,letters:20}
    ];
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#home-reading-stats').tap();
  await page.locator('#global-reading-days').selectOption('0');
  await page.locator('#global-reading-mode').selectOption('arcoiris');
  await page.locator('#global-reading-metric').selectOption('letters');
  await page.locator('#global-reading-only').check();
  await page.reload();
  await expect(page.locator('#global-reading-days')).toHaveValue('0');
  await expect(page.locator('#global-reading-mode')).toHaveValue('arcoiris');
  await expect(page.locator('#global-reading-metric')).toHaveValue('letters');
  await expect(page.locator('#global-reading-only')).toBeChecked();
  const day=page.locator('[data-reading-day="2026-03-20"]');
  await expect(day.locator('summary')).toContainText('59 palabras');
  await expect(day.locator('summary')).toContainText('3 fuera de la media');
  await day.locator('summary').tap();
  await day.locator('[data-reading-session] summary').tap();
  const slow=day.locator('[data-pace-status="excluded"]').filter({hasText:'20 palabras'});
  await expect(slow).toContainText('20 palabras · 200 s (6 pal/min)');
  await expect(slow.locator('.global-reading-sample-status')).toHaveCSS('color','rgb(99, 45, 9)');
  await expect(page.getByText(/15 palabras se usan 120,5 s/)).toBeVisible();
  await expect(day.locator('[data-pace-status="excluded"]').filter({hasText:'No se guardó un tiempo'}).locator('.global-reading-sample-pace')).toHaveCount(0);
  await expect(day.locator('[data-pace-status="excluded"]').filter({hasText:'Se usó el audio'})).toContainText('(112,5 pal/min)');
  await expect(day.getByText(/Supera el límite de 158 s/)).toBeVisible();
  await expect(day.getByText(/Se usó el audio 2 veces/)).toBeVisible();
  await expect(day.getByText(/No se guardó un tiempo/)).toBeVisible();
  await expect(day.getByText('Fuera de la media.')).toHaveCount(3);
  const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].events);
  await expect(day.locator('[data-pace-status="included"]').filter({hasText:'Audio: 1 reproducción'})).toContainText('20 palabras · 80 s (15 pal/min)');
  await expect(slow).toContainText('Límite ajustado a tu ritmo anterior (20 pal/min)');
  expect(restored).toHaveLength(10);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});


test('General allows reviewing slow readings and deleting only the selected entry',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('./');await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key)),at=Date.now();
    data.profiles[0].events=[
      {type:'reading.timed',at,mode:'arcoiris',session:'book',page:1,ms:200000,words:20,letters:90},
      {type:'reading.timed',at:at+10,mode:'arcoiris',session:'book',page:2,ms:2000,words:4,letters:16}
    ];localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();await page.locator('#home-reading-stats').tap();
  const day=page.locator('[data-reading-day]').first();await day.locator('summary').first().tap();
  const group=day.locator('[data-reading-session]');await expect(group).toHaveCount(1);
  await expect(group.locator('summary')).toContainText('2 páginas · 24 palabras');
  await group.locator('summary').tap();
  const slow=group.locator('[data-reading-sample]').filter({hasText:'Página 1'});
  await slow.getByRole('button',{name:'Incluir en ritmo'}).tap();
  await expect(page.locator('[data-reading-today]')).toHaveText('24');
  await expect(group.locator('summary')).toContainText('7,13 pal/min');
  await expect(slow).toContainText('Incluida manualmente');
  await group.locator('[data-reading-sample]').filter({hasText:'Página 2'}).getByRole('button',{name:'Borrar',exact:true}).tap();
  await page.getByRole('button',{name:'Cancelar',exact:true}).tap();
  await expect(page.locator('[data-reading-today]')).toHaveText('24');
  await group.locator('[data-reading-sample]').filter({hasText:'Página 2'}).getByRole('button',{name:'Borrar',exact:true}).tap();
  await page.getByRole('button',{name:'Borrar lectura',exact:true}).tap();
  await expect(page.locator('[data-reading-today]')).toHaveText('20');
  await expect(page.locator('[data-reading-today-pace]')).toHaveText('6 pal/min');
  await page.reload();await expect(page.locator('[data-reading-today]')).toHaveText('20');
  await expect(page.locator('[data-reading-today-pace]')).toHaveText('6 pal/min');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('referencia oral por curso: tabla completa y franja opcional sin alterar las estadísticas',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.clock.setFixedTime(new Date('2026-03-20T12:00:00Z'));
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    data.profiles[0].events=[{type:'reading.timed',at:Date.now(),mode:'practice',words:10,letters:40,ms:30000}];
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#home-reading-stats').tap();
  const reference=page.locator('.evolution-reference');
  await reference.locator('summary').first().tap();
  const table=reference.getByRole('table',{name:'Guía orientativa: lectura en voz alta (ppm)'});
  await expect(table.locator('tbody tr')).toHaveCount(6);
  await expect(table.locator('tr[data-reference-course="1"]')).toContainText('35–65');
  await expect(table.locator('tr[data-reference-course="6"]')).toContainText('145–155');
  await expect(table.locator('tr[data-reference-course="6"]')).toContainText('130–175');
  await expect(reference.getByText('Estas franjas no son percentiles validados.',{exact:false})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await reference.getByText('Datos de investigación y fuentes',{exact:true}).tap();
  await expect(reference.getByRole('table',{name:'Metaanálisis: lectura en voz alta (ppm)'}).locator('tbody tr')).toHaveCount(6);
  const grade=page.locator('#global-reading-reference');
  await expect(grade).toHaveValue('0');
  await grade.selectOption('1');
  const band=page.locator('[data-reference-grade="1"]');
  await expect(band).toHaveCount(1);
  await expect(band.locator('title')).toHaveText(/35–65 pal\/min/);
  await expect(page.locator('[data-reading-today]')).toHaveText('10');
  await expect(page.locator('[data-reading-today-pace]')).toHaveText('20 pal/min');
  const volume=await page.locator('[data-word-day]').first().getAttribute('height');
  await grade.selectOption('6');
  await expect(page.locator('[data-reference-grade="6"]')).toHaveCount(1);
  await expect(page.locator('[data-word-day]').first()).toHaveAttribute('height',volume);
  await page.reload();
  await expect(grade).toHaveValue('6');
  await expect(page.locator('[data-reference-grade="6"]')).toHaveCount(1);
  await page.locator('#global-reading-metric').selectOption('letters');
  await expect(grade).toHaveCount(0);
  await expect(page.locator('[data-reference-grade]')).toHaveCount(0);
  await page.locator('#global-reading-metric').selectOption('wpm');
  await expect(grade).toHaveValue('6');
  await grade.selectOption('0');
  await expect(page.locator('[data-reference-grade]')).toHaveCount(0);
});
