import {expect,test} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

function publishedImage(path) {
  const digest=createHash('sha256').update(readFileSync(new URL('../'+path.slice(2),import.meta.url))).digest('hex');
  return path.replace(/\.webp$/,'.'+digest.slice(0,20)+'.webp');
}

const reveal=page=>page.getByRole('button',{name:'Ver pregunta',exact:true});
const question=page=>page.locator('#question-panel');
const dialog=page=>page.getByRole('dialog');
async function shelf(page){
  await page.locator('#home-stories').tap();
  await expect(page.getByRole('heading',{name:'Cuentos',exact:true})).toBeVisible();
}
async function openStory(page,id){
  await shelf(page);
  await page.locator('#'+id).tap();
}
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
  await openStory(page,'arcoiris');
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
  await openStory(page,'pizza');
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
    const story=id!=='start';
    const label=story?card.locator('.story-cover-action'):card;
    const findCard=async()=>{if(story)await shelf(page);};
    await findCard();
    await expect(label).toHaveText(fresh);
    await card.tap();
    await expect(action(page)).toBeVisible();
    await home(page);
    await findCard();
    await expect(label).toHaveText(fresh);

    await card.tap();
    await action(page).tap();
    await home(page);
    if(story)await expect(page.locator('#home-story-resume')).toBeVisible();
    await findCard();
    await expect(label).toHaveText('Continuar');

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
    await findCard();
    await expect(label).toHaveText(fresh);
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
  await expect(page.locator('#branch-story')).toContainText('Las mandarinas llevan ojos de papel.');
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
  await openStory(page,'bruja-arcoiris');
  const correct=['Mara','Mara','En la capa','A Ñico','De las rocas','El trueno','Volar','Para ver el camino','La cara de Ñico','Hasta los charcos'];
  for(const [index,answer] of correct.entries()){
    await expect(page.getByRole('button',{name:'Página '+(index+1)+' de 10. Elegir página'})).toBeVisible();
    await expect.poll(()=>page.locator('.illustrated-art').evaluate(img=>img.complete&&img.naturalWidth>0&&img.naturalWidth===Number(img.getAttribute("width"))&&img.naturalHeight===Number(img.getAttribute("height")))).toBe(true);
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const text=page.locator('#illustrated-text');
    if(index===0) await expect(text).toContainText('Ñico, su murciélago, vuela con ellas');
    if(index===6) await expect(text).toContainText(/No quería dejarte a oscuras, Ñico\.\s*Voy a darte luz/);
    if(index===7) await expect(text).toContainText('cruza el río');
    if(index===8) {
      await expect(page.locator('.illustrated-art')).toHaveAttribute('src',/carboncillo\/07\.[a-f0-9]{20}\.webp$/);
      await expect(text).toContainText('Por eso me reí');
    }
    if(index===9) await expect(text).not.toContainText('nariz');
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
  await openStory(page,'bruja-arcoiris');
  const heading=page.getByRole('heading',{name:'Mara y los arcoíris escondidos'});
  const progress=page.locator('#illustrated-pages');
  const current=page.locator('#illustrated-text');
  await expect(heading).toBeVisible();
  expect(await heading.evaluate(h=>h.scrollWidth<=h.clientWidth+1&&h.getBoundingClientRect().height<30)).toBe(true);
  const level=page.getByText('Nivel 2',{exact:true});
  await expect(level).toBeVisible();
  expect(await level.evaluate(pill=>Math.abs(pill.getBoundingClientRect().y-document.querySelector('#illustrated-book').getBoundingClientRect().y)<8)).toBe(true);
  await expect(progress).not.toContainText('⌄');
  await expect(page.locator('#game-restart')).toHaveCount(0);
  await expect(page.getByText('Toca una palabra para oírla.',{exact:false})).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Ya no llueve'})).toHaveCount(0);
  await expect(current.getByRole('button',{name:'Escuchar Mara'})).toBeVisible();
  await progress.tap();
  await expect(dialog(page).getByRole('button',{name:'Página 1',exact:true})).toBeFocused();
  await dialog(page).getByRole('button',{name:'Página 6',exact:true}).tap();
  await expect(current).toContainText('El trueno le dio miedo');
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
  await expect(current).toContainText('El trueno le dio miedo');
  await expect(question(page)).toBeVisible();
  await progress.tap();
  await dialog(page).getByRole('button',{name:'Página 1',exact:true}).tap();
  await expect(reveal(page)).toBeVisible();
  await expect(current).toContainText('Mara es una bruja.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('Mara: ir a la última página no termina el cuento completo',async({page})=>{
  await openStory(page,'bruja-arcoiris');
  await page.locator('#illustrated-pages').tap();
  await dialog(page).getByRole('button',{name:'Página 10',exact:true}).tap();
  await reveal(page).tap();
  await question(page).getByRole('button',{name:'Hasta los charcos',exact:true}).tap();
  await dialog(page).getByRole('button',{name:'Terminar el cuento'}).tap();
  await expect(page.getByRole('heading',{name:'Has llegado a la última página'})).toBeVisible();
  await page.getByRole('button',{name:'Ver el mapa de historias'}).tap();
  await expect(page.locator('#map-bruja-arcoiris')).not.toContainText('Con finales alcanzados');
});

test('Rulo comparte el índice y Pizza mantiene su progreso por capítulos',async({page})=>{
  await openStory(page,'tambor-perdido');
  await expect(page.getByRole('heading',{name:'Rulo y el tambor perdido'})).toBeVisible();
  await expect(page.locator('#game-restart')).toHaveCount(0);
  await page.locator('#illustrated-pages').tap();
  await expect(page.getByLabel('Estilo de dibujo')).toHaveCount(0);
  await dialog(page).getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
  await expect(dialog(page).locator('img')).toHaveCount(6);
  await dialog(page).getByRole('button',{name:'Cerrar'}).tap();
  await home(page);
  await openStory(page,'pizza');
  await expect(page.locator('#game-restart')).toBeVisible();
  await expect(page.getByRole('heading',{name:'La pizza de la fiesta'})).toBeVisible();
  await expect(page.locator('#pizza-story')).toBeFocused();
  await expect(page.locator('.word-note')).toHaveCount(0);
  await expect(page.locator('#pizza-steps')).toBeVisible();
});

test('lecturas cortas: cabecera simple, pregunta, pista y audio de palabras',async({page})=>{
  await page.locator('#start').tap();
  await expect(page.getByRole('heading',{name:'Historias de mi mundo'})).toBeVisible();
  await expect(page.locator('.ui-reading-heading .reading-level-badge')).toBeVisible();
  await expect(page.locator('.world-trail,.word-note')).toHaveCount(0);
  await expect(page.locator('#reading-story .word-button').first()).toBeVisible();
  await reveal(page).tap();
  await expect(question(page).getByRole('heading')).toBeFocused();
  await question(page).getByRole('button',{name:'Pista'}).tap();
  await expect(page.locator('#message')).toBeVisible();
  await home(page);
  await expect(page.locator('#start')).toHaveText('Continuar');
});

test('dictado: una consigna escrita y acceso a la comparación en papel',async({page})=>{
  await page.locator('#dictado').tap();
  await expect(page.locator('.dictation-panel')).toHaveClass(/selection-page/);
  await expect(page.locator('.dictation-panel')).not.toHaveClass(/(?:^| )panel(?: |$)/);
  const firstPack=page.locator('#dictation-level-1 button[id^="dictation-pack-"]').first();
  await firstPack.tap();
  await expect(page.getByRole('heading',{name:'Escucha y escribe',exact:true})).toBeVisible();
  await expect(page.getByText('Escucha y escribe',{exact:true})).toHaveCount(1);
  await expect(page.getByText('Usa papel y lápiz. Puedes repetir el audio.')).toBeVisible();
  await page.getByRole('button',{name:'Ya lo he escrito'}).tap();
  await expect(page.getByRole('heading',{name:'Compara con tu papel'})).toBeVisible();
  await expect(page.locator('#dictation-model')).not.toBeEmpty();
});

test('trazos: el paso lo indica una barra; guía y comparación siguen disponibles',async({page})=>{
  await page.locator('#trace-launch').tap();
  await page.locator('[data-trace-pick="S"]').tap();
  await expect(page.locator('.trace-game .world-trail')).not.toContainText('Paso');
  await expect(page.getByRole('button',{name:'Ver el trazo'})).toBeVisible();
  await page.getByRole('button',{name:'Probar de memoria'}).tap();
  await expect(page.getByRole('heading',{name:'Prueba de memoria'})).toBeVisible();
  await page.getByRole('button',{name:'Ver guía'}).tap();
  await expect(page.getByRole('button',{name:'Ocultar guía'})).toBeVisible();
  await page.getByRole('button',{name:'Comparar',exact:true}).tap();
  await expect(page.getByRole('heading',{name:'¡Ronda terminada!'})).toBeVisible();
});

