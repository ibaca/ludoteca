import {gardenBackground,castleBackground,skyBackground} from './alba-books.js';
import {ruloBackgrounds} from './rulo-books.js';
import {compassBackground,nestBackground} from './teo-books.js';
import {maraBackgrounds} from './mara-books.js';
import {trainBackground} from './train-story.js';
import {pigBackground,hoodBackground} from './traditional-stories.js';
import {islandBackground} from './island-story.js';

// Canon compartido por lectores y mapa. La versión breve de Elfos usa la misma ficha.
export const storyBackgrounds={
  ...ruloBackgrounds,
  ...maraBackgrounds,
  'teo-brujula':compassBackground,
  'teo-nidos':nestBackground,
  'alba-jardin':gardenBackground,
  'alba-castillo':castleBackground,
  'alba-cielo':skyBackground,
  'tren-paraguas':trainBackground,
  'tres-cerditos':pigBackground,
  caperucita:hoodBackground,
  'isla-huellas':islandBackground,
  'bruja-arcoiris':{
    depth:'Al principio del paseo hay dos escenas a la vez en la misma calle: Mara siente el agua entrar en las botas y Lía mira a Ñico. Mara oye la risa, pero no ve a qué está mirando su hija. De ahí sale una regla para contar el cuento: no mostrar qué mira Lía hasta que ella lo cuente. La broma de sacar la lengua se repite en las rocas: Mara ve esta vez lo mismo que Lía y entiende su risa.\n\nLa capa puede esconder lo que Mara no quiere ver, pero no puede deshacer ni el chapuzón ni el susto de Ñico. Para iluminar la orilla tiene que abrirla ella misma. En el charco final sigue habiendo agua, y Mara ya no intenta esquivarla.',
    purpose:'¿Cómo sabemos de qué se ríe otra persona? Mara pasa de la vergüenza al enfado porque cree saberlo. Cuando escucha a Lía, puede reparar lo que hizo. El último charco muestra el cambio: al principio quiere evitarlo; al final se acerca aunque pueda mojarse.',
    world:'El pueblo queda entre una ladera y un río. Desde la calle mojada se baja al árbol de Ñico, al puente de piedra y a la orilla rocosa. Mara recoge los arcoíris en el forro de su capa sin destruirlos. Al abrirla, los colores dan luz: el puente de luz guía a Ñico, pero no se pisa.',
    cast:[
      ['Mara','Madre de Lía. Quería saltar el charco y sintió vergüenza al caer. Deja de dar por hecho lo que piensa su hija y usa para ayudar la misma magia con la que oscureció el cielo.'],
      ['Lía','Niña payasa. Lleva una nariz roja y guarda otra, pequeñita, para compartir con Ñico. Ante el susto sigue buscando y cuenta lo que vio, sin dejar de ser juguetona.'],
      ['Ñico','Murciélago y compañero de casa. Imita la mueca de Lía. Se esconde al oír un trueno y, desde las rocas, no se atreve a volar sin ver dónde aterrizar.']
    ],
    before:'Tras la lluvia, Lía guarda en el bolsillo una nariz de payaso para Ñico. Mara pisa el charco justo cuando Ñico le devuelve a Lía una mueca. Solo Lía ve la mueca y ve a Ñico volar hacia el río.',
    beats:[
      'Mara se moja, cree que Lía se ríe de ella y esconde los arcoíris. El cielo se oscurece y un trueno asusta a Ñico.',
      'Ñico no vuelve a su casita. Lía lo había visto volar hacia el río y, desde el puente, oye un llanto que las guía hasta las rocas.',
      'Lía le saca la lengua a Ñico para animarlo. Él le devuelve la mueca y Lía vuelve a reírse. Mara entiende lo que pasó y le pide perdón.',
      'Mara abre la capa para iluminar la ruta. Ñico cruza volando y Lía le pone la nariz de payaso. Al volver, Mara se acerca al charco.'
    ],
    after:'Los tres regresan juntos. En otro cuento Lía puede seguir haciendo bromas; Mara puede preguntar de qué se ríe antes de sacar conclusiones.',
    art:'Ñico no aparece hasta las rocas y solo lleva la nariz roja tras cruzar el río. Lía pide silencio en el puente, sin reflejos que hagan de pista. El cielo se oscurece con el trueno y los colores vuelven al abrirse la capa. El carboncillo expresivo es el estilo de esta serie. Los estudios en acuarela quedan como referencia de otra colección. Sin emojis dentro del dibujo.',
    talk:'¿Qué oyó Mara? ¿Qué pensó que significaba? ¿En qué momento supo lo que de verdad había visto Lía?'
  },
  arcoiris:{
    depth:'Alba sale a buscar algo para mirar. Lo primero que le devuelve la mirada es la nube. Tan cerca del suelo, la nube puede llorar junto a un árbol y aceptar el mismo paraguas que llevaría cualquiera bajo la lluvia. Alba no sabe que de aquel encuentro saldrá un arcoíris; esa ignorancia importa. Si el paraguas se usara como una llave para conseguir colores, perderíamos su decisión más curiosa.\n\nEl cuerno no fabrica el arcoíris por su cuenta: sostiene la gota hasta que llega el sol. La nube vuelve a bajar al final porque ahora tiene con quién mirar. El primer arcoíris era algo que contemplaba Alba; el segundo les pertenece a los tres.',
    purpose:'¿Y si a mitad de una búsqueda alguien necesita ayuda? Alba deja el arcoíris para más tarde y se acerca a la nube. El gesto hace avanzar la historia; no es una pausa para explicar una moraleja.',
    world:'Después de la lluvia quedan un charco y una nube baja. En este mundo una nube puede tener frío, y la luz en una gota sobre el cuerno del unicornio puede crear un arcoíris.',
    cast:[['Alba','Princesa que busca un arcoíris. Puede cambiar de plan al ver llorar a alguien.'],['El unicornio','Compañero de Alba. Su cuerno recoge la gota.'],['La nube','Llora y tiene frío. Después de recibir ayuda, sube y más tarde vuelve para mirar con los otros.']],
    before:'Llueve tanto que el arcoíris desaparece. Alba y el unicornio salen a buscarlo.',
    beats:['Alba y el unicornio saltan un charco y ven a la nube llorar.','Alba deja la búsqueda un momento y pone su paraguas sobre la nube.','La nube sube, deja una gota en el cuerno y el sol hace que de ella salga un arcoíris nuevo.'],
    after:'Los tres se quedan juntos bajo el arcoíris.',
    art:'Conservar la secuencia nube, gota, cuerno y sol. El efecto es una regla fantástica del cuento, no una explicación de óptica.',
    talk:'¿Por qué paró Alba antes de encontrar lo que buscaba?'
  },
  'tambor-perdido':{
    depth:'El baile se prepara en la plaza, donde se oye bien a quien toca y todo el mundo puede verlo. El tronco hueco es justo lo contrario: protege al robot pequeño de las miradas, pero en el sendero sus golpes, sin rostro ni explicación, asustan a Rulo. En la ida, «Un paso, dos pasos» sirve para seguir andando pese al susto. En la vuelta, la misma frase ya lleva el ritmo de tres.\n\nLa invitación de Rulo importa porque no exige que al músico se le pase la vergüenza para entrar en la plaza. Allí el pequeño lleva el tambor, Rulo marca el compás con los pies y Luma baila. Cada cual hace algo distinto.',
    purpose:'El mismo ruido puede dar miedo a quien lo oye y ser un ensayo para quien lo hace. Tocar acompañado le permite al robot pequeño participar.',
    world:'La plaza iluminada y el bosque oscuro están unidos por un sendero. El sonido del tambor se oye desde la plaza, pero su origen no se descubre hasta mirar dentro del tronco.',
    cast:[['Rulo','Robot que recupera el tambor. Se sobresalta, sigue y le propone al otro robot tocar juntos.'],['Luma','Unicornio que levanta la rama y empieza el baile.'],['El robot pequeño','Tomó prestado el tambor para ensayar. Le da vergüenza tocar delante de todos.']],
    before:'Hay baile esa noche y el tambor no está en su sitio. Rulo y Luma quieren llevarlo a la plaza.',
    beats:['El golpe del tambor lleva a los dos al bosque. Luma levanta una rama para que pase Rulo.','En el tronco no se esconde un monstruo, sino el robot que practica.','Vuelven juntos al son de «Un paso, dos pasos». El robot toca con Rulo y todos imitan a Luma.'],
    after:'El músico ya tiene con quién tocar.',
    art:'La plaza se reconoce por sus faroles; no mostrar al músico antes del tronco. Mantener el estribillo como apoyo lector, sin convertirlo en una pista sobre quién toca.',
    talk:'¿Qué cambió para el robot cuando Rulo dijo que podían tocar juntos?'
  },
  'bosque-cancion':{
    depth:'La noche del bosque tiene un orden conocido: la luna empieza y el agua, las alas y las hojas se le suman. Por eso el silencio se siente raro incluso antes de que Púa vea la campana. Dentro de la cueva, la canción guardada le da a Miga la sensación de que su casa no está vacía; la fuerza del gigante no le sirve para eso. Púa se sienta a su lado antes de proponer nada.\n\nEl final no exige que Miga abandone su casa ni que deje de sentir miedo. Cambia la distancia entre la cueva y la fiesta: con la puerta abierta, su voz pequeña puede tener un sitio en el coro.',
    purpose:'Miga toma una mala decisión para aliviar un miedo real. Púa encuentra una forma de ayudar que permite recuperar la canción sin dejar a Miga solo.',
    world:'Cada noche la luna da la primera nota y el bosque responde. Las voces se pueden guardar en un tarro. El hilo azul de una campana señala el camino al río, desde donde una rana ayuda a cruzar.',
    cast:[['Púa','Erizo que quiere saber por qué todos han callado. Se sienta con Miga y propone llevar el coro a la puerta.'],['Miga','Gigante con miedo a la oscuridad. Guarda el canto para tener compañía y luego decide soltarlo.'],['La rana y la luna','La rana ayuda a cruzar con su paraguas; la luna recoge la canción cuando vuelve al bosque.']],
    before:'Miga ya ha guardado la canción cuando Púa sale. El silencio es la primera señal, no el inicio de la causa.',
    beats:['Púa encuentra la campana y sigue el hilo azul; la rana le ayuda a llegar a la cueva.','Miga revela por qué guardó la canción. Púa propone cantar juntos a la entrada.','Miga abre el tarro, la luna encuentra la nota y vuelve el canto.'],
    after:'La canción se oye desde la puerta abierta de la cueva. Miga no tiene que encerrarla de nuevo.',
    art:'Hilo azul para orientar, tarro para mostrar el motivo, coro para resolver. Los turnos cortos y largos forman una única escena y no se contradicen.',
    talk:'¿Por qué Miga quería guardar la canción? ¿Cómo pudo escucharla sin quedársela?'
  },
  elfos:{
    depth:'Los elfos preparan una desaparición hecha con cosas de todos los días. Un calcetín sirve de sobre, los cojines de escondite y unas mandarinas pueden señalar una taza. El juego funciona porque las pistas están al alcance de quien mire bien, sin conocer magia ni adivinar lo que pensaron los elfos. Los primeros indicios permiten elegir dónde empezar; el dibujo del árbol permite reconocer el punto en que los caminos se juntan.\n\nHay que conservar la diferencia entre saber adónde mirar y saber a quién se va a encontrar. Primero habla el rastro de algodón; solo luego se mueve la cesta. El gorro que queda junto a la cama es la manera de sumarse a la próxima broma.',
    purpose:'Una travesura se vuelve un juego compartido cuando quien busca aprende a seguir y relacionar las pistas.',
    world:'Es Navidad. Las pistas de papel salen de la mesa y recorren el salón o la cocina. Los dos caminos llegan al árbol y de ahí a la cesta de bufandas.',
    cast:[['Quien busca','Elige por dónde mirar, encuentra el dibujo del árbol y sigue el rastro.'],['Los dos elfos','Preparan la búsqueda y se esconden con gorros de papel.'],['Quien acompaña','Señala la cesta en el tramo final.']],
    before:'Los elfos dejan su estante, un calcetín rojo y dos flechas. La versión breve y la original comparten la misma travesura.',
    beats:['Salón: oso con calcetín, nota, sofá y cojines. Cocina: mandarinas con ojos, taza azul y nota.','Los dos caminos aportan el dibujo de un árbol. Las huellas de algodón bajo el árbol llevan a la cesta.','En la cesta esperan los elfos con gorros de papel.'],
    after:'Dejan abierta la posibilidad de otra travesura y reciben un gorro nuevo.',
    art:'En cada camino mostrar solo las pistas que ya se han encontrado. No revelar la cesta antes de las huellas.',
    talk:'¿Qué pista habría sido la misma aunque hubieras elegido el otro camino?'
  },
  lantern:{
    depth:'Sin el farol, el pueblo conserva los sitios de siempre pero pierde la luz con la que esperaba celebrar la fiesta. Quien sale a buscarlo conoce el río y el huerto; sin embargo, cada ruta obliga a mirar de otra manera: seguir algo que se mueve o leer lo que quedó marcado en tierra. El pato y el gato no necesitan saber nada de la fiesta. El cuento no atribuye la desaparición a ninguno.\n\nEl taller une los caminos porque allí importa el estado del farol, no quién acertó por dónde buscar. Después hay dos usos distintos para la misma luz: una señal que alcanza las casas desde el molino, o algo cercano con lo que jugar en la pared de la plaza.',
    purpose:'Encontrar el farol es solo una parte del trabajo. Reparar la luz es un esfuerzo común; decidir dónde ponerla cambia la fiesta.',
    world:'Plaza, río, huerto, taller y molino pertenecen al mismo pueblo. La luz del molino llega lejos; en la plaza las manos pueden proyectar sombras.',
    cast:[['Quien busca','Encuentra el farol por una de dos rutas y elige su destino.'],['Quienes ayudan en el taller','Abren la puerta, limpian el cristal y ponen una mecha seca.'],['Los vecinos','Disfrutan de uno de los dos finales.']],
    before:'Empieza la fiesta y falta el farol grande. El cuento no explica quién lo movió.',
    beats:['Río: un pato y una cinta llevan al puente; la mecha está mojada. Huerto: unas huellas llevan a la caseta; el cristal tiene barro.','En el taller se limpia el cristal, se pone una mecha seca y vuelve la luz.','El molino permite que lo vea todo el pueblo. En la plaza, la luz permite hacer un teatro de sombras.'],
    after:'La fiesta se celebra de una manera distinta según dónde termine el farol.',
    art:'La cinta pertenece a la ruta del río y el barro a la del huerto. No dibujar los dos finales como si ocurrieran en la misma partida.',
    talk:'¿Por qué iluminar desde el molino y jugar con sombras en la plaza son dos finales distintos?'
  },
  pizza:{
    depth:'En el puesto de la fiesta hay decisiones que están en manos de quien prepara la pizza y otras que no. Puede elegir la forma y el ingrediente de la pizza, pero necesita seguir un orden y esperar fuera mientras una persona mayor se ocupa del horno. Dejar el borde sin tomate introduce una idea que vuelve al final: no es lo mismo pensar solo en cómo queda la masa que imaginar cómo van a cogerla quienes se sienten a la mesa.\n\nLa demora del amigo no exige una nueva peripecia; basta con que todavía falte alguien. Se cuenta con él al elegir el ingrediente y se aparta su trozo en un plato cuando la pizza está hecha.',
    purpose:'Seguir una receta tiene un motivo: compartirla con alguien. Guardar un trozo es la acción que cierra ese motivo.',
    world:'Hay un puesto, una mesa y un horno en la fiesta del pueblo. La forma y el ingrediente cambian según la elección, pero los pasos de la receta tienen orden.',
    cast:[['Quien cocina','Prepara la pizza para sus amigos y reserva un trozo.'],['Quien llega tarde','Es la persona para la que queda un plato.'],['La persona adulta','Se encarga del horno caliente.']],
    before:'Quien cocina abre el puesto y decide qué pizza hará.',
    beats:['Dar forma a la masa y poner tomate sin cubrir el borde.','Poner queso y luego el ingrediente elegido. Una persona adulta mete la pizza en el horno.','Cuando sale, se reserva un plato antes de llamar a los amigos.'],
    after:'Quien llega más tarde encuentra su trozo.',
    art:'Mantener la forma y el ingrediente elegidos en todas las escenas posteriores; no adelantar los pasos ni mostrar al niño usando el horno.',
    talk:'¿Por qué se puso un trozo aparte antes de llamar a los demás?'
  }
};
export const storyBackground=entry=>storyBackgrounds[entry.family??entry.id];
