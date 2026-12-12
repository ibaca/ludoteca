export const trainStory={
  id:'tren-paraguas',screen:'tren-paraguas',saveKey:'trainUmbrellaStory',kind:'illustrated',series:'clasicos',level:2,
  title:'El tren de los paraguas perdidos',icon:'☂️',artWidth:512,artHeight:512,featured:true,optionalQuestions:true,
  description:'Inés busca el paraguas de su abuelo en un tren que solo aparece cuando escampa.',action:'Leer el cuento',
  endTitle:'¡Un salto bajo la lluvia!',endText:'Inés y su abuelo vuelven juntos. El paraguas amarillo aún tiene una gotera.',
  chapters:[
    {id:'salida',title:'El banco',image:'01',alt:'Inés y su abuelo se alejan de un banco donde queda un paraguas amarillo.',text:'Inés sujeta el paraguas amarillo del abuelo. Para de llover. Lo deja en un banco.',question:'¿Dónde deja Inés el paraguas?',options:['En el tren','En un banco','En casa'],correct:1},
    {id:'estacion',title:'Un tren pequeño',image:'02',alt:'Inés y su abuelo ven llegar a la estación un tren pequeño entre nubes de vapor.',text:'Inés y el abuelo vuelven a la estación. Llega un tren muy pequeño. Trae cosas que la gente olvida.',question:'¿Qué trae el tren?',options:['Cosas que la gente olvida','Cartas','Flores'],correct:0},
    {id:'vagon',title:'Un vagón lleno',image:'03',alt:'Inés mira dentro de un vagón repleto de paraguas de colores.',text:'Inés se asoma al vagón. Está lleno de paraguas. Hay uno tan grande como una mesa.',question:'¿De qué está lleno el vagón?',options:['De mesas','De bancos','De paraguas'],correct:2},
    {id:'dos',title:'Dos iguales',image:'04',alt:'Inés mira dos paraguas amarillos iguales, todavía cerrados.',text:'Al fondo hay dos paraguas amarillos. Son iguales por fuera. Inés no sabe cuál es el suyo.',question:'¿Cuántos paraguas amarillos ve Inés?',options:['Uno','Dos','Tres'],correct:1},
    {id:'remiendo',title:'El remiendo azul',image:'05',alt:'Inés abre un paraguas amarillo y ve un remiendo azul cosido por dentro.',text:'Inés abre un paraguas. Por dentro ve el remiendo azul. ¡Es el que cosió con su abuelo!',question:'¿De qué color es el remiendo?',options:['Azul','Amarillo','Rojo'],correct:0},
    {id:'regreso',title:'El baile de la gota',image:'06',alt:'Inés y su abuelo ríen y dan un salto bajo el paraguas amarillo al volver a pie.',text:'Llueve otra vez. Una gota se cuela por el remiendo. Inés y el abuelo saltan y se ríen.',question:'¿Por dónde se cuela la gota?',options:['Por el mango','Por el remiendo','Por el suelo'],correct:1}
  ],
  readAloud:{
    salida:'La lluvia sonaba a palomitas sobre el paraguas amarillo. Inés lo sujetó para que su abuelo pudiera abrocharse el abrigo. Antes de cerrarlo, rozó el remiendo azul de dentro; ella había escogido la tela y el abuelo le había enseñado a dar puntadas. En la estación dejó de llover. Inés cerró el paraguas. Lo dejó en un banco. Luego los dos se fueron hablando de pan caliente.',
    estacion:'Iban por la esquina cuando el abuelo quiso poner los dedos en el mango y solo encontró su propio bolsillo. Inés recordó el banco. Volvieron deprisa, pero el paraguas ya no estaba. Entonces llegó un tren pequeño. Soltó un soplo de vapor blanco que olía a ropa mojada. Por una ventanilla podían verse las cosas que la gente se dejaba atrás.',
    vagon:'La puerta del vagón se abrió con un suspiro. Inés se asomó. Había paraguas de todos los tamaños: uno tan grande como una mesa, y otro tan pequeño que apenas le habría cubierto la merienda. Algunos estaban colgados por el mango; otros goteaban. «¿Ves el amarillo?», preguntó el abuelo desde el andén. Inés miró entre un paraguas de rayas y otro de lunares.',
    dos:'Junto a la ventanilla encontró un paraguas amarillo. Estaba a punto de cogerlo cuando vio otro a su lado. Los dos eran amarillos. Tenían el mismo mango de madera y la misma punta oscura. Por un momento pensó que cualquiera de los dos serviría. Pero el otro también tendría a alguien buscándolo. Entonces recordó dónde mirar.',
    remiendo:'Abrió el paraguas más cercano. Por dentro, no tenía ni una puntada fuera de sitio. Lo dejó con cuidado donde lo había encontrado y abrió el otro. Allí estaba el remiendo. Azul, con una esquina más alta que la otra. Recordó que aquella puntada torcida era suya. «¡Este sí!», le dijo al abuelo. Él asomó la cabeza por la puerta y reconoció también el remiendo que habían cosido juntos.',
    regreso:'Salieron de la estación a pie. Volvió a llover. El abuelo abrió el paraguas y se lo acercó a Inés. Una gota se coló justo por el remiendo y le cayó en la punta de la nariz. Cuando se formó la siguiente, el abuelo dijo: «¡Ya!». Los dos dieron un salto para esquivarla. Siguieron hasta casa a pasitos de baile, debajo del paraguas amarillo.'
  },
  sharedLines:{salida:'Lo dejó en un banco.',estacion:'Entonces llegó un tren pequeño.',vagon:'Inés se asomó.',dos:'Los dos eran amarillos.',remiendo:'Allí estaba el remiendo.',regreso:'Volvió a llover.'}
};

