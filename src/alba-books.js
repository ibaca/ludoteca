import {illustratedBook} from './illustrated-book.js';

export const gardenStory=illustratedBook({id:'alba-jardin',series:'alba',saveKey:'albaGardenStory',title:'Alba y el jardín secreto',icon:'🌙',description:'Una puerta pequeña, una jardinera diminuta y una flor que tarda en abrirse.',endTitle:'¡Una flor de noche!'},[
  ['puerta','La puerta pequeña','Alba y el unicornio se agachan frente a una puerta pequeña entre las hojas del muro.',
    'Alba ve una puerta pequeña. Se agacha con su unicornio. La puerta se abre.',
    '¿Qué hace Alba al ver la puerta?',['Se agacha','Da un salto','Sube al muro'],0,
    'Junto al palacio, el unicornio metió el hocico entre las hojas del muro. Asomaba una puerta no mucho mayor que una bota. Alba se agachó. La puerta se abrió sin que nadie llamara. Lo más raro vino después: por aquel hueco tan pequeño cabía hasta el unicornio. Pasaron los dos.',
    'Alba se agachó.'],
  ['bruna','La jardinera','La pequeña Bruna señala un capullo de plata cerrado ante Alba y el unicornio.',
    'Bruna es una jardinera muy pequeña. Les enseña una flor de plata. Aún está cerrada.',
    '¿Cómo está la flor?',['Abierta','Cerrada','Seca'],1,
    'De debajo de una hoja salió una jardinera con una regadera. Se llamaba Bruna y era tan pequeña que llevaba por gorro el sombrerito de una bellota. Bruna señaló la flor. Cerrada, parecía una cuchara de plata boca abajo. «Llevo días esperando a que se abra. ¿Y si le falta agua?».',
    'Bruna señaló la flor.'],
  ['riego','Un poco de agua','Bruna riega la tierra junto a la flor. Alba y el unicornio miran.',
    'Bruna riega la tierra. La flor no se abre. Alba mira sin tocarla.',
    '¿Quién riega la tierra?',['Alba','El unicornio','Bruna'],2,
    'Bruna inclinó la regadera. Las gotas cayeron en la tierra. Una se quedó en el borde de una hoja. Alba miró la flor. No pasó nada. Bruna iba a por más agua, pero la tierra estaba tan mojada que brillaba. Alba dio unas palmaditas en la hierba, a su lado. «¿Nos sentamos un poquito?».',
    'No pasó nada.'],
  ['espera','La visita','Al atardecer, una polilla clara vuela cerca de la flor cerrada.',
    'Se va el sol. Las dos se sientan junto a la flor. Llega una polilla.',
    '¿Qué llega cuando se va el sol?',['Una abeja','Una polilla','Una nube'],1,
    'El sol se escondió tras el muro y el jardín se puso violeta. Alba y Bruna se sentaron en la hierba. El unicornio dobló las patas y apoyó en ellas el hocico. Llegó una polilla. Dio una vuelta sobre la flor cerrada. Luego otra. Parecía que ella también estaba esperando algo.',
    'Llegó una polilla.'],
  ['flor','Sale la luna','Bajo la luna, la flor de plata se abre y una polilla se acerca.',
    'Sale la luna. La flor se abre al fin. Es una flor de noche.',
    '¿Cuándo se abre la flor?',['Al salir el sol','Al llover','Al salir la luna'],2,
    'La luna asomó por encima del muro. En la punta del tallo se movió algo. Alba se inclinó para ver mejor. La flor se abrió. La polilla se posó en un pétalo. Bruna miró la regadera y se echó a reír. «Y yo todo el día con la regadera en la mano».',
    'La flor se abrió.'],
  ['regreso','Hasta mañana','Alba y el unicornio saludan desde la puerta. Bruna se queda con la flor en el jardín.',
    'Alba y su unicornio vuelven por la puerta. Bruna se despide. La flor se queda en el jardín.',
    '¿Dónde se queda la flor?',['En el jardín','En el palacio','En una maceta'],0,
    'Por un momento, Alba pensó que le gustaría llevarse la flor. Pero la polilla seguía allí, en su pétalo, y Alba la dejó donde estaba. Bruna alzó una mano. «Mañana puedes venir antes», dijo. «O justo a tiempo», contestó Alba. El unicornio salió primero y la esperó al pie del muro.',
    'Bruna alzó una mano.']
]);

