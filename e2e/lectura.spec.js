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
  await expect(page.getByRole('heading',{name:'La lluvia',exact:true})).toBeVisible();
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
  await expect(page.getByRole('heading',{name:'El charco',exact:true})).toBeVisible({timeout:10_000});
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
    await page.locator('#game-restart').tap();
    await dialog(page).getByRole('button',{name:'Empezar de nuevo',exact:true}).tap();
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
    await expect(page.getByText('Escena '+(index+1)+' de 10',{exact:true})).toBeVisible();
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