export const trainBackground={
  purpose:'Inés reconoce algo querido por una imperfección que hizo junto a su abuelo. El remiendo le permite encontrarlo y, al final, la misma costura provoca una risa compartida.',
  world:'Una estación de barrio en la que, cuando escampa, llega un tren diminuto con objetos olvidados. No hace falta saber de dónde viene: basta ver el vagón de paraguas.',
  depth:'La pista está desde el principio. Inés toca el remiendo antes de perder el paraguas, se fía del color hasta que encuentra dos iguales y al fin recuerda que las puntadas están por dentro. La solución sale de algo que ella ya sabía hacer con su abuelo.\n\nEl paraguas no se vuelve perfecto al recuperarlo. Se cuela una gota por el remiendo, justo donde ella había dado la puntada torcida. Los dos inventan un paso de baile para esquivarla.',
  cast:[['Inés','Es observadora y se acuerda de dónde mirar cuando el color ya no sirve.'],['El abuelo','Compartió con Inés la costura y convierte la gotera en un juego.'],['El tren','Recoge lo que la gente olvida. Está lleno de vapor, objetos dispares y pequeñas pistas.']],
  before:'Inés escogió la tela azul y su abuelo le enseñó a coserla por dentro del paraguas amarillo.',
  beats:['Inés deja el paraguas en el banco cuando para de llover.','Al volver, encuentra el tren de los objetos olvidados y dos paraguas amarillos iguales.','Abre los paraguas y reconoce el remiendo azul. Se marchan a pie y esquivan una gota dando un salto.'],
  after:'El paraguas sigue teniendo su remiendo y su gotera. Inés y el abuelo se llevan un paso de baile nuevo para los días de lluvia.',
  art:'Acuarela de cuaderno: vapor en papel claro, amarillos cálidos y azul de costura. Los dos paraguas amarillos no se distinguen a simple vista. Mostrar el remiendo con claridad en la quinta página, no desde fuera. Sin emojis en las ilustraciones.',
  talk:'Si dos cosas se parecen, ¿qué detalle te puede ayudar a reconocer la tuya? ¿Qué objeto tuyo reconocerías por una marca?'
};