export const castleStory=illustratedBook({id:'alba-castillo',series:'alba',saveKey:'albaCastleStory',title:'Alba y el castillo al revés',icon:'🐉',description:'La tarta está lista, pero las puertas llevan a sitios que no tocan.',endTitle:'¡A merendar!'},[
  ['tarta','La tarta','Alba, el unicornio y Pipo ponen una tarta de fresas sobre una bandeja.',
    'Pipo es un dragón cocinero. Alba y su unicornio le ayudan con la tarta. La ponen en una bandeja.',
    '¿Dónde ponen la tarta?',['En el horno','En una caja','En una bandeja'],2,
    "Pipo puso la última fresa en la tarta. El unicornio estiró el cuello.\n\n«Esa no es para ahora», dijo Pipo, y el unicornio retiró el hocico. La tarta estaba lista. Faltaba llevarla a la fiesta. Alba señaló las dos puertas de la cocina: «Por la azul, al salón. Por la roja, a por el mantel».",
    'La tarta estaba lista.'],
  ['estornudo','¡Achís!','Pipo estornuda cerca del cuenco de harina, y las motas pasan de un pomo al otro.',
    'Pipo huele la harina. Le pica la nariz y estornuda. El polvo va de un pomo a otro.',
    '¿Qué hace Pipo?',['Estornuda','Canta','Se ríe'],0,
    "Pipo acercó el hocico al cuenco de harina. Le picó la nariz. Probó a aguantar la respiración. No le sirvió de nada.\n\n«¡Achís!»\n\nLa harina saltó del cuenco al pomo rojo y del pomo rojo al azul. Las puertas dieron un golpecito, como si alguien hubiera llamado a las dos a la vez.",
    'Le picó la nariz.'],
  ['tejado','Al otro lado','Alba abre la puerta roja de la cocina: al otro lado se ve una terraza en el tejado.',
    'Alba abre la puerta roja. Busca la despensa. ¡Al otro lado está el tejado!',
    '¿Qué ve Alba tras la puerta roja?',['Un río','El tejado','El salón'],1,
    "Alba abrió la puerta roja y estiró la mano para coger el mantel. En vez de tocar la tela, le dio el sol en los dedos. Delante tenía una sombrilla. Detrás de la sombrilla se veían las torres. Allí estaba el tejado.\n\n«Pipo, ¿desde cuándo hay una sombrilla en la despensa?»",
    'Allí estaba el tejado.'],
  ['pista','Las motas','Pipo tapa el cuenco con un paño y Alba señala las motas entre los pomos.',
    'Pipo tapa la harina con un paño. Alba mira el polvo entre los pomos. Ya tiene una idea.',
    '¿Con qué tapa Pipo la harina?',['Con un paño','Con una tapa roja','Con un plato'],0,
    "A Pipo le volvió a picar la nariz. Pipo cogió un paño. Esta vez tapó el cuenco antes de que saliera más harina.\n\nAlba empujó la puerta roja. La harina escapó hacia la azul. El unicornio empujó la azul y la harina volvió a la roja. Alba siguió aquel viaje de un pomo al otro. «¿Y si cerramos las dos a la vez?»",
    'Pipo cogió un paño.'],
  ['puertas','A la vez','Alba empuja la puerta roja y el unicornio cierra la azul, con Pipo al lado.',
    'Alba y el unicornio cierran las dos puertas a la vez. El polvo cae. La azul da al salón.',
    '¿Qué hay tras la puerta azul ahora?',['El tejado','La despensa','El salón'],2,
    "Alba se puso junto a la puerta roja. El unicornio, junto a la azul. Pipo levantó una pata para dar la señal.\n\n«Una… dos… ¡y tres!»\n\nLas dos puertas se cerraron. La harina no tuvo adónde saltar y cayó al suelo. Alba abrió la azul despacito. Al otro lado colgaban los banderines del salón.",
    'Las dos puertas se cerraron.'],
  ['fiesta','La merienda','Los tres amigos meriendan tarta en una sala con banderines.',
    'Los tres llevan la tarta al salón. Pipo corta tres trozos. ¡Ya pueden merendar!',
    '¿Cuántos trozos corta Pipo?',['Uno','Tres','Cinco'],1,
    "Pipo llevó la tarta al salón. Sirvió tres trozos. Puso la fresa más grande en el plato del unicornio.\n\nEntonces movió el hocico. Alba miró a la puerta roja. El unicornio miró a la azul. Pero Pipo soltó una carcajada. «Esa fresa sí es para ahora», dijo.",
    'Sirvió tres trozos.']
]);

