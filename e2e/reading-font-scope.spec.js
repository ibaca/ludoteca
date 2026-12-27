import {expect,test} from '@playwright/test';

for(const [font,family] of [['opendyslexic','OpenDyslexic'],['andika','Andika']]){
  test('la letra '+family+' se limita al contenido de práctica',async({page})=>{
    await page.setViewportSize({width:320,height:680});
    await page.goto('./');
    await page.getByRole('button',{name:'Crear perfil'}).click();
    await page.getByLabel('Apodo').fill('Nube');
    await page.locator('[name=read-font]').selectOption(font);
    await page.locator('[name=read-letterCase]').selectOption('uppercase');
    await page.locator('[name=read-size]').selectOption('larger');
    await page.locator('[name=read-spacing]').selectOption('roomy');
    const custom=new RegExp(family,'i');
    const normal=/^system-ui/;
    const expectFont=async(locator,value)=>{
      await expect(locator).toHaveCSS('font-family',value);
      // Writing models retain the original capitalization.
      const model=await locator.getAttribute('id')==='dictation-model';
      await expect(locator).toHaveCSS('text-transform',value===normal||model?'none':'uppercase');
    };
    const preview=page.locator('#reading-preview');
    await expectFont(preview.locator('.story'),custom);
    await expectFont(preview.locator('.reader-question'),custom);
    await expectFont(preview.locator('.reader-answer-sample'),custom);
    await expectFont(preview.locator('.muted'),normal);
    await expect(preview.locator('.story')).toContainText('MÍA LLEVA UN FAROL.',{useInnerText:true});
    expect(await preview.locator('.story').textContent()).toContain('Mía lleva un farol.');
    await page.locator('[name=read-letterCase]').selectOption('natural');
    await expect(preview.locator('.story')).toHaveCSS('text-transform','none');
    await page.locator('[name=read-letterCase]').selectOption('uppercase');
    await page.getByRole('button',{name:'Guardar perfil'}).click();
    await page.evaluate(()=>{
      const key='ludoteca-profiles-v3',data=JSON.parse(localStorage.getItem(key));
      if(data.profiles[0].reading.letterCase!=='uppercase')throw new Error('Reading case was not saved');
      data.profiles[0].events=[{type:'reading.timed',at:Date.now(),mode:'practice',ms:12000,words:5,letters:20}];
      localStorage.setItem(key,JSON.stringify(data));
    });
    await page.reload();
    await page.locator('#home-reading-stats').tap();
    for(const id of ['#global-reading-reference-hint','.global-reading-timing-guide','.reading-evolution > .muted']){
      const note=page.locator(id);
      await expectFont(note,normal);
      await expect(note).toHaveCSS('letter-spacing','normal');
    }
    await page.getByRole('navigation',{name:'Vistas de Mi evolución'}).getByRole('link',{name:'Reto de lectura'}).tap();
    await expectFont(page.locator('.reading-evolution > .muted'),normal);
    await page.getByRole('button',{name:'Inicio',exact:true}).tap();
    await page.locator('#curiosidades').tap();
    await page.locator('#curiosity-start').tap();
    await page.getByRole('button',{name:'Empezar a leer'}).tap();
    await expectFont(page.locator('#illustrated-text'),custom);
    await expectFont(page.locator('#illustrated-text .word-button').first(),custom);
    expect(await page.locator('#illustrated-text').textContent()).not.toBe((await page.locator('#illustrated-text').textContent()).toUpperCase());
    const reveal=page.getByRole('button',{name:'Ver pregunta',exact:true});
    await expectFont(reveal,normal);
    await reveal.tap();
    await expectFont(page.locator('#illustrated-question'),custom);
    await expectFont(page.locator('[data-quiz-answer]').first(),custom);
    await page.getByRole('button',{name:'Inicio',exact:true}).tap();
    await page.locator('#home-stories').tap();
    await page.locator('#arcoiris').tap();
    await expectFont(page.locator('#illustrated-text'),custom);
    await reveal.tap();
    await page.getByRole('button',{name:/^El arcoíris$/i}).tap();
    const modal=page.getByRole('dialog');
    await expectFont(modal.getByRole('heading'),normal);
    await expectFont(modal.getByRole('button',{name:'Siguiente escena'}),normal);
    await modal.getByRole('button',{name:'Siguiente escena'}).tap();
    await page.goto('./#dictado');
    await page.locator('#dictation-level-1 button[id^="dictation-pack-"]').first().tap();
    await page.getByText('Para el adulto: leer en voz alta',{exact:true}).tap();
    await expectFont(page.locator('#dictation-adult-model'),normal);
    await page.getByRole('button',{name:'Ya lo he escrito'}).tap();
    await expectFont(page.locator('#dictation-model'),custom);
    await page.goto('./#teatro/bruja-arcoiris');
    await expectFont(page.locator('.theater-role-load').first(),normal);
    await page.getByRole('button',{name:'Empezar teatro'}).tap();
    await expectFont(page.locator('#theater-text'),custom);
    await expectFont(page.locator('#theater-character'),normal);
    await expectFont(page.locator('#theater-next'),normal);
    await page.goto('./#reto-lectura');
    await expectFont(page.locator('#speed-estimate-palabras'),normal);
    await page.locator('#speed-level-palabras').tap();
    await expectFont(page.locator('#speed-title'),normal);
    await page.locator('#speed-continue').tap();
    await expectFont(page.locator('#speed-title'),custom);
    await expectFont(page.locator('.speed-choices > button').first(),normal);
    await page.goto('./#trazos');
    const lowerS=page.locator('[data-trace-pick="s"]');
    await expect(lowerS).toHaveCSS('text-transform','none');
    await expect(lowerS.locator('span').first()).toHaveText('s',{useInnerText:true});
    await page.goto('./#revision-curiosidades/familia');
    await expectFont(page.locator('#curiosity-count'),normal);
    await expectFont(page.locator('#curiosity-list summary').first(),normal);
  });
}
