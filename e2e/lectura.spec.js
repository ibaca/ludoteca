import {expect,test} from '@playwright/test';

const reveal=page=>page.getByRole('button',{name:'Ver pregunta',exact:true});
const question=page=>page.locator('#question-panel');
const dialog=page=>page.getByRole('dialog');
async function home(page){
  await page.getByRole('button',{name:'Inicio',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Elige un juego'})).toBeVisible();
}

test.beforeEach(async({page})=>{
  await page.goto('./');
  await page.getByRole('button',{name:'Crear perfil'}).click();
  await page.getByLabel('Apodo').fill('Nube');
  await page.getByRole('button',{name:'Guardar perfil'}).click();
  await expect(page.getByRole('heading',{name:'Elige un juego'})).toBeVisible();
});

test('cuento ilustrado: pregunta centrada, reintento y avance automático al recargar',async({page})=>{
  await page.locator('#arcoiris').tap();
  await expect(page.getByRole('heading',{name:'Alba y el arcoíris perdido'})).toBeVisible();
  const illustration=page.getByRole('img',{name:'Alba y su unicornio miran el arcoíris bajo la lluvia.'});
  await expect(illustration).toBeVisible();
  await expect.poll(()=>illustration.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await expect(question(page)).toBeHidden();
  await reveal(page).tap();

  const panel=question(page);
  await expect(panel.getByRole('heading')).toBeFocused();
  await expect.poll(()=>panel.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const toolbar=document.querySelector('.game-toolbar').getBoundingClientRect();
    return rect.top>=Math.max(0,toolbar.bottom)&&rect.bottom<=innerHeight+1&&
      Math.abs((rect.top+rect.bottom)/2-innerHeight/2)<25&&
      document.documentElement.scrollWidth<=innerWidth+1;
  })).toBe(true);
  await expect(panel.getByRole('button')).toHaveCount(3);
  await panel.getByRole('button',{name:'El sol',exact:true}).tap();
  await expect(panel.getByRole('status')).toContainText('Vuelve a mirar');
  await expect(dialog(page)).toBeHidden();
  await page.reload();
  await expect(panel.getByRole('heading')).toBeFocused();

  await panel.getByRole('button',{name:'El arcoíris',exact:true}).tap();
  await expect(dialog(page).getByRole('heading',{name:'¡Bien hecho!'})).toBeVisible();
  await expect(dialog(page).getByRole('button')).toHaveCount(1);
  await expect(dialog(page).getByRole('button',{name:'Siguiente escena'})).toBeFocused();
  await page.reload();
  await expect(dialog(page).getByRole('heading',{name:'¡Bien hecho!'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Página 2 de 8. Elegir página'})).toBeVisible({timeout:10_000});
  await expect(dialog(page)).toBeHidden();
  await expect(reveal(page)).toBeVisible();
});

test('pizza: una respuesta incorrecta se puede retomar y devolver el foco',async({page})=>{
  await page.locator('#pizza').tap();
  await reveal(page).tap();
  const wrong=question(page).getByRole('button',{name:'Para su gato',exact:true});
  await wrong.tap();
  await expect(dialog(page).getByRole('button',{name:'Reintentar'})).toBeVisible();
  await page.reload();
  await dialog(page).getByRole('button',{name:'Reintentar'}).tap();
  await expect(wrong).toBeFocused();
  await question(page).getByRole('button',{name:'Para sus amigos',exact:true}).tap();
  await dialog(page).getByRole('button',{name:'Siguiente capítulo'}).tap();
  await expect(page.getByRole('button',{name:'Redonda',exact:true})).toBeVisible();
});

for(const [id,fresh,action] of [
  ['arcoiris','Leer el cuento',reveal],['tambor-perdido','Leer el cuento',reveal],
  ['lantern','Jugar al cuento',reveal],['pizza','Jugar a la pizza',reveal],
  ['elves','Buscar a los elfos',reveal],['bosque-cancion','Leer a turnos',page=>page.locator('#read-along-next')],
  ['start','Jugar a las historias',reveal]
]){
  test(id+': empezar, continuar tras interactuar y volver a empezar',async({page})=>{
    const card=page.locator('#'+id);
    await expect(card).toHaveText(fresh);
    await card.tap();
    await expect(action(page)).toBeVisible();
    await home(page);
    await expect(card).toHaveText(fresh);

    await card.tap();
    await action(page).tap();
    await home(page);
    await expect(card).toHaveText('Continuar');

    await card.tap();
    if(['arcoiris','tambor-perdido'].includes(id)){
      await page.locator('#illustrated-pages').tap();
      await dialog(page).getByRole('button',{name:'Página 1',exact:true}).tap();
    }else{
      await page.locator('#game-restart').tap();
      await dialog(page).getByRole('button',{name:'Empezar de nuevo',exact:true}).tap();
    }
    await expect(action(page)).toBeVisible();
    await home(page);
    await expect(card).toHaveText(fresh);
  });
}

test('mapa: abre y conserva la ruta de la variante breve de los elfos',async({page})=>{
  await page.locator('#home-map').tap();
  const elf=page.locator('#map-elves-short');
  await elf.locator(':scope > summary').tap();
  const route=elf.getByRole('button',{name:'Probar Mirar en la cocina'});
  await route.tap();
  await expect(page).toHaveURL(/#elfos-breve$/);
  async function answer(text,next){
    await reveal(page).tap();
    await question(page).getByRole('button',{name:text,exact:true}).tap();
    await dialog(page).getByRole('button',{name:next,exact:true}).tap();
  }
  await answer('A los elfos','Elegir un camino');
  await expect(page.locator('[data-branch-choice]')).toHaveCount(1);
  await page.getByRole('button',{name:'Mirar en la cocina'}).tap();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Una fila rara'})).toBeVisible();
  await answer('Azul','Siguiente capítulo');
  await answer('Un árbol','Siguiente capítulo');
  await answer('A una cesta','Siguiente capítulo');
  await answer('La cesta','Ver el final');
  await page.getByRole('button',{name:'Ver mapa de historias'}).tap();
  await expect(elf.locator(':scope > summary')).toBeFocused();
  await expect(elf.getByRole('button',{name:'Repetir Mirar en la cocina'})).toBeVisible();
  await expect(page.locator('#map-elves')).not.toHaveAttribute('open','');
});

test('mapa: una lectura corta vuelve a su nivel y le devuelve el foco',async({page})=>{
  await page.locator('#home-map').tap();
  await page.locator('#map-readings > summary').tap();
  const level=page.locator('#map-level-2 > summary');
  await level.tap();
  await page.locator('#map-level-2 [data-reading]').first().tap();
  await expect(page).toHaveURL(/#lectura$/);
  await page.getByRole('button',{name:'Volver al mapa',exact:true}).tap();
  await expect(level).toBeFocused();
  await expect(page.locator('#map-level-2 [data-reading]').first()).toBeVisible();
});

test('mapa: leer a turnos respeta el filtro de Familia',async({page})=>{
  await page.locator('#home-map').tap();
  await page.locator('#map-bosque-cancion > summary').tap();
  await expect(page.locator('[data-free="bosque-cancion"]')).toBeEnabled();
  await page.locator('#catalog-family').tap();
  await page.locator('#avoid').fill('Púa');
  await page.locator('#settings').tap();
  await page.locator('#family-map').tap();
  await page.locator('#map-bosque-cancion > summary').tap();
  await expect(page.locator('[data-free="bosque-cancion"]')).toBeDisabled();
});

test('Mara: los diez capítulos tienen arte, guardan progreso y vuelven al mapa',async({page})=>{
  await page.locator('#bruja-arcoiris').tap();
  const correct=['Mara','Mara','En la capa','A Ñico','Rojo','Un chillido','Por el baile de Ñico','Volar','Para ver el camino','Hasta los charcos'];
  for(const [index,answer] of correct.entries()){
    await expect(page.getByRole('button',{name:'Página '+(index+1)+' de 10. Elegir página'})).toBeVisible();
    await expect.poll(()=>page.locator('.illustrated-art').evaluate(img=>img.complete&&img.naturalWidth>0&&img.naturalWidth===Number(img.getAttribute("width"))&&img.naturalHeight===Number(img.getAttribute("height")))).toBe(true);
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await reveal(page).tap();
    if(index===4) {
      await page.reload();
      await expect(question(page).getByRole('heading')).toBeFocused();
    }
    await question(page).getByRole('button',{name:answer,exact:true}).tap();
    await dialog(page).getByRole('button',{name:index===9?'Terminar el cuento':'Siguiente escena',exact:true}).tap();
  }
  await expect(page.getByRole('heading',{name:'¡Arcoíris para todos!'})).toBeVisible();
  await page.getByRole('button',{name:'Ver el mapa de historias'}).tap();
  const book=page.locator('#map-bruja-arcoiris');
  await expect(book.locator(':scope > summary')).toBeFocused();
  await expect(book.getByText('Con finales alcanzados')).toBeVisible();
});

test('Mara: cabecera compacta, selector accesible y lectura familiar sin perder la página',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#bruja-arcoiris').tap();
  const heading=page.getByRole('heading',{name:'Mara y los arcoíris escondidos'});
  const progress=page.locator('#illustrated-pages');
  const current=page.locator('#illustrated-text');
  await expect(heading).toBeVisible();
  expect(await heading.evaluate(h=>h.scrollWidth<=h.clientWidth+1&&h.getBoundingClientRect().height<30)).toBe(true);
  await expect(page.getByText('L2',{exact:true})).toBeVisible();
  await expect(page.locator('#game-restart')).toHaveCount(0);
  await expect(page.getByText('Toca una palabra para oírla.',{exact:false})).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Ya no llueve'})).toHaveCount(0);
  await expect(current.getByRole('button',{name:'Escuchar Mara'})).toBeVisible();
  await progress.tap();
  await expect(dialog(page).getByRole('button',{name:'Página 1',exact:true})).toBeFocused();
  await dialog(page).getByRole('button',{name:'Página 6',exact:true}).tap();
  await expect(current).toContainText('Mara oye un chillido');
  await expect(current).toBeFocused();
  await reveal(page).tap();
  const savedProgress=()=>page.evaluate(()=>{
    const {witchRainbowStory,events}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {witchRainbowStory,events};
  });
  const beforeReview=await savedProgress();
  await progress.tap();
  await dialog(page).getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
  await expect(dialog(page).getByRole('heading',{name:'Mara y los arcoíris escondidos'})).toBeFocused();
  await expect(dialog(page).locator('img')).toHaveCount(10);
  await expect(dialog(page).getByText('Respuesta: Hasta los charcos',{exact:false})).toBeAttached();
  await dialog(page).getByRole('button',{name:'Volver a las páginas'}).tap();
  await expect(dialog(page).getByRole('button',{name:'Página 6',exact:true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(progress).toBeFocused();
  await expect(question(page)).toBeVisible();
  expect(await savedProgress()).toEqual(beforeReview);
  await page.reload();
  await expect(current).toContainText('Mara oye un chillido');
  await expect(question(page)).toBeVisible();
  await progress.tap();
  await dialog(page).getByRole('button',{name:'Página 1',exact:true}).tap();
  await expect(reveal(page)).toBeVisible();
  await expect(current).toContainText('Ya no llueve.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('Mara: ir a la última página no termina el cuento completo',async({page})=>{
  await page.locator('#bruja-arcoiris').tap();
  await page.locator('#illustrated-pages').tap();
  await dialog(page).getByRole('button',{name:'Página 10',exact:true}).tap();
  await reveal(page).tap();
  await question(page).getByRole('button',{name:'Hasta los charcos',exact:true}).tap();
  await dialog(page).getByRole('button',{name:'Terminar el cuento'}).tap();
  await expect(page.getByRole('heading',{name:'Has llegado a la última página'})).toBeVisible();
  await page.getByRole('button',{name:'Ver el mapa de historias'}).tap();
  await expect(page.locator('#map-bruja-arcoiris')).not.toContainText('Con finales alcanzados');
});

test('Rulo comparte el índice y la vista familiar; Pizza conserva su lector',async({page})=>{
  await page.locator('#tambor-perdido').tap();
  await expect(page.getByRole('heading',{name:'Rulo y el tambor perdido'})).toBeVisible();
  await expect(page.locator('#game-restart')).toHaveCount(0);
  await page.locator('#illustrated-pages').tap();
  await dialog(page).getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
  await expect(dialog(page).locator('img')).toHaveCount(6);
  await dialog(page).getByRole('button',{name:'Cerrar'}).tap();
  await home(page);
  await page.locator('#pizza').tap();
  await expect(page.locator('#game-restart')).toBeVisible();
  await expect(page.getByText('Toca una palabra para oírla.',{exact:false})).toBeVisible();
});
