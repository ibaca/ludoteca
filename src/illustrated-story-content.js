export const drumStory={
  id:'tambor-perdido',screen:'tambor-perdido',kind:'illustrated',level:2,
  title:'Rulo y el tambor perdido',icon:'🤖',saveKey:'drumStory',
  description:'Un robot y un unicornio siguen un ruido por el bosque. Seis escenas ilustradas.',
  action:'Leer el cuento',featured:true,
  chapters:[
    {id:'fiesta',title:'Antes del baile',image:'01',alt:'Rulo y Luma miran hacia el bosque desde una plaza con faroles.',
      text:'Esta noche hay baile en la plaza. Rulo y Luma van a buscar el tambor, pero no está en su sitio. Del bosque llega un ruido: ¡pum, pum!',
      question:'¿Qué han ido a buscar Rulo y Luma?',options:['Un farol','Un tambor','Una campana'],correct:1},
    {id:'bosque',title:'Un ruido entre los pinos',image:'02',alt:'Rulo y Luma avanzan entre árboles altos al anochecer.',
      text:'En el bosque suena otro golpe. Rulo da un salto y Luma se ríe. «Un paso, dos pasos», dice Rulo, y los dos siguen por el sendero.',
      question:'¿Quién se ríe cuando Rulo da un salto?',options:['Luma','Rulo','Nadie'],correct:0},
    {id:'rama',title:'La rama atravesada',image:'03',alt:'Luma alza una rama con el cuerno mientras Rulo se agacha.',
      text:'Una rama tapa el camino. Luma la levanta con su cuerno para dejar pasar a Rulo. Al otro lado, el ruido suena más cerca.',
      question:'¿Para qué levanta Luma la rama?',options:['Para hacer ruido','Para buscar un farol','Para que pase Rulo'],correct:2},
    {id:'escondite',title:'¿Un monstruo?',image:'04',alt:'Rulo y Luma se asoman al hueco de un árbol y ven a un robot pequeño.',
      text:'Rulo mira dentro de un tronco hueco. No hay un monstruo, sino un robot pequeño con el tambor. «Lo tomé prestado para ensayar», dice bajito.',
      question:'¿Por qué tomó el tambor el robot pequeño?',options:['Para esconderlo','Para ensayar','Para llevarlo a su casa'],correct:1},
    {id:'vuelta',title:'Un paso, dos pasos',image:'05',alt:'Los tres amigos vuelven hacia las luces del pueblo con el tambor.',
      text:'Al robot pequeño le da vergüenza tocar delante de todos. Rulo le propone tocar juntos y vuelven cantando: «Un paso, dos pasos».',
      question:'¿Cómo ayuda Rulo al robot pequeño?',options:['Le propone tocar juntos','Le pide que cante solo','Le dice que se quede en el bosque'],correct:0},
    {id:'baile',title:'¡Que empiece el baile!',image:'06',alt:'El robot pequeño toca el tambor y sus amigos bailan bajo los faroles.',
      text:'Rulo marca el ritmo con los pies mientras su amigo toca el tambor. Luma da una vuelta y todos la imitan.',
      question:'¿Qué hace la gente cuando Luma da una vuelta?',options:['Se tapa los oídos','Se va al bosque','Da una vuelta también'],correct:2}
  ]
};