test('Construye y lee: la frase tiene una sola consigna y la palabra sigue activa',async({page})=>{
  await page.locator('#word-build').tap();
  const {composeWordSet,wordBuildingSets}=await import('../src/word-building-content.js');
  const [word]=composeWordSet(wordBuildingSets[0]);
  const tiles=page.locator('[data-word-build-tile]');
  for(const syllable of word.chunks)
    await tiles.and(page.getByRole('button',{name:syllable,exact:true})).and(page.locator('[aria-disabled="false"]')).first().tap();
  await expect(page.getByRole('heading',{name:/Toca esa palabra en la frase/})).toBeVisible();
  await expect(page.getByText(/Toca esa palabra en la frase/)).toHaveCount(1);
  await page.locator('#word-build-phrase').getByRole('button',{name:word.target,exact:true}).tap();
  await expect(page.getByRole('heading',{name:'¡Palabra encontrada!'})).toBeVisible();
});

test('reto fijo: contador, nivel y pausa juntos; reanudar mantiene el reto',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-level-1').tap();
  await page.locator('#speed-continue').tap();
  const bar=page.locator('.speed-top');
  await expect(bar.getByText('Reto 1 de 10')).toBeVisible();
  await expect(bar.getByText('Nivel 1',{exact:true})).toBeVisible();
  const prompt=page.locator('#speed-title');
  const text=await prompt.textContent();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await bar.getByRole('button',{name:'Pausa'}).tap();
  await expect(page.getByRole('heading',{name:'Reto en pausa'})).toBeVisible();
  await expect(page.getByText('El reloj está parado.')).toBeVisible();
  await page.locator('#speed-continue').tap();
  await expect(prompt).toHaveText(text);
});

test('reto dinámico: conserva barra, premios, pausa y resumen',async({page})=>{
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-dynamic').tap();
  await expect(page.locator('.adaptive-panel')).toHaveClass(/selection-page/);
  await page.getByText('Meta y premios',{exact:true}).tap();
  await expect(page.getByText(/Ganas un emoji cada tres aciertos/)).toBeVisible();
  await page.locator('#adaptive-start').tap();
  await expect(page.getByRole('progressbar',{name:'Meta de práctica, 5 minutos'})).toBeVisible();
  const prompt=page.locator('#adaptive-title');
  const text=await prompt.textContent();
  await page.locator('#adaptive-pause').tap();
  await page.getByRole('button',{name:'Seguir leyendo'}).tap();
  await expect(prompt).toHaveText(text);
  await page.locator('#adaptive-finish').tap();
  await expect(page.getByRole('button',{name:'Ver mi evolución'})).toBeVisible();
});

