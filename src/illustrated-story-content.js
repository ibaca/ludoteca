import {gardenStory,castleStory,skyStory} from './alba-books.js';
import {ruloBooks} from './rulo-books.js';
import {compassStory,nestStory} from './teo-books.js';
import {maraBooks} from './mara-books.js';
import {trainStory} from './train-story.js';
import {pigStory,hoodStory} from './traditional-stories.js';
import {islandStory} from './island-story.js';
import {rainbowReadAloud,drumReadAloud} from './family-illustrated-text.js';
import {maraReadAloud} from './mara-read-aloud.js';

export const drumStory={
  id:'tambor-perdido',screen:'tambor-perdido',kind:'illustrated',level:2,series:'rulo',
  title:'Rulo y el tambor perdido',icon:'🤖',saveKey:'drumStory',
  description:'Un robot y un unicornio siguen un ruido por el bosque. Seis escenas ilustradas.',
  action:'Leer el cuento',featured:true,readAloud:drumReadAloud,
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

export const rainbowStory={
  id:'arcoiris',screen:'arcoiris',kind:'illustrated',level:2,series:'alba',
  title:'Alba y el arcoíris perdido',icon:'🌈',saveKey:'rainbowStory',
  description:'La princesa Alba y su unicornio buscan un arcoíris tras la lluvia. Ocho escenas muy cortas.',
  action:'Leer el cuento',featured:true,readAloud:rainbowReadAloud,artWidth:438,artHeight:438,
  endTitle:'¡Volvió el arcoíris!',endText:'Has leído las ocho escenas.',
  chapters:[
    {id:'lluvia',title:'La lluvia',image:'01',alt:'Alba y su unicornio miran el arcoíris bajo la lluvia.',
      text:'Alba es una princesa. Mira el arcoíris. Llueve tanto que el arcoíris se borra.',
      question:'¿Qué se borra?',options:['El sol','El arcoíris','La luna'],correct:1},
    {id:'charco',title:'El charco',image:'02',alt:'Alba y su unicornio cruzan un charco.',
      text:'Alba busca el arcoíris con su unicornio. Los dos saltan un charco.',
      question:'¿Qué saltan?',options:['Una roca','Una valla','Un charco'],correct:2},
    {id:'nube',title:'La nube triste',image:'03',alt:'Una nube gris llora junto a un árbol.',
      text:'Una nube llora junto a un árbol. Tiene frío.',
      question:'¿Quién llora?',options:['La nube','Alba','El unicornio'],correct:0},
    {id:'paraguas',title:'Bajo el paraguas',image:'04',alt:'Alba pone su paraguas sobre la nube.',
      text:'Alba deja de buscar. Pone su paraguas sobre la nube. La nube sonríe.',
      question:'¿Qué usa Alba?',options:['Una manta','Un gorro','Un paraguas'],correct:2},
    {id:'gota',title:'Una gota',image:'05',alt:'Una gota de la nube cae en el cuerno del unicornio.',
      text:'La nube sube al cielo. Una gota cae en el cuerno del unicornio.',
      question:'¿Dónde cae la gota?',options:['En un pie','En el cuerno','En una flor'],correct:1},
    {id:'sol',title:'Sale el sol',image:'06',alt:'La luz del sol toca la gota que hay en el cuerno.',
      text:'Sale el sol. Su luz toca la gota. La gota brilla de mil colores.',
      question:'¿Qué toca la gota?',options:['La luz del sol','Una hoja','El viento'],correct:0},
    {id:'colores',title:'Vuelven los colores',image:'07',alt:'Alba, el unicornio y la nube miran el arcoíris.',
      text:'Los colores suben de la gota al cielo. ¡Es un arcoíris nuevo!',
      question:'¿Qué hay ahora en el cielo?',options:['Una estrella','Un arcoíris','Un avión'],correct:1},
    {id:'juntos',title:'Los tres juntos',image:'08',alt:'Alba y su unicornio están sentados debajo del arcoíris con la nube.',
      text:'Alba se sienta con su unicornio. La nube baja para ver el arcoíris.',
      question:'¿Quién baja a ver el arcoíris?',options:['El sol','La luna','La nube'],correct:2}
  ]
};

export const witchStory={
  id:'bruja-arcoiris',screen:'bruja-arcoiris',kind:'illustrated',level:2,series:'mara',
  title:'Mara y los arcoíris escondidos',icon:'🦇',saveKey:'witchRainbowStory',
  description:'Una bruja borra los arcoíris. Su hija payasa y un pequeño murciélago le ayudan a devolverlos.',
  action:'Leer el cuento',artWidth:640,artHeight:427,
  artStyles:[{id:'carboncillo',label:'Carboncillo expresivo'}],
  readAloud:maraReadAloud,
  endTitle:'¡Arcoíris para todos!',endText:'Has leído los diez capítulos.',
  chapters:[
    {id:'lluvia',title:'Ya no llueve',image:'01',alt:'Una niña con traje de payasa y una bruja salen a pasear.',
      text:'Ya no llueve. Mara es una bruja. Su hija Lía es payasa.',
      question:'¿Cómo se llama la bruja?',options:['Lía','Mara','Ñico'],correct:1},
    {id:'risa',title:'Una risa',image:'02',alt:'Mara se vuelve hacia Lía, junto a un charco.',
      text:'Mara pisa un charco. Lía se ríe. Mara cree que Lía se ríe de ella.',
      question:'¿Quién cree que se ríen de ella?',options:['Lía','Mara','Las dos'],correct:1},
    {id:'capa',title:'Un mal rato',image:'03',alt:'Mara agita su capa bajo un cielo cada vez más oscuro.',
      text:'Mara se enfada. «Ya no quiero colores». Borra los arcoíris y los mete en su capa.',
      question:'¿Dónde mete Mara los arcoíris?',options:['En la capa','En el río','En la casa'],correct:0},
    {id:'busqueda',title:'La casa vacía',image:'04',alt:'Mara y Lía miran una pequeña casa en un árbol.',
      text:'El cielo se queda gris. Su murciélago Ñico no vuelve a casa. Las dos salen a buscarlo.',
      question:'¿A quién buscan Mara y Lía?',options:['A un sapo','A otra bruja','A Ñico'],correct:2},
    {id:'puente',title:'Algo brilla',image:'05',alt:'Lía y Mara se asoman a un puente de piedra.',
      text:'Lía mira el río desde el puente. Ve un punto rojo. Es el reflejo de su nariz.',
      question:'¿De qué color es el punto?',options:['Azul','Rojo','Verde'],correct:1},
    {id:'rocas',title:'Entre las rocas',image:'06',alt:'Las dos se asoman a unas rocas junto al agua.',
      text:'Mara oye un chillido entre las rocas. Allí está Ñico. Lía se agacha para verlo.',
      question:'¿Qué oye Mara?',options:['Una canción','Un golpe','Un chillido'],correct:2},
    {id:'secreto',title:'Lo que vio Lía',image:'07',alt:'Lía le cuenta algo a Mara mientras Ñico las mira.',
      text:'Lía tiene otra nariz roja. Se la puso a Ñico antes. Se reía de su baile.',
      question:'¿Por qué se reía Lía?',options:['Por el baile de Ñico','Por el charco','Por el sombrero'],correct:0},
    {id:'miedo',title:'Al otro lado',image:'08',alt:'Mara y Lía están en la orilla, frente a Ñico.',
      text:'Con tanta sombra, Ñico no ve el camino. Le da miedo volar. Mara abre su capa para ayudarlo.',
      question:'¿Qué le da miedo a Ñico?',options:['Bailar','Volar','Reír'],correct:1},
    {id:'luz',title:'El camino de luz',image:'09',artHeight:640,alt:'La orilla se llena de luz y de color.',
      text:'Los colores salen de la capa. Hacen un puente de luz sobre el agua. Ñico ya ve por dónde volar.',
      question:'¿Para qué le sirve el puente a Ñico?',options:['Para ver el camino','Para dormir','Para guardar su nariz'],correct:0},
    {id:'todos',title:'Hasta en los charcos',image:'10',artHeight:640,alt:'Mara, Lía y Ñico están juntos bajo un cielo de colores.',
      text:'Ñico vuela hasta Lía. Los tres se ríen. Mara pinta arcoíris hasta en los charcos.',
      question:'¿Hasta dónde llegan los arcoíris?',options:['Hasta las cuevas','Hasta los bolsillos','Hasta los charcos'],correct:2}
  ]
};

export const illustratedStories=[rainbowStory,drumStory,witchStory,islandStory,trainStory,pigStory,hoodStory,gardenStory,castleStory,skyStory,...ruloBooks,...maraBooks,compassStory,nestStory];
