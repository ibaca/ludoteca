export const islandStory={
  id:'isla-huellas',screen:'isla-huellas',kind:'illustrated',level:2,series:'teo',
  title:'La isla de las huellas gigantes',icon:'🦕',saveKey:'islandStory',
  description:'Un grumete, un mapa pirata y dos rastros en la arena. Ocho escenas ilustradas.',
  action:'Leer el cuento',featured:true,artWidth:640,artHeight:427,optionalQuestions:true,
  endTitle:'¡Un mapa para otros piratas!',endText:'Teo volvió sin cofre, pero con algo que valía la pena contar.',
  chapters:[
    {id:'mapa',title:'La X del mapa',image:'01',alt:'Teo mira un mapa abierto en la cubierta de un barco pirata. Al fondo se ve una isla.',
      text:'Teo es un grumete. En su mapa hay una X. Teo cree que marca un tesoro.',
      question:'¿Qué cree Teo que marca la X?',options:['Un tesoro','Un nido','Un barco'],correct:0},
    {id:'huellas',title:'Dos rastros',image:'02',alt:'Teo se agacha junto a huellas grandes y pequeñas en la playa.',
      text:'Teo baja del barco. En la arena ve huellas grandes y huellas pequeñas. «¡Una huella más!»',
      question:'¿Dónde ve Teo las huellas?',options:['En la arena','En el mapa','En el barco'],correct:0},
    {id:'cruce',title:'Dos caminos',image:'03',alt:'Dos caminos de arena se cruzan junto a la orilla. Teo los compara con el mapa.',
      text:'El agua baja. Dos caminos se cruzan en la arena. La X del mapa marca el cruce.',
      question:'¿Qué marca de verdad la X?',options:['Un cofre','Un cruce','Una cueva'],correct:1},
    {id:'rocas',title:'Tras la roca',image:'04',alt:'Detrás de una roca asoma una cría de triceratops con motas doradas.',
      text:'Detrás de una roca hay un bebé con tres cuernos. Es un triceratops. Está solo.',
      question:'¿Qué hay detrás de la roca?',options:['Un pez','Un pirata','Un triceratops'],correct:2},
    {id:'marea',title:'Un paso de arena',image:'05',alt:'Teo, la capitana y la cría miran el paso de arena que aparece al retirarse el agua.',
      text:'Teo y la capitana esperan. El agua baja más. Sale un paso de arena con huellas grandes.',
      question:'¿Qué aparece al bajar el agua?',options:['Un paso de arena','Un cofre rojo','Una vela'],correct:0},
    {id:'paso',title:'Por el paso',image:'06',alt:'La capitana y Teo guían al pequeño triceratops por el paso de arena.',
      text:'La capitana va delante. Teo guía a la cría por la arena seca. «¡Una huella más!»',
      question:'¿Por dónde pasa la cría?',options:['Por el barco','Por la arena seca','Por las rocas'],correct:1},
    {id:'manada',title:'Juntos de nuevo',image:'07',alt:'La cría se acurruca junto a un triceratops adulto. Hay otros dinosaurios cerca.',
      text:'La cría ve a su madre y corre hacia ella. Ya está con su grupo.',
      question:'¿Hacia quién corre la cría?',options:['Hacia Teo','Hacia la capitana','Hacia su madre'],correct:2},
    {id:'tesoro',title:'Un mapa nuevo',image:'08',alt:'De vuelta en el barco, Teo dibuja un mapa para señalar el paso de arena.',
      text:'Teo vuelve al barco sin cofre. Dibuja un mapa nuevo. Esta vez marca el paso de arena.',
      question:'¿Qué marca Teo en el mapa nuevo?',options:['El paso de arena','El nido de un pájaro','El lugar de un cofre'],correct:0}
  ],
  readAloud:{
    mapa:'El viento hinchaba la vela y hacía temblar los bordes del papel. Teo sujetó el mapa para que no saliera volando. Era el grumete más joven del barco y nunca había encontrado un tesoro. En el mapa había una X. Teo imaginó un cofre tan pesado que la capitana Vega tendría que pedirle ayuda para subirlo a bordo.',
    huellas:'Al bajar del barco, Teo vio una huella con tres dedos. En uno de ellos cabía su bota entera. Un poco más allá vio otras huellas, pequeñas y muy juntas. En vez de correr hacia el centro de la isla, como había pensado, se agachó a mirar. ¡Una huella más! Siguió el rastro pequeño con el dedo, sin pisarlo.',
    cruce:'Al bajar el agua se dibujaron dos sendas de arena en la misma orilla. Una iba hacia las rocas y la otra se perdía junto al canal. Los caminos se cruzaban. Desde una piedra, Teo miró el cruce y después el mapa. Tenían la misma forma. La X no señalaba dónde cavar: le enseñaba por dónde podía seguir.',
    rocas:'Las huellas pequeñas se metían detrás de una roca tibia. Teo la rodeó despacio y vio tres cuernos y unas motas que brillaban como granos de oro. La cría estaba sola. Era un triceratops pequeño. No paraba de mirar al otro lado del agua. Teo se agachó a cierta distancia, para que pudiera verlo sin asustarse.',
    marea:'Vega llegó a las rocas y se quedó junto a Teo. No cruzarían mientras el agua cubriera el paso. Esperaron. El agua bajó. Primero asomó una punta de arena; después quedó al aire un camino entero. Al otro lado vieron nuevas huellas grandes que se alejaban del agua.',
    paso:'Vega fue delante cuando todo el paso quedó seco. Teo caminaba cerca de la cría, sin tocarla. Cada vez que el triceratops se paraba a escuchar, Teo se paraba también. ¡Una huella más! Así llegaron a la otra orilla, donde el rastro grande volvía a verse con claridad. Entonces oyeron un resoplido bajo, distinto del ruido de las olas.',
    manada:'Al otro lado del canal, varios triceratops levantaron la cabeza. Uno grande salió del grupo y avanzó despacio, con el hocico a ras del suelo. La cría vio a su madre. Salió corriendo y se apretó contra su costado. La capitana y el grumete se quedaron quietos mientras el grupo volvía a ponerse en marcha.',
    tesoro:'De vuelta en el barco nadie tuvo que subir un cofre. Teo buscó un lápiz y apoyó un papel sobre un barril. Teo dibujó un mapa nuevo. Marcó el cruce, las rocas y el paso que queda al bajar el agua. Vega le dejó guardarlo junto a la brújula, donde la próxima tripulación sabría buscarlo. Esta vez Teo no tuvo que imaginar qué encontraría al final del camino.'
  },
  sharedLines:{mapa:'En el mapa había una X.',huellas:'¡Una huella más!',cruce:'Los caminos se cruzaban.',rocas:'La cría estaba sola.',
    marea:'El agua bajó.',paso:'¡Una huella más!',manada:'La cría vio a su madre.',tesoro:'Teo dibujó un mapa nuevo.'}
};