test('leer a turnos: conserva de quién es el turno y retoma la narración',async({page})=>{
  await openStory(page,'bosque-cancion');
  await expect(page.getByRole('heading',{name:'El bosque que perdió su canción'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Ahora lees tú'})).toBeFocused();
  await expect(page.getByText('Turno 1 de 4')).toBeVisible();
  await expect(page.locator('.word-note')).toHaveCount(0);
  await page.locator('#read-along-next').tap();
  await expect(page.getByRole('heading',{name:'Ahora cuenta el móvil'})).toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Ahora cuenta el móvil'})).toBeVisible();
  await page.locator('#read-along-next').tap();
  await expect(page.getByText('Turno 2 de 4')).toBeVisible();
});

test('Mara: una preferencia antigua de acuarela abre el carboncillo sin perder la partida',async({page,context})=>{
  await page.setViewportSize({width:320,height:680});
  await openStory(page,'bruja-arcoiris');
  const picture=page.locator('.illustrated-story .illustrated-art');
  const picker=page.locator('#illustrated-pages');
  await expect(picture).toHaveAttribute('src',/carboncillo\/01\.[a-f0-9]{20}\.webp$/);
  await picker.tap();
  await expect(page.getByLabel('Estilo de dibujo')).toHaveCount(0);
  await dialog(page).getByRole('button',{name:'Página 6',exact:true}).tap();
  await reveal(page).tap();
  const savedProgress=()=>page.evaluate(()=>{
    const {witchRainbowStory,events}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {witchRainbowStory,events};
  });
  const before=await savedProgress();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    data.profiles[0].storyArtStyles={'bruja-arcoiris':'acuarela'};
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await expect(picture).toHaveAttribute('src',/carboncillo\/06\.[a-f0-9]{20}\.webp$/);
  expect(await savedProgress()).toEqual(before);
  await expect(question(page)).toBeVisible();
  await page.evaluate(()=>navigator.serviceWorker.ready);
  const maraPages=Array.from({length:10},(_,i)=>
    publishedImage('./art/bruja-arcoiris/carboncillo/'+String(i+1).padStart(2,'0')+'.webp'));
  const cached=await page.evaluate(paths=>Promise.all(paths.map(path=>caches.match(path).then(Boolean))),maraPages);
  expect(cached.every(Boolean)).toBe(true);
  await context.setOffline(true);
  await expect.poll(()=>picture.evaluate(img=>img.complete&&img.naturalWidth===Number(img.getAttribute('width')))).toBe(true);
});

test('dos frases: volver a jugar abre diez escenas distintas sin borrar el resultado',async({page})=>{
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-level-4').tap();
  const playRound=async()=>{
    await page.locator('#speed-continue').tap();
    const seen=new Set();
    for(let i=1;i<=10;i++){
      await expect(page.getByText('Reto '+i+' de 10',{exact:true})).toBeVisible();
      const text=(await page.locator('#speed-title').innerText()).trim();
      expect(text.match(/\./g)).toHaveLength(2);
      seen.add(text);
      const choices=page.locator('[data-speed-choice]');
      await expect(choices).toHaveCount(4);
      expect(new Set(await choices.evaluateAll(buttons=>buttons.map(btn=>btn.getAttribute('aria-label')))).size).toBe(4);
      await expect(async()=>{
        const step=page.getByText('Reto '+i+' de 10',{exact:true});
        if(await step.isVisible())await choices.and(page.locator('[data-speed-choice="0"]')).tap();
        await expect(step).toBeHidden({timeout:300});
      }).toPass({timeout:4000});
    }
    await expect(page.getByRole('heading',{name:'¡Ronda completa!'})).toBeVisible();
    expect(seen.size).toBe(10);
    return seen;
  };
  const first=await playRound();
  await page.getByRole('button',{name:'Volver a jugar'}).tap();
  const second=await playRound();
  expect([...second].filter(text=>first.has(text))).toEqual([]);
  await page.locator('#speed-history').tap();
  await expect(page.locator('[data-reading-level="4"] [data-delete-reading]')).toHaveCount(2);
});

test('Mara: el lector familiar aparte conserva el arte y la pregunta infantil',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await openStory(page,'bruja-arcoiris');
  const bar=page.locator('#illustrated-pages');
  await bar.tap();
  await expect(page.getByLabel('Estilo de dibujo')).toHaveCount(0);
  await dialog(page).getByRole('button',{name:'Página 5',exact:true}).tap();
  await reveal(page).tap();
  const prompt=page.getByRole('heading',{name:'¿De dónde viene el llanto?'});
  await expect(prompt).toBeVisible();
  const readingState=()=>page.evaluate(()=>{
    const {witchRainbowStory,events,lastGame}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {witchRainbowStory,events,lastGame};
  });
  const initial=await readingState();
  await bar.tap();
  await dialog(page).getByRole('button',{name:'Para leer en voz alta'}).tap();
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  await expect(page).toHaveURL(/#leer-en-familia\/bruja-arcoiris$/);
  await expect(dialog(page)).toHaveCount(0);
  await expect(reader.getByText('Página 1 de 10')).toBeVisible();
  await expect(reader).toContainText('Ñico, su murciélago, volaba con ellas');
  const cdp=await page.context().newCDPSession(page);
  for(const [type,touchPoints] of [['touchStart',[{x:260,y:225}]],['touchMove',[{x:165,y:226}]],['touchEnd',[]]])
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await expect(reader.getByText('Página 2 de 10')).toBeVisible();
  for(let i=3;i<=5;i++){
    await page.keyboard.press('ArrowRight');
    await expect(reader.getByText('Página '+i+' de 10')).toBeVisible();
  }
  await expect(reader).toContainText('Alguien está llorando');
  await expect(reader.locator('img')).toHaveAttribute('src',/carboncillo\/05\.[a-f0-9]{20}\.webp$/);
  for(let i=6;i<=7;i++) await page.keyboard.press('ArrowRight');
  await expect(reader.getByText('Página 7 de 10')).toBeVisible();
  await expect(reader.locator('img')).toHaveAttribute('src',/carboncillo\/08\.[a-f0-9]{20}\.webp$/);
  await expect(reader).toContainText('No quería dejarte a oscuras, Ñico. Voy a darte luz');
  await page.keyboard.press('ArrowRight');
  await expect(reader).toContainText('y cruzó');
  await page.keyboard.press('ArrowRight');
  await expect(reader.getByText('Página 9 de 10')).toBeVisible();
  await expect(reader.locator('img')).toHaveAttribute('src',/carboncillo\/07\.[a-f0-9]{20}\.webp$/);
  await expect(reader).toContainText('Ñico aterrizó junto a Lía');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await reader.getByRole('button',{name:'Volver',exact:true}).tap();
  await expect(bar).toHaveAttribute('aria-label',/Página 5 de 10/);
  await expect(prompt).toBeVisible();
  expect(await readingState()).toEqual(initial);
});

test('trasfondo ilustrado: sigue en el menú, sin convertirlo en lector',async({page})=>{
  await openStory(page,'bruja-arcoiris');
  const bar=page.locator('#illustrated-pages');
  await bar.tap();
  const book=dialog(page);
  await book.getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
  const background=book.getByRole('button',{name:'Trasfondo del cuento'});
  await background.tap();
  await expect(book.getByRole('heading',{name:'Trasfondo del cuento'})).toBeFocused();
  await expect(book.getByRole('heading',{name:'Lo que no se cuenta en la versión corta'})).toBeVisible();
  await expect(book.getByText(/oye un llanto que las guía/)).toBeVisible();
  await book.getByRole('button',{name:'Volver al cuento'}).tap();
  await expect(background).toBeFocused();
  await book.getByRole('button',{name:'Cerrar'}).tap();
  await expect(bar).toHaveAttribute('aria-label',/Página 1 de 10/);
});

test('Mara: los tres cuentos muestran el collage en el trasfondo y permiten ampliarlo',async({page,context})=>{
  const imgName=/Collage de las páginas 1, 2, 3, 4, 8 y 10/;
  for(const id of ['bruja-arcoiris','mara-eco','mara-capa']){
    await page.goto('./#'+id);
    await page.locator('#illustrated-pages').tap();
    const book=dialog(page);
    await book.getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
    await book.getByRole('button',{name:'Trasfondo del cuento'}).tap();
    const series=book.getByRole('region',{name:'La serie',exact:true});
    const episode=book.getByRole('region',{name:'Este cuento',exact:true});
    const sheet=series.getByRole('img',{name:imgName});
    await expect(sheet).toBeVisible();
    await expect.poll(()=>sheet.evaluate(img=>img.complete&&img.naturalWidth===1920)).toBe(true);
    await expect(series.getByRole('heading',{name:'Personajes de la serie'})).not.toBeVisible();
    await expect(episode.getByRole('img',{name:imgName})).toHaveCount(0);
    if(id==='bruja-arcoiris'){
      const asset=publishedImage('./art/referencias/mara-carboncillo-original.webp');
      await expect.poll(()=>page.evaluate(async asset=>Boolean(await caches.match(asset)),asset)).toBe(true);
      const link=book.getByRole('link',{name:/Ampliar la referencia visual/});
      const [large]=await Promise.all([context.waitForEvent('page'),link.tap()]);
      await expect(large).toHaveURL(/art\/referencias\/mara-carboncillo-original\.[a-f0-9]{20}\.webp$/);
      await large.close();
    }
    await book.getByRole('button',{name:'Cerrar'}).tap();
  }
});

test('Alba: los cuatro cuentos muestran la referencia compartida del primer libro',async({page})=>{
  for(const id of ['arcoiris','alba-jardin','alba-castillo','alba-cielo']){
    await page.goto('./#'+id);
    await page.locator('#illustrated-pages').tap();
    const book=dialog(page);
    await book.getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
    await book.getByRole('button',{name:'Trasfondo del cuento'}).tap();
    const series=book.getByRole('region',{name:'La serie',exact:true});
    const sheet=series.getByRole('img',{name:/Collage de las primeras cuatro páginas de Alba/});
    await expect(sheet).toBeVisible();
    await expect.poll(()=>sheet.evaluate(img=>img.complete&&img.naturalWidth===1024&&img.naturalHeight===1182)).toBe(true);
    await expect(series.getByRole('link',{name:/Ampliar la referencia visual/})).toHaveAttribute('href',publishedImage('./art/referencias/alba-acuarela-original.webp'));
    await expect(book.getByRole('region',{name:'Este cuento',exact:true}).getByRole('img')).toHaveCount(0);
    await book.getByRole('button',{name:'Cerrar'}).tap();
  }
});

test('el mapa da acceso a las fichas también en las aventuras sin lector ilustrado',async({page})=>{
  await page.locator('#home-map').tap();
  const group=page.locator('#map-lantern');
  await group.locator('summary').first().tap();
  const fiche=group.getByText('Para familias: trasfondo del cuento',{exact:true});
  await fiche.tap();
  await expect(group.getByRole('heading',{name:'Guion y giros'})).toBeVisible();
  await expect(group.getByText(/El molino permite/)).toBeVisible();
  await expect(page).toHaveURL(/#mapa/);
});

test('lector adulto: el farol puede leerse por sus rutas sin jugar ni guardar progreso',async({page})=>{
  await page.locator('#home-map').tap();
  const group=page.locator('#map-lantern');
  await group.locator('summary').first().tap();
  await group.getByRole('button',{name:'Para leer en voz alta'}).tap();
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  await expect(page).toHaveURL(/#leer-en-familia\/farol$/);
  await reader.getByLabel('Versión').selectOption({label:'Entrar en el huerto → Ir a la plaza'});
  await reader.getByRole('button',{name:'Siguiente'}).tap();
  await expect(reader).toContainText('calabazas');
  for(let i=0;i<3;i++)await reader.getByRole('button',{name:'Siguiente'}).tap();
  await expect(reader).toContainText('teatro de sombras');
  await reader.getByRole('button',{name:'Terminar'}).tap();
  await expect(page).toHaveURL(/#mapa$/);
  await expect(group.getByText('Pendiente',{exact:false}).first()).toBeVisible();
});

test('Cuentos: portadas separadas, variante infantil y lector adulto',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  const gameCards=page.locator('.game-card .game-start');
  await expect(gameCards).toHaveCount(8);
  await expect(page.locator('.game-card #aprendo-dibujar')).toBeVisible();
  await expect(gameCards.nth(0)).toHaveAttribute('id','reto-lectura');
  await expect(gameCards.nth(1)).toHaveAttribute('id','curiosidades');
  await expect(page.locator('.game-card').filter({has:page.locator('#curiosidades')})).toContainText('3 niveles de lectura');
  await expect(page.locator('.game-card #acertijos')).toBeVisible();
  await expect(page.locator('#bruja-arcoiris')).toHaveCount(0);
  await expect(page.locator('#home-story-resume')).toHaveCount(0);
  await shelf(page);
  await expect(page).toHaveURL(/#cuentos$/);
  await expect(page.locator('.story-cover')).toHaveCount(20);
  await expect(page.locator('#bruja-arcoiris img')).toHaveAttribute('src',/carboncillo\/01\.[a-f0-9]{20}\.webp$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.locator('#level-for-elves').selectOption({label:'Nivel 1'});
  await expect(page.locator('#elves .story-cover-level')).toHaveText('Nivel 1');
  await page.locator('#elves-adult').tap();
  await expect(page).toHaveURL(/#leer-en-familia\/elfos-breve$/);
  await page.getByRole('button',{name:'Volver',exact:true}).tap();
  await expect(page).toHaveURL(/#cuentos$/);
  await expect(page.locator('#elves-adult')).toBeFocused();
  await page.locator('#elves').tap();
  await expect(page).toHaveURL(/#elfos-breve$/);
  await reveal(page).tap();
  const heading=await question(page).getByRole('heading').textContent();
  await home(page);
  await page.locator('#home-story-resume').tap();
  await expect(page).toHaveURL(/#elfos-breve$/);
  await expect(question(page).getByRole('heading')).toHaveText(heading);
});

test('Isla: el lector familiar destaca una frase por página y no cambia la partida',async({page})=>{
  await shelf(page);
  await page.locator('#isla-huellas-adult').tap();
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  const toggle=reader.getByRole('button',{name:'A turnos',exact:true});
  await expect(page).toHaveURL(/#leer-en-familia\/isla-huellas$/);
  await expect(reader.locator('mark')).toHaveCount(0);
  await toggle.tap();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(reader.locator('mark')).toContainText('En el mapa había una X.');
  await reader.getByRole('button',{name:'Siguiente'}).tap();
  await expect(reader.locator('mark')).toContainText('¡Una huella más!');
  await toggle.tap();
  await expect(reader.locator('mark')).toHaveCount(0);
  await expect(reader.getByText('Página 2 de 8')).toBeVisible();
  expect(await page.evaluate(()=>{
    const {events,islandStory}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return events.length===0&&!islandStory;
  })).toBe(true);
});

test('Isla: se puede pasar antes o después de abrir la pregunta sin puntuarla',async({page})=>{
  await openStory(page,'isla-huellas');
  const skip=page.getByRole('button',{name:'Seguir sin responder'});
  await expect(page.locator('#illustrated-text')).toContainText('Teo es un grumete');
  await skip.tap();
  await reveal(page).tap();
  await expect(question(page).getByRole('heading')).toHaveText('¿Dónde ve Teo las huellas?');
  await skip.tap();
  await expect(page.locator('#illustrated-text')).toContainText('Dos caminos se cruzan');
  const reading=()=>page.evaluate(()=>{
    const {islandStory,events}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {islandStory,events:events.filter(e=>e.mode==='isla-huellas'||e.type.startsWith('isla-huellas.'))};
  });
  expect((await reading()).events).toEqual([]);
  await page.reload();
  await expect(page.locator('#illustrated-text')).toContainText('Dos caminos se cruzan');
  await reveal(page).tap();
  await question(page).getByRole('button',{name:'Un cruce'}).tap();
  await dialog(page).getByRole('button',{name:'Siguiente escena'}).tap();
  const afterAnswer=(await reading()).events;
  expect(afterAnswer.map(e=>e.type)).toEqual(['reading.timed','isla-huellas.chapter']);
  expect(afterAnswer[1].chapter).toBe('cruce');
  for(let i=3;i<8;i++){
    await expect(page.locator('#illustrated-pages')).toHaveAttribute('aria-label',new RegExp('Página '+(i+1)+' de 8'));
    await skip.tap();
  }
  await expect(page.getByRole('heading',{name:'¡Un mapa para otros piratas!'})).toBeVisible();
  const finished=await reading();
  expect(finished.islandStory.visited).toEqual([2]);
  expect(finished.islandStory.skipped).toEqual([0,1,3,4,5,6,7]);
  expect(finished.events.map(e=>e.type)).toEqual(['reading.timed','isla-huellas.chapter','isla-huellas.completed']);
});

test('Lector panorámico: imagen completa y texto al lado, sin tapar la página al girar',async({page})=>{
  await shelf(page);
  await page.locator('#isla-huellas-adult').tap();
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  await reader.getByRole('button',{name:'A turnos',exact:true}).tap();
  await reader.getByRole('button',{name:'Siguiente'}).tap();
  await expect(reader.getByText('Página 2 de 8')).toBeVisible();
  const geometry=()=>reader.evaluate(el=>{
    const rect=selector=>el.querySelector(selector).getBoundingClientRect().toJSON();
    const picture=rect('.family-book-picture'),caption=rect('.family-book-caption');
    const nav=rect('.family-book-nav');
    const img=el.querySelector('.family-book-picture img');
    return {picture,caption,nav,fit:getComputedStyle(img).objectFit,
      horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1,height:innerHeight};
  });
  const portrait=await geometry();
  expect(portrait.picture.top).toBeLessThan(portrait.caption.top);
  expect(portrait.caption.left).toBeLessThan(portrait.picture.right);
  for(const size of [{width:800,height:360},{width:1024,height:768}]){
    await page.setViewportSize(size);
    const wide=await geometry();
    expect(wide.picture.right).toBeLessThan(wide.caption.left);
    expect(wide.nav.top).toBeGreaterThanOrEqual(wide.caption.bottom-1);
    expect(wide.nav.bottom).toBeLessThanOrEqual(wide.height+1);
    expect(wide.horizontalOverflow).toBe(false);
    expect(wide.fit).toBe('contain');
    await expect(reader.getByText('Página 2 de 8')).toBeVisible();
    await expect(reader.locator('mark')).toContainText('¡Una huella más!');
    await expect.poll(()=>reader.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
  await page.setViewportSize({width:320,height:680});
  await expect(reader.getByText('Página 2 de 8')).toBeVisible();
  await expect(reader.locator('mark')).toContainText('¡Una huella más!');
});

test('Clásicos: tres portadas de acuarela y tres ediciones para leer en familia',async({page})=>{
  await shelf(page);
  const group=page.getByRole('region',{name:'Clásicos de siempre y de estreno'});
  await expect(group.getByText('Acuarela de cuaderno')).toBeVisible();
  await expect(group.locator('.story-cover')).toHaveCount(3);
  for(const id of ['tren-paraguas','tres-cerditos','caperucita']){
    await expect.poll(()=>group.locator('#'+id+' img').evaluate(async img=>{await img.decode();return img.naturalWidth})).toBe(512);
    await group.locator('#'+id+'-adult').tap();
    const reader=page.getByRole('region',{name:'Lectura en voz alta'});
    await expect(reader.getByText('Página 1 de 6')).toBeVisible();
    await reader.getByRole('button',{name:'A turnos'}).tap();
    await expect(reader.locator('mark')).toHaveCount(1);
    await reader.getByRole('button',{name:'Volver',exact:true}).tap();
  }
  await group.locator('#tren-paraguas').tap();
  await expect(page.locator('#illustrated-text')).toContainText('paraguas amarillo');
});

test('El mundo de Alba: cuatro portadas y tres nuevos cuentos con su lector familiar',async({page})=>{
  await shelf(page);
  const group=page.getByRole('region',{name:'El mundo de Alba'});
  await expect(group.locator('.story-cover')).toHaveCount(4);
  await expect(group.locator('#arcoiris')).toHaveAttribute('href','#arcoiris');
  for(const id of ['alba-jardin','alba-castillo','alba-cielo']){
    const cover=group.locator('#'+id+' img');
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(()=>cover.evaluate(async img=>{await img.decode();return img.naturalWidth})).toBe(512);
    await group.locator('#'+id+'-adult').tap();
    const reader=page.getByRole('region',{name:'Lectura en voz alta'});
    await expect(reader.getByText('Página 1 de '+({ 'alba-jardin':9,'alba-castillo':6,'alba-cielo':15 }[id]))).toBeVisible();
    await reader.getByRole('button',{name:'A turnos'}).tap();
    await expect(reader.locator('mark')).toHaveCount(1);
    await reader.getByRole('button',{name:'Volver',exact:true}).tap();
  }
  await group.locator('#alba-jardin').tap();
  await expect(page.getByRole('button',{name:'Seguir sin responder'})).toBeVisible();
  await expect(page.locator('#illustrated-text')).toContainText('puerta');
});

test('Alba y el jardín: lectura con párrafos, pista, descubrimiento y despedida',async({page,context})=>{
  await page.setViewportSize({width:320,height:680});
  await openStory(page,'alba-jardin');
  const bar=page.locator('#illustrated-pages');
  const text=page.locator('#illustrated-text');
  await expect(bar).toHaveAttribute('aria-label',/Página 1 de 9/);
  // Keep the entire walk offline, including scenes not yet opened on this profile.
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  const pictures=new Set();
  const sceneArt=i=>publishedImage('./art/alba-jardin/'+String(i).padStart(2,'0')+'.webp');
  for(let i=1;i<=9;i++){
    const art=page.locator('.illustrated-art');
    await expect.poll(()=>art.evaluate(async img=>{await img.decode();return img.naturalWidth})).toBe(512);
    await expect(art).toHaveAttribute('src',sceneArt(i));
    pictures.add(await art.getAttribute('src'));
    await expect(text.locator('p.reading-paragraph')).toHaveCount(2);
    if(i===4){
      await expect(text).toContainText('La tierra está mojada');
      const actual=await art.evaluate(async img=>
        Array.from(new Uint8Array(await (await fetch(img.currentSrc)).arrayBuffer())));
      expect(createHash('sha256').update(Buffer.from(actual)).digest('hex'))
        .toBe(createHash('sha256').update(readFileSync(new URL('../art/alba-jardin/04.webp',import.meta.url))).digest('hex'));
    }
    if(i===5) await expect(text).toContainText('Llega una polilla');
    if(i===8) await expect(text).toContainText('Solo había que esperar a la noche');
    if(i<9) await page.getByRole('button',{name:'Seguir sin responder'}).tap();
  }
  expect(pictures.size).toBe(9);
  await expect(text).toContainText('Te guardo sitio');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.goto('./#leer-en-familia/alba-jardin');
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  await reader.getByRole('button',{name:'A turnos'}).tap();
  for(let i=1;i<=9;i++){
    await expect(reader.locator('mark')).toHaveCount(1);
    await expect(reader.locator('img')).toHaveAttribute('src',sceneArt(i));
    await expect.poll(()=>reader.locator('img').evaluate(async img=>{await img.decode();return img.naturalWidth})).toBe(512);
    await expect(reader.getByRole('region',{name:'Texto de la página'}).locator('p')).not.toHaveCount(1);
    if(i===8) await expect(reader).toContainText('No le faltaba agua');
    if(i<9) await page.keyboard.press('ArrowRight');
  }
  await expect(reader).toContainText('Te guardo sitio');
});

test('Alba y las islas: el camino queda abierto hasta la sorpresa de la página quince',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await openStory(page,'alba-cielo');
  const bar=page.locator('#illustrated-pages');
  const text=page.locator('#illustrated-text');
  await expect(bar).toHaveAttribute('aria-label',/Página 1 de 15/);
  await bar.tap();
  await dialog(page).getByRole('button',{name:'Página 14',exact:true}).tap();
  await expect(text).toContainText('detrás de unas rocas');
  await expect(text).not.toContainText(/drag[oó]|nido/i);
  await expect.poll(()=>page.locator('.illustrated-art').evaluate(img=>img.complete&&img.naturalWidth===512)).toBe(true);
  await page.getByRole('button',{name:'Seguir sin responder'}).tap();
  await expect(bar).toHaveAttribute('aria-label',/Página 15 de 15/);
  await expect(text).toContainText('¡Es un nido de dragoncitos!');
  await expect(text).toContainText('¡Ayudarnos nos ha hecho felices!');
  await expect.poll(()=>page.locator('.illustrated-art').evaluate(img=>img.complete&&img.naturalWidth===512)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);

  await page.goto('./#leer-en-familia/alba-cielo');
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  for(let i=1;i<14;i++) await page.keyboard.press('ArrowRight');
  await expect(reader).toContainText('Página 14 de 15');
  await expect(reader).not.toContainText(/drag[oó]|nido/i);
  await page.keyboard.press('ArrowRight');
  await expect(reader).toContainText('¡Es un nido de dragoncitos!');
  await expect(reader).toContainText('¡Ayudarnos nos ha hecho felices!');
});

test('cinco series: portadas, lectura familiar y un trasfondo compartido por mundo',async({page})=>{
  test.setTimeout(75_000);
  await shelf(page);
  const collections=[
    ['Clásicos de siempre y de estreno',3],
    ['El mundo de Alba',4],
    ['Las aventuras de Rulo y Luma',3],
    ['La magia de Mara y Lía',3],
    ['Los mapas imposibles de Teo',3]
  ];
  for(const [name,count] of collections){
    const group=page.getByRole('region',{name,exact:true});
    await expect(group.locator('.story-cover')).toHaveCount(count);
  }
  await expect(page.getByRole('heading',{name:'Series de aventuras'})).toHaveCount(0);
  for(const [name] of collections.slice(2)){
    const group=page.getByRole('region',{name,exact:true});
    const newIds=await group.locator('.story-cover').evaluateAll(covers=>covers.slice(1).map(cover=>cover.id));
    let premise;
    for(const id of newIds){
      const cover=group.locator('#'+id+' img');
      await cover.scrollIntoViewIfNeeded();
      await expect.poll(()=>cover.evaluate(async img=>{await img.decode();return img.naturalWidth})).toBeGreaterThan(0);
      await group.locator('#'+id+'-adult').tap();
      const reader=page.getByRole('region',{name:'Lectura en voz alta'});
      await expect(reader.getByText('Página 1 de 6')).toBeVisible();
      await reader.getByRole('button',{name:'A turnos'}).tap();
      await expect(reader.locator('mark')).toHaveCount(1);
      await reader.getByRole('button',{name:'Siguiente'}).tap();
      await expect(reader.getByText('Página 2 de 6')).toBeVisible();
      await reader.getByRole('button',{name:'Volver',exact:true}).tap();

      await group.locator('#'+id).tap();
      await expect(page.getByRole('button',{name:'Seguir sin responder'})).toBeVisible();
      await page.locator('#illustrated-pages').tap();
      const book=dialog(page);
      await book.getByRole('button',{name:'Para familias: ver el cuento entero'}).tap();
      await book.getByRole('button',{name:'Trasfondo del cuento'}).tap();
      const series=book.getByRole('region',{name:'La serie',exact:true});
      const episode=book.getByRole('region',{name:'Este cuento',exact:true});
      const world=series.locator('details');
      await expect(series.getByText(name,{exact:true})).toBeVisible();
      await expect(episode.getByRole('heading',{name:'Guion y giros'})).toBeVisible();
      await expect(world.locator('summary')).toBeVisible();
      await expect(world.getByRole('heading',{name:'Personajes de la serie'})).not.toBeVisible();
      await world.locator('summary').tap();
      await expect(world.getByRole('heading',{name:'Personajes de la serie'})).toBeVisible();
      const text=await world.locator(':scope > p').first().textContent();
      if(premise)expect(text).toBe(premise);
      premise=text;
      await book.getByRole('button',{name:'Cerrar'}).tap();
      await expect(page.locator('#illustrated-pages')).toHaveAttribute('aria-label',/Página 1 de 6/);
      await page.goto('#cuentos');
      await expect(page.getByRole('heading',{name:'Cuentos',exact:true})).toBeVisible();
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('Castillo: el lector familiar prepara el giro y deja intacta la página infantil',async({page})=>{
  await openStory(page,'alba-castillo');
  await page.locator('#illustrated-pages').tap();
  await dialog(page).getByRole('button',{name:'Página 3',exact:true}).tap();
  const bar=page.locator('#illustrated-pages');
  await expect(bar).toHaveAttribute('aria-label',/Página 3 de 6/);
  const state=()=>page.evaluate(()=>{
    const {albaCastleStory,events,lastGame}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {albaCastleStory,events,lastGame};
  });
  const saved=await state();
  await bar.tap();
  await dialog(page).getByRole('button',{name:'Para leer en voz alta',exact:true}).tap();
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  const prose=reader.getByRole('region',{name:'Texto de la página'});
  await expect(prose).toContainText('Por la azul, al salón. Por la roja, a por el mantel');
  await reader.getByRole('button',{name:'A turnos',exact:true}).tap();
  await expect(prose.locator('mark')).toContainText('La tarta estaba lista.');
  const next=reader.getByRole('button',{name:'Siguiente',exact:true});
  await next.tap();
  await next.tap();
  await expect(prose).toContainText('¿desde cuándo hay una sombrilla en la despensa?');
  await next.tap();
  await expect(prose).toContainText('La harina escapó hacia la azul.');
  await expect(prose).toContainText('la harina volvió a la roja.');
  await next.tap();
  await expect(prose).toContainText('¡y tres!');
  await expect(prose.locator('mark')).toContainText('Las dos puertas se cerraron.');
  await reader.getByRole('button',{name:'Volver',exact:true}).tap();
  await expect(bar).toHaveAttribute('aria-label',/Página 3 de 6/);
  expect(await state()).toEqual(saved);
});

test('párrafos infantiles: se organizan por sentido y conservan la frase de la pista',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await openStory(page,'alba-castillo');
  await page.locator('#illustrated-pages').tap();
  await dialog(page).getByRole('button',{name:'Página 3',exact:true}).tap();
  const blocks=page.locator('#illustrated-text > p.reading-paragraph');
  await expect(blocks).toHaveText([
    'Alba abre la puerta roja. Busca la despensa.','¡Al otro lado está el tejado!'
  ]);
  const gap=await blocks.evaluateAll(([a,b])=>b.getBoundingClientRect().top-a.getBoundingClientRect().bottom);
  expect(gap).toBeGreaterThan(0);

  await page.goto('./#farol');
  const passage=page.locator('#branch-story');
  await expect(passage.locator('p.reading-paragraph')).toHaveCount(2);
  await reveal(page).tap();
  await page.locator('#branch-show-hint').tap();
  await expect(passage.locator('.reading-evidence')).toHaveAttribute('data-sentence-index','1');
  await expect(passage.locator('.reading-evidence')).toHaveText(/falta el farol grande/);
  await page.goto('./#elfos-breve');
  await expect(passage).toHaveText('Es Navidad. Noa busca a los elfos.');
  await expect(passage.locator('p.reading-paragraph')).toHaveCount(0);
});

test('reto dinámico: acaba al acertar el último y muestra tiempos y media',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-dynamic').tap();
  await page.locator('#adaptive-start').tap();
  await page.locator('#adaptive-pause').tap();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    data.profiles[0].events.push({type:'reading.timed',mode:'dynamic',run:'previous',turn:1,at:Date.now()-86400000,words:3,letters:15,ms:6000});
    data.profiles[0].adaptiveReading.activeMs=294000;
    data.profiles[0].adaptiveReading.carry=0;
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.clock.install();
  await page.locator('#adaptive-resume').tap();
  const correct=await page.evaluate(async()=>{
    const script=document.querySelector('script[type="module"]').src;
    const url=new URL('adaptive-reading.js',script);
    url.search=new URL(script).search;
    const {adaptiveItem}=await import(url.href);
    const {adaptiveReading}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return adaptiveItem(adaptiveReading.prompt.id).correct;
  });
  const choice=index=>page.locator('[data-adaptive-choice="'+index+'"]');
  await page.clock.fastForward(7000);
  await expect(page.locator('#adaptive-progress')).toHaveAttribute('value','300000');
  await expect(choice(correct)).toBeVisible();
  await choice(correct).tap();
  await expect(page.getByRole('heading',{name:'¡Meta conseguida!'})).toBeVisible();
  await expect(page.locator('[data-adaptive-choice]')).toHaveCount(0);
  await expect(page.getByText('Tiempo medio por palabra',{exact:true})).toBeVisible();
  await expect(page.locator('.metric-card')).toHaveCount(4);
  expect(await page.locator('.metrics-grid--paired').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);
  await expect(page.locator('[data-adaptive-pace] dt')).toHaveText('Palabras por minuto');
  await expect(page.locator('[data-adaptive-pace] dd').first()).toHaveText(/^[0-9]+,[0-9]$/);
  await expect(page.locator('[data-adaptive-pace-reference]')).toContainText('Media anterior: 30,0');
  await expect(page.locator('[data-adaptive-pace-reference]')).toContainText('menos');
  await expect(page.getByText('Tiempo medio por reto')).toBeVisible();
  await expect(page.locator('.speed-chart')).toHaveAttribute('style',/--mean:/);
  await expect(page.locator('.speed-chart li')).toHaveCount(1);
  const measure=page.locator('#speed-chart-metric');
  await expect(measure).toHaveValue('time');
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].events);
  const pace=await page.locator('[data-adaptive-pace] dd').first().textContent();
  await measure.selectOption('wpm');
  await expect(page.locator('.speed-chart-heading')).toContainText('Media: '+pace+' ppm');
  await expect(page.locator('.speed-chart li').first()).toContainText(pace+' ppm');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].events)).toEqual(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.reload();
  await expect(page.getByRole('heading',{name:'¡Meta conseguida!'})).toBeVisible();
  await expect(measure).toHaveValue('wpm');
  await expect(page.locator('.speed-chart li')).toHaveCount(1);
  await measure.selectOption('time');
  await expect(page.locator('.speed-chart-heading')).toContainText('Tiempos por reto');
});

test('Teatro de Mara: reparto de tres lectores, cambios de voz y lectura sin métricas',async({page})=>{
  test.setTimeout(60_000);
  await page.setViewportSize({width:320,height:680});
  await shelf(page);
  await page.addInitScript(()=>{
    window.theaterSpoken=[];
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[],cancel:()=>{},
      speak:utterance=>{window.theaterSpoken.push(utterance.text);utterance.onstart?.();utterance.onend?.();}
    }});
  });
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    data.profiles.push({...data.profiles[0],id:'theater-other',name:'Estrella',avatar:'🐱'});
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  const title='Mara y los arcoíris escondidos';
  const launch=page.getByRole('button',{name:'Teatro: '+title});
  await expect(page.getByRole('button',{name:/^Teatro:/})).toHaveCount(1);
  const snapshot=()=>page.evaluate(()=>{
    const {events,witchRainbowStory,lastGame}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {events,witchRainbowStory,lastGame};
  });
  const before=await snapshot();
  await launch.tap();
  await expect(page).toHaveURL(/#teatro\/bruja-arcoiris$/);
  await expect(page.getByRole('heading',{name:'Repartid los papeles'})).toBeFocused();
  await expect(page.locator('.theater-role-load')).toHaveCount(4);
  const workload=(await page.locator('#theater-role-lia-load').textContent());
  expect(workload).toMatch(/^[1-9]\d* turnos · [1-9]\d* palabras$/);
  await expect(page.getByLabel('Lía',{exact:true})).toHaveAccessibleDescription(workload);
  await expect(page.getByLabel('Narrador',{exact:true}).locator('option:checked')).toHaveText('🦉 Mamá');
  await expect(page.getByLabel('Mara',{exact:true}).locator('option',{hasText:'Papá'})).toHaveCount(1);
  await expect(page.getByLabel('Lía',{exact:true}).locator('option:checked')).toContainText('Nube');
  await page.getByLabel('Mara',{exact:true}).selectOption('mama');
  await page.getByLabel('Lía',{exact:true}).selectOption('profile:theater-other');
  await page.getByLabel('Ñico',{exact:true}).selectOption('guest');
  await page.getByLabel('Nombre de quien lee Ñico').fill('Amiga');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Empezar teatro'}).tap();
  const turn=page.locator('#theater-text');
  const next=page.getByRole('button',{name:'Siguiente',exact:true});
  await expect(page.getByRole('heading',{name:'Lee: Mamá',exact:true})).toBeVisible();
  await expect(turn).toHaveAttribute('data-punctuation','natural');
  await expect(turn.locator('.reading-sentence')).toHaveCount(2);
  await expect(turn.locator('.sentence-end')).toHaveCount(0);
  await expect(turn.locator('.reading-paragraph')).toHaveCount(0);
  await expect(page.locator('#theater-speaker')).toBeFocused();
  await next.tap();
  await expect(page.getByRole('heading',{name:'Lee: Amiga',exact:true})).toBeVisible();
  await expect(page.locator('#theater-character')).toHaveText('como Ñico');
  await expect(turn).toHaveText('—¡Mirad! ¡Hay un arcoíris sobre el puente! —exclamó Ñico.');
  await expect(turn.getByText('Amiga')).toHaveCount(0);
  await expect(page.getByRole('region',{name:'Texto del turno'}).getByRole('heading')).toHaveCount(0);
  await turn.getByRole('button',{name:'Escuchar puente',exact:true}).tap();
  expect(await page.evaluate(()=>window.theaterSpoken)).toEqual(['puente']);
  await expect(page.getByText('Ese charco lo salto yo', {exact:false})).toHaveCount(0);
  await next.tap();
  await expect(page.getByRole('heading',{name:'Lee: Estrella',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Cambiar reparto'}).tap();
  await page.getByLabel('Lía',{exact:true}).selectOption('papa');
  await page.getByRole('button',{name:'Volver a la escena'}).tap();
  await expect(page.getByRole('heading',{name:'Lee: Papá',exact:true})).toBeVisible();
  await expect(turn).toHaveText('—¡Y hay colores en los charcos! —añadió Lía.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  for(const [width,height] of [[760,360],[320,680]]){
    await page.setViewportSize({width,height});
    await expect(turn).toHaveText('—¡Y hay colores en los charcos! —añadió Lía.');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if(width>620){
      const panel=await page.getByRole('region',{name:'Texto del turno'}).boundingBox();
      const nav=await page.getByRole('navigation',{name:'Turnos del teatro'}).boundingBox();
      expect(panel.y+panel.height).toBeLessThan(nav.y);
      expect(nav.y+nav.height).toBeLessThanOrEqual(height);
    }
  }
  await next.tap();
  await expect(page.getByRole('heading',{name:'Lee: Mamá',exact:true})).toBeVisible();
  await expect(turn).toHaveText('—Ese charco lo salto yo —dijo Mara.');
  await next.tap();
  await expect(page.getByText('Escena 2 de 10')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Lee: Mamá',exact:true})).toBeVisible();
  await expect(turn.locator('.reading-paragraph')).toHaveText(['Mara saltó, pero cayó en medio. ¡Chof!','Lía se echó a reír.']);
  await expect(page.locator('.theater-art img')).toHaveAttribute('src',/carboncillo\/02\.[a-f0-9]{20}\.webp$/);
  for(let i=0;i<40&&await next.isVisible();i++)await next.tap();
  await page.getByRole('button',{name:'Terminar',exact:true}).tap();
  await expect(page.getByRole('heading',{name:'¡Fin de la función!'})).toBeFocused();
  expect(await snapshot()).toEqual(before);
  await page.getByRole('button',{name:'Volver a Cuentos'}).tap();
  await expect(launch).toBeFocused();
  await page.getByRole('button',{name:'En voz alta: '+title,exact:true}).tap();
  const reader=page.getByRole('region',{name:'Lectura en voz alta'});
  await expect(reader.getByText('Página 1 de 10')).toBeVisible();
  await expect(reader.getByRole('button',{name:'A turnos',exact:true})).toHaveCount(0);
  await reader.getByRole('button',{name:'Teatro',exact:true}).tap();
  await expect(page.getByRole('heading',{name:'Repartid los papeles'})).toBeVisible();
  expect(await snapshot()).toEqual(before);
});

test('Teatro deja el marcado y la línea por frase en manos del perfil',async({page})=>{
  for(const mode of ['marked','lines']){
    await page.evaluate(punctuation=>{
      const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
      const profile=data.profiles[0];
      profile.reading={...profile.reading,punctuation};
      localStorage.setItem(key,JSON.stringify(data));
    },mode);
    await page.goto('#teatro/bruja-arcoiris');
    await page.reload();
    await page.getByRole('button',{name:'Empezar teatro'}).tap();
    const turn=page.locator('#theater-text');
    await expect(turn).toHaveAttribute('data-punctuation',mode);
    await expect(turn.locator('.sentence-end')).toHaveCount(2);
    await expect(turn.locator('.reading-sentence').first()).toHaveCSS('display',mode==='lines'?'block':'inline');
  }
});

test('vocabulario: el nivel básico sigue aparte y las expresiones conservan sus recuentos en móvil',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  await expect(page.getByRole('heading',{name:'Palabras sueltas'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Palabras y expresiones'})).toBeVisible();
  await page.locator('#speed-level-vocabulario').tap();
  await expect(page).toHaveURL(/#reto-lectura\/jugar\/vocabulario$/);
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    const {round}=data.profiles[0].speedRuns.vocabulario;
    const clock='vocabulario-relojarena';
    round.splice(0,round.length,{id:clock,order:[2,0,1,3]},...round.filter(turn=>turn.id!==clock).slice(0,9));
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.clock.install();
  await page.locator('#speed-continue').tap();
  await expect(page.locator('#speed-title')).toHaveText('Reloj de arena');
  await expect(page.locator('[data-speed-choice]')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.clock.fastForward(800);
  await page.getByRole('button',{name:'Reloj de arena',exact:true}).tap();
  await expect(page.getByText('Reto 2 de 10')).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].speedRuns.vocabulario.results[0]))
    .toMatchObject({words:3,letters:12,misses:0});
});

test('dinámico: el camaleón se dibuja y se puede acertar como una palabra',async({page})=>{
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-dynamic').tap();
  await page.locator('#adaptive-start').tap();
  await page.locator('#adaptive-pause').tap();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    const state=data.profiles[0].adaptiveReading;
    state.prompt={id:'vocabulario-camaleón',order:[1,3,0,2]};
    state.recent=[state.prompt.id];
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.clock.install();
  await page.locator('#adaptive-resume').tap();
  await expect(page.locator('#adaptive-title')).toHaveText('Camaleón');
  const answer=page.getByRole('button',{name:'Camaleón',exact:true});
  await expect(answer).toHaveText('🦎');
  expect(await answer.locator('.speed-art--single').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(44);
  await page.clock.fastForward(800);
  await answer.tap();
  await expect(page.locator('#adaptive-title')).not.toHaveText('Camaleón');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].adaptiveReading.words)).toBe(1);
});

test('vocabulario: enfadado se distingue entre cuatro caras en una pantalla estrecha',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-level-vocabulario').tap();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    const {round}=data.profiles[0].speedRuns.vocabulario;
    const id='vocabulario-enfadado';
    round.splice(0,round.length,{id,order:[2,0,1,3]},...round.filter(turn=>turn.id!==id).slice(0,9));
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.clock.install();
  await page.locator('#speed-continue').tap();
  await expect(page.locator('#speed-title')).toHaveText('Enfadado');
  const choices=page.getByRole('group',{name:'Elige el dibujo'});
  await expect(choices.getByRole('button')).toHaveText(['😌','😠','😨','😢']);
  const icons=choices.locator('.speed-art--single');
  expect(await icons.evaluateAll(list=>list.every(icon=>{
    const picture=icon.firstElementChild.getBoundingClientRect(),card=icon.closest('button').getBoundingClientRect();
    return picture.width>=54&&picture.width<card.width-8&&picture.height<card.height-8&&Math.abs(card.width-card.height)<=1;
  }))).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.clock.fastForward(800);
  await choices.getByRole('button',{name:'Enfadado',exact:true}).tap();
  await expect(page.getByText('Reto 2 de 10')).toBeVisible();
});

test('reto: las opciones cuadradas conservan el orden y las pistas visuales en móvil',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-level-2').tap();
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    const {round}=data.profiles[0].speedRuns['2'];
    const id='dado-abajo';
    round.splice(0,round.length,{id,order:[2,0,1,3]},...round.filter(turn=>turn.id!==id).slice(0,9));
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#speed-continue').tap();
  const options=page.locator('[data-speed-choice]');
  await expect(options).toHaveCount(4);
  await expect(options.locator('svg')).toHaveCount(0);
  const right=page.getByRole('button',{name:'dado debajo de caja',exact:true});
  await expect(right.locator('.speed-pictogram')).toHaveText(['📦','🎲']);
  expect(await options.evaluateAll(nodes=>nodes.every(card=>{
    const box=card.getBoundingClientRect();
    const [above,below]=[...card.querySelectorAll('.speed-pictogram')].map(x=>x.getBoundingClientRect());
    return Math.abs(box.width-box.height)<=1&&above.top<below.top&&above.left===below.left&&
      above.top>box.top+2&&below.bottom<box.bottom-2;
  }))).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.waitForTimeout(600);
  await right.tap();
  await expect(page.getByText('Reto 2 de 10')).toBeVisible();
});

test('reto fijo: cada tarjeta recuerda su duración y no cambia una ronda ya iniciada',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.evaluate(()=>{
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    data.profiles[0].events.push({type:'speed.completed',level:'palabras',run:'demo-pace',
      at:Date.now(),first:10,mean:6000,total:60000,words:10,letters:40});
    localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload();
  await page.locator('#reto-lectura').tap();
  const slider=page.getByRole('slider',{name:/Palabras sueltas/});
  const vocabulary=page.getByRole('slider',{name:/Palabras y expresiones/});
  const last=page.getByRole('slider',{name:/Tres frases/});
  await expect(last).toHaveAttribute('max','12');
  await last.press('ArrowRight');
  await expect(last).toHaveValue('11');
  await last.press('End');
  await expect(last).toHaveValue('12');
  const menu=page.locator('.speed-menu');
  await expect(menu).not.toHaveClass(/(?:^| )panel(?: |$)/);
  await expect(menu.locator('.speed-levels > article').first()).toHaveClass(/dynamic-entry/);
  const alignment=await page.evaluate(()=>{
    const card=document.querySelector('.dynamic-entry').getBoundingClientRect();
    const button=document.querySelector('#speed-dynamic').getBoundingClientRect();
    const history=document.querySelector('#speed-history').getBoundingClientRect();
    return history.bottom<card.top&&button.left-card.left>=12&&card.right-button.right>=12&&card.bottom-button.bottom>=12;
  });
  expect(alignment).toBe(true);
  const estimate=page.locator('#speed-estimate-palabras');
  await expect(slider).toHaveValue('10');
  await expect(estimate).toHaveText(/^Unos .* según tu ritmo$/);
  const short=await estimate.textContent();
  await slider.press('End');
  await expect(slider).toHaveValue('20');
  await expect(estimate).not.toHaveText(short);
  await expect(vocabulary).toHaveValue('10');
  await page.locator('#speed-level-palabras').tap();
  await expect(page.getByText('Reto 1 de 20')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.reload();
  await expect(page.getByText('Reto 1 de 20')).toBeVisible();
  await page.getByRole('button',{name:'Elegir nivel'}).tap();
  await slider.press('Home');
  await expect(slider).toHaveValue('5');
  await expect(page.getByText('0 de 20 resueltos',{exact:true})).toBeVisible();
  await expect(vocabulary).toHaveValue('10');
  await page.locator('#speed-level-palabras').tap();
  await expect(page.getByText('Reto 1 de 20')).toBeVisible();
  await page.getByRole('button',{name:'Elegir nivel'}).tap();
  await vocabulary.press('Home');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('6');
  await page.reload();
  await expect(slider).toHaveValue('6');
  await expect(last).toHaveValue('12');
  await expect(vocabulary).toHaveValue('5');
  await page.locator('#speed-level-vocabulario').tap();
  await expect(page.getByText('Reto 1 de 5')).toBeVisible();
  await page.clock.install();
  await page.locator('#speed-continue').tap();
  for(let i=0;i<5;i++){
    await page.clock.fastForward(800);
    await page.locator('[data-speed-choice="0"]').tap();
  }
  await expect(page.getByText('5 de 5')).toBeVisible();
  await page.locator('#speed-history').tap();
  await page.locator('[data-reading-level="vocabulario"] > summary').tap();
  await expect(page.getByText(/5 de 5 a la primera/)).toBeVisible();
});

test('dinámico: elige minutos en su tarjeta y conserva la meta de la sesión en curso',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  const field=page.locator('#adaptive-minutes');
  await expect(field).toHaveValue('5');
  await expect(field).toHaveAttribute('min','1');
  await expect(field).toHaveAttribute('max','10');
  await field.press('Home');
  await expect(field).toHaveValue('1');
  await page.reload();
  await expect(field).toHaveValue('1');
  await page.locator('#speed-dynamic').tap();
  await expect(field).toHaveValue('1');
  await page.locator('#adaptive-start').tap();
  const bar=page.getByRole('progressbar',{name:'Meta de práctica, 1 minuto'});
  await expect(bar).toHaveAttribute('max','60000');
  await page.locator('#adaptive-pause').tap();
  await page.getByRole('button',{name:'Elegir modo'}).tap();
  await field.press('End');
  await expect(field).toHaveValue('10');
  await page.locator('#speed-dynamic').tap();
  await expect(bar).toHaveAttribute('max','60000');
  await page.clock.install();
  await page.locator('#adaptive-resume').tap();
  await page.clock.fastForward(61000);
  await expect(bar).toHaveAttribute('value','60000');
  await page.locator('[data-adaptive-choice="0"]').tap();
  await expect(page.getByRole('heading',{name:'¡Meta conseguida!'})).toBeVisible();
  await expect(field).toHaveValue('10');
  await page.locator('#adaptive-again').tap();
  await expect(page.getByRole('progressbar',{name:'Meta de práctica, 10 minutos'})).toHaveAttribute('max','600000');
});

test('duelo dinámico: un turno entero por persona, sin tocar la partida ni el historial',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  await page.locator('#speed-dynamic').tap();
  await page.locator('#adaptive-start').tap();
  await page.locator('#adaptive-pause').tap();
  await page.locator('#game-local-back').tap();
  const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0]);
  const before=await profile();
  expect(before.adaptiveReading).toBeTruthy();
  await page.locator('#speed-duel').tap();
  await expect(page.getByRole('slider',{name:'Minutos por persona'})).toHaveValue('2');
  await page.getByRole('slider',{name:'Minutos por persona'}).press('ArrowLeft');
  await page.clock.install();
  await page.getByRole('button',{name:'Empezar turno 1'}).tap();
  await expect(page.locator('#adaptive-progress')).toHaveAttribute('max','60000');
  const solve=async()=>{
    await page.clock.fastForward(1100);
    const correct=await page.evaluate(async()=>{
      const script=document.querySelector('script[type="module"]').src;
      const url=new URL('adaptive-reading.js',script);url.search=new URL(script).search;
      const {adaptivePool}=await import(url.href);
      const text=document.querySelector('#adaptive-title').textContent.trim();
      return adaptivePool({maxWords:100,avoid:''}).flat().find(item=>item.text===text)?.correct;
    });
    expect(correct).not.toBeUndefined();
    await page.locator('[data-adaptive-choice="'+correct+'"]').tap();
  };
  await solve();
  await page.locator('#adaptive-pause').tap();
  await page.clock.fastForward(65000);
  await expect(page.getByRole('heading',{name:'Lectura en pausa'})).toBeVisible();
  await expect(page.locator('[data-adaptive-choice]')).toHaveCount(0);
  await page.locator('#adaptive-resume').tap();
  await page.clock.fastForward(61000);
  await expect(page.getByRole('heading',{name:'¡Cambio de turno!'})).toBeVisible();
  await expect(page.locator('#adaptive-progress')).toHaveCount(0);
  await page.clock.fastForward(65000);
  await expect(page.getByRole('heading',{name:'¡Cambio de turno!'})).toBeVisible();
  await page.getByRole('button',{name:'Empezar turno 2'}).tap();
  await expect(page.getByText('Turno 2 de 2')).toBeVisible();
  await expect(page.locator('#adaptive-progress')).toHaveAttribute('value','0');
  await solve();
  await solve();
  await page.clock.fastForward(61000);
  await expect(page.getByRole('heading',{name:'¡Turno 2 gana el duelo!'})).toBeVisible();
  await expect(page.locator('.metric-card').first()).toContainText('1 reto');
  await expect(page.locator('.metric-card').last()).toContainText('2 retos');
  expect(await profile()).toEqual(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.reload();
  await expect(page.getByRole('heading',{name:'Duelo por turnos'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Empezar turno 1'})).toBeVisible();
  expect(await profile()).toEqual(before);
});

test('un toque de audio en un cuento real conserva el ritmo en el registro',async({page})=>{
  await page.addInitScript(()=>{
    window.readingAudioStarts=0;
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[],cancel:()=>{},
      speak:utterance=>{window.readingAudioStarts++;utterance.onstart?.();utterance.onend?.();}
    }});
  });
  await page.reload();
  await page.clock.install();
  await openStory(page,'arcoiris');
  await expect.poll(()=>page.locator('.illustrated-story img').first().evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await page.locator('#illustrated-text').getByRole('button',{name:/^Escuchar /}).first().tap();
  await expect.poll(()=>page.evaluate(()=>window.readingAudioStarts)).toBe(1);
  await page.clock.fastForward(8000);
  await reveal(page).tap();
  const event=await page.evaluate(()=>JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0].events
    .find(event=>event.type==='reading.timed'&&event.mode==='arcoiris'));
  expect(event.audioPlays).toBe(1);
  expect(event.ms).toBeGreaterThanOrEqual(8000);
  await home(page);
  await page.locator('#home-reading-stats').tap();
  await page.locator('[data-reading-day]').filter({hasText:'Hoy'}).locator('summary').tap();
  const sample=page.locator('.global-reading-samples [data-pace-status="included"]');
  await expect(sample).toContainText('Audio: 1 reproducción');
  await expect(sample).toContainText('pal/min');
});

test('Responder al final: todas las páginas primero, preguntas después y progreso al recargar',async({page})=>{
  const {drumStory}=await import('../src/illustrated-story-content.js');
  const pages=drumStory.chapters;
  const snapshot=()=>page.evaluate(()=>{
    const {events,drumStory:state}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {state,reads:events.filter(e=>e.type==='reading.timed'&&e.mode==='tambor-perdido'),
      finished:events.filter(e=>e.type==='tambor-perdido.completed').length};
  });
  await page.setViewportSize({width:320,height:740});
  await openStory(page,'tambor-perdido');
  await expect(reveal(page)).toBeVisible();
  await page.getByRole('button',{name:'Responder al final',exact:true}).tap();
  await expect(page.locator('#illustrated-text')).toHaveAccessibleName('Página 2 de '+pages.length);
  await expect(reveal(page)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#illustrated-text')).toHaveAccessibleName('Página 2 de '+pages.length);
  await page.locator('#illustrated-pages').tap();
  await expect(page.getByRole('button',{name:'Página 3',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Página 1, leída',exact:true}).tap();
  await page.getByRole('button',{name:'Siguiente página',exact:true}).tap();
  expect((await snapshot()).reads).toHaveLength(1);
  for(let i=1;i<pages.length;i++){
    await expect(question(page)).toHaveCount(0);
    await page.getByRole('button',{name:i===pages.length-1?'Ir a las preguntas':'Siguiente página',exact:true}).tap();
  }
  expect((await snapshot()).reads).toHaveLength(pages.length);
  await expect(page.locator('#illustrated-text')).toHaveCount(0);
  await expect(page.getByText('Pregunta 1 de '+pages.length,{exact:true})).toBeVisible();
  await expect(question(page).getByRole('heading')).toHaveText(pages[0].question);
  await question(page).getByRole('button',{name:pages[0].options[(pages[0].correct+1)%3],exact:true}).tap();
  await expect(question(page).getByRole('status')).toHaveText('Casi. Prueba otra vez.');
  for(let i=0;i<pages.length;i++){
    await expect(question(page).getByRole('heading')).toHaveText(pages[i].question);
    await question(page).getByRole('button',{name:pages[i].options[pages[i].correct],exact:true}).tap();
    if(i===0)await page.reload();
    await dialog(page).getByRole('button',{name:i===pages.length-1?'Terminar el cuento':'Siguiente pregunta'}).tap();
  }
  await expect(page.getByRole('button',{name:'Ver el mapa de historias'})).toBeVisible();
  const result=await snapshot();
  expect(result.reads).toHaveLength(pages.length);
  expect(result.finished).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  expect((await snapshot()).finished).toBe(1);
});

test('gráfica de reto fijo: recuerda la medida compartida y conserva filas antiguas',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.evaluate(async()=>{
    const script=document.querySelector('script[type="module"]').src;
    const moduleUrl=name=>{const url=new URL(name,script);url.search=new URL(script).search;return url.href;};
    const {speedLevels}=await import(moduleUrl('speed-content.js'));
    const {startSpeed}=await import(moduleUrl('speed-engine.js'));
    const level=speedLevels.find(level=>level.id==='2');
    const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
    const profile=data.profiles[0];
    const state=startSpeed(level,profile.settings,'fixed-chart',()=>.4,[],5);
    state.results=[{ms:2000,words:1,misses:0},{ms:10000,words:8,misses:0},
      {ms:30000,words:4,misses:1},{ms:5000,misses:0},{ms:0,words:2,misses:0}];
    profile.speedResults={'2':state};
    profile.speedChartMetric='wpm';
    localStorage.setItem(key,JSON.stringify(data));
    history.replaceState(null,'','#reto-lectura/resultado/2');
  });
  await page.reload();
  await expect(page.getByRole('heading',{name:'¡Ronda completa!'})).toBeVisible();
  const measure=page.locator('#speed-chart-metric');
  await expect(measure).toHaveValue('wpm');
  await expect(page.locator('.speed-chart li')).toHaveCount(5);
  await expect(page.locator('.speed-chart li').nth(3)).toContainText('Sin medida');
  await expect(page.locator('.speed-chart li').nth(4)).toContainText('Sin medida');
  const tracks=await page.locator('.speed-bar-track').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().width));
  expect(new Set(tracks).size).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await measure.selectOption('time');
  await expect(page.locator('.speed-chart li').nth(3)).toContainText('5,0 s');
  await page.reload();
  await expect(measure).toHaveValue('time');
});

test('catálogo de vocabulario: revisión compacta, búsqueda y vuelta sin iniciar partida',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.locator('#reto-lectura').tap();
  const state=()=>page.evaluate(()=>{
    const {events,speedRuns,speedResults,adaptiveReading,lastGame}=JSON.parse(localStorage.getItem('ludoteca-profiles-v3')).profiles[0];
    return {events,speedRuns,speedResults,adaptiveReading,lastGame};
  });
  const before=await state();
  await page.getByRole('button',{name:'Ver vocabulario'}).tap();
  await expect(page.getByRole('heading',{name:'Catálogo de vocabulario'})).toBeVisible();
  await expect(page.locator('[data-vocabulary-id]')).toHaveCount(410);
  await expect(page.locator('#vocabulary-count')).toHaveText('410 de 410 retos');
  await page.locator('#vocabulary-level').selectOption('basic');
  await expect(page.locator('[data-vocabulary-id]')).toHaveCount(216);
  await page.locator('#vocabulary-search').fill('fruta');
  await expect(page.locator('[data-vocabulary-id]')).toHaveCount(13);
  await page.locator('#vocabulary-search').fill('');
  await page.locator('#vocabulary-level').selectOption('expressions');
  await expect(page.locator('[data-vocabulary-id]')).toHaveCount(44);
  await page.locator('#vocabulary-search').fill('camion de bomberos');
  await expect(page.locator('[data-vocabulary-id]')).toHaveText('🚒Camión de bomberos');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await state()).toEqual(before);
  await page.goBack();
  await expect(page.getByRole('heading',{name:'Reto de lectura'})).toBeVisible();
  await page.getByRole('button',{name:'Ver vocabulario'}).tap();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Catálogo de vocabulario'})).toBeVisible();
  await expect(page.locator('[data-vocabulary-id]')).toHaveCount(410);
  await page.getByRole('button',{name:'Elegir nivel'}).tap();
  await expect(page.getByRole('heading',{name:'Reto de lectura'})).toBeVisible();
  expect(await state()).toEqual(before);
});