export const gardenBackground={
  purpose:'Alba descubre cuándo conviene dejar de intentar cambiar algo y observar. Bruna aprende a sentarse al lado de una tarea en vez de ocupar siempre las manos.',
  world:'Una puerta baja se abre al agacharse y deja un arco amplio desde el interior. El jardín linda con el palacio y una flor plateada se abre de noche.',
  depth:'La flor no está enferma: está a su hora. La tierra mojada le da a Alba una pista para no añadir otra regadera.\n\nLa polilla aparece antes de la flor abierta. No se la presenta como quien provoca el cambio: sabe esperar porque vive de noche.',
  cast:[['Alba y su unicornio','Observan con calma sin tocar la flor.'],['Bruna','Jardinera diminuta. Al principio cree que falta agua y se sorprende con lo que pasa al esperar.']],
  before:'Bruna ha cuidado la flor durante varios días sin verla abrir.',
  beats:['Los dos amigos encuentran la puerta.','Bruna les enseña la flor y la riega.','Al anochecer llega la polilla y la flor se abre con la luna.'],
  after:'Alba y su unicornio regresan. Bruna deja la flor en su sitio.',
  art:'Mantener el gorro de bellota, el capullo plateado, la misma polilla y el cambio gradual de luz. La flor nunca se corta.',
  talk:'¿Qué vio Alba que le indicó que no hacía falta más agua? ¿Qué habría pasado si se hubiesen marchado antes?'
};
export const castleBackground={
  purpose:'Un contratiempo cómico permite que alguien pida ayuda sin sentirse culpable. La solución usa una cosa que sabe hacer cada amigo.',
  world:'En el palacio, la puerta roja lleva a la despensa y la azul al salón. La harina del estornudo mezcla los destinos mientras sus motas enlazan los dos pomos. Al cerrarlas juntas, las motas se sueltan.',
  depth:'Pipo teme volver a estornudar y por eso tapa el cuenco. Alba no intenta arreglar una puerta por su cuenta: el unicornio está en el otro extremo y su acción es igual de necesaria.\n\nLa tarta funciona como hilo conductor. Se queda a salvo cuando la puerta abre al tejado, está en la mesa durante la solución y al final los tres la comparten.',
  cast:[['Alba y el unicornio','Observan las puertas y se reparten el cierre.'],['Pipo','Cocinero y dragón pequeño. Le da vergüenza el estornudo pero sigue ayudando.']],
  before:'En la cocina hay una tarta de fresas para la fiesta.',
  beats:['Pipo estornuda y las motas mezclan las puertas.','La despensa lleva al tejado; los amigos siguen la pista hasta los pomos.','Tapan la harina, cierran las dos puertas juntas y recuperan el salón.'],
  after:'El mismo reparto que arregló la cocina se sienta a compartir la tarta.',
  art:'Mismos dos colores de puertas, misma tarta y dragón verde menta con delantal claro. El tejado es una terraza segura.',
  talk:'¿Cómo supieron qué dos puertas tenían que cerrar? ¿Quién ayudó y de qué manera?'
};

export {skyStory,skyBackground} from './alba-sky-story.js';