export const islandBackground={
  purpose:'¿Qué se nos puede pasar por alto cuando creemos saber qué vamos a encontrar? Teo parte en busca de un cofre y termina dejando algo útil para otros.',
  world:'Una isla fantástica de piratas y dinosaurios. Hay dos sendas que se cruzan en la playa y un paso distinto que une las orillas del canal cuando la marea baja.',
  depth:'Teo sabe encontrar pistas, pero al principio solo busca las que encajan con su idea del tesoro. El cambio no consiste en dejar de mirar el mapa: aprende a leerlo como un dibujo de un lugar, no como una promesa de oro. Se prepara ese cambio en la playa, cuando se detiene a comparar las marcas grandes con las pequeñas.\n\nLa capitana deja a Teo tomar la iniciativa cerca de la cría, pero en el mundo del cuento solo toman el paso cuando queda descubierto. No estamos dando instrucciones para cruzar una marea real. Dibujar el paso al final le da a la siguiente tripulación una pista que el primer mapa no tenía.',
  cast:[['Teo','Niño grumete. Se fija en huellas que otros podrían pisar sin verlas.'],['Vega','Capitana. Acompaña a Teo y le da tiempo para observar.'],['La cría','Triceratops de motas doradas separado de su grupo.']],
  before:'A bordo llevan un mapa viejo cuyo cruce Teo confunde con la marca de un tesoro.',
  beats:['Teo encuentra las dos clases de huellas y descubre que la X dibuja un cruce en la playa.','El rastro pequeño lo lleva hasta una cría sola; el agua todavía cubre el paso al otro lado.','Con el paso descubierto, Vega y Teo acompañan a la cría hacia la manada. Teo dibuja lo que faltaba en el mapa.'],
  after:'El mapa nuevo se queda en el barco para la próxima tripulación. Teo vuelve sin cofre y con ganas de volver a dibujar.',
  art:'3D estilizado con acentos de manga dibujados a mano, sin emojis en la imagen. Mantener el cruce de la X en una sola orilla y el paso de arena aparte. No revelar a la cría antes de la roca ni a la manada antes del reencuentro; sí pueden verse las huellas.',
  talk:'¿Qué buscaba Teo al principio? ¿En qué momento cambió su plan? ¿Qué puso en su mapa que no estaba en el primero?'
};
