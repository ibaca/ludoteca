import {illustratedBook} from './illustrated-book.js';

const echoStory=illustratedBook({
  id:'mara-eco',series:'mara',saveKey:'maraEchoStory',title:'El eco que no volvía',icon:'🦇',
  description:'Lía llama a una pared de roca. Para oír la respuesta, los tres tendrán que dejar un hueco.',endTitle:'¡Ya se oye el eco!'
},[
  ['valle','La llamada','Lía llama hacia la pared de roca entre Mara y Ñico.',
    'Lía llega al valle con Mara y Ñico. Lía dice «hola» a la roca. No oye el eco.',
    '¿Qué dice Lía?',['Hola','Adiós','Gracias'],0,
    'En el valle, el río corría al pie de una pared de roca. Lía conocía aquella pared: si le hablabas, te devolvía lo que acababas de decir. Se puso una mano junto a la boca. Dijo hola. Aguantó un poquito la respiración. Oyó el agua y las botas de Mara en las piedras. ¿Dónde estaba su segundo hola?',
    'Dijo hola.'],
  ['dos','Dos voces','Madre e hija llaman a la vez hacia la pared de roca.',
    'Mara dice «hola» y Lía vuelve a llamar. Las dos hablan a la vez. No oyen nada claro.',
    '¿Quién habla a la vez que Lía?',['Ñico','Mara','Nadie'],1,
    '«A lo mejor no te ha oído», dijo Mara. Tomó aire y gritó: «¡Hola!». Pero Lía gritó justo a la vez. Las voces se juntaron. Mara volvió a probar. Lía también. Cada vez que una paraba, empezaba la otra. Al final casi no se oían ni entre ellas. Ñico las miraba: primero a una, luego a la otra.',
    'Las voces se juntaron.'],
  ['oreja','Una oreja','Ñico cuelga de una rama e inclina una oreja hacia el valle.',
    'Ñico se cuelga de una rama. Mueve una oreja. Lía lo ve y levanta la mano.',
    '¿Qué mueve Ñico?',['Una oreja','Una pata','La cola'],0,
    'Ñico se colgó boca abajo de una rama. Volvió una oreja hacia la pared y la otra hacia el río. Lía levantó la mano. Mara ya tenía la boca abierta para llamar otra vez, pero vio a Ñico tan quieto que se quedó con el hola dentro. Lía se llevó un dedo a los labios.',
    'Lía levantó la mano.'],
  ['agua','Un rato en calma','Los tres se quedan quietos junto al agua y Lía señala el río.',
    'Los tres se quedan en calma. Nadie habla. Ahora Lía oye el agua del río.',
    '¿Qué oye Lía cuando nadie habla?',['Un tambor','El agua','Un coche'],1,
    'Lía escogió una piedra plana y Mara se sentó a su lado. Ñico no se movió. Nadie habló. Primero se oyó una hoja que raspaba el suelo. Después, el agua. El río llevaba allí todo el rato. Lía lo señaló y Mara dijo que sí con la cabeza.',
    'Nadie habló.'],
  ['turno','Un hola solo','Lía llama una sola vez mientras Mara y Ñico escuchan desde las rocas.',
    'Lía dice «hola» una vez. Mara y Ñico esperan en silencio. De la roca vuelve otro «hola».',
    '¿Qué vuelve de la roca?',['Un hola','Una hoja','Un chorro de agua'],0,
    'Lía se puso la mano junto a la boca. «Hola», dijo. Solo una vez. Mara dejó quietas las manos sobre las rodillas. Una hoja pasó junto a sus botas. Lía estuvo a punto de preguntar si ya podían hablar. Y entonces, desde la pared de enfrente, volvió un «hola» más bajito. Lía sonrió.',
    'Lía sonrió.'],
  ['pip','Ahora Ñico','Ñico aletea cerca de la pared y Mara y Lía se quedan escuchando.',
    'Ahora le toca a Ñico. Hace «pip» y los tres esperan. La pared dice «pip» también.',
    '¿Qué sonido hace Ñico?',['Pum','Pip','Miau'],1,
    'Ñico abrió las alas. Le tocaba a él. «Pip». Mara y Lía esperaron, sin mover un pie. El sonido volvió un instante después. «Pip», dijo la pared. Ñico dio una vuelta en el aire y a Mara se le escapó una risita. Pero se le escapó después del pip.',
    'El sonido volvió un instante después.']
]);

const capeStory=illustratedBook({
  id:'mara-capa',series:'mara',saveKey:'maraCapeStory',title:'La capa al revés',icon:'☔',
  description:'Mara le presta su capa a Lía para jugar. Cuando llueve, a Lía se le ocurre otro uso.',endTitle:'¡Un techo de colores!'
},[
  ['prenda','¿Me la prestas?','Mara presta su capa a Lía y se ve su forro de color.',
    'Lía quiere dar una vuelta con la capa de Mara. Mara se la presta. Dentro tiene muchos colores.',
    '¿Qué le presta Mara a Lía?',['Un sombrero','Una capa','Una caja'],1,
    'Bajo el árbol, Lía ya había ensayado su vuelta. Le faltaba algo que volara detrás de ella. «Mara, ¿me dejas tu capa?». Mara se la quitó de los hombros y se la tendió. Por fuera era tan oscura como la sombra del árbol. Lía la abrió. Dentro tenía todos sus colores.',
    'Dentro tenía todos sus colores.'],
  ['reves','Colores por fuera','Lía gira con el forro de la capa hacia fuera; el borde le llega a la hierba.',
    'Lía pone la capa al revés. Se ven los colores por fuera. Da una vuelta, pero la capa arrastra.',
    '¿Dónde quedan los colores?',['Por dentro','En el suelo','Por fuera'],2,
    'Lía se puso la capa del revés. Así, cuando diera la vuelta, todos podrían ver los colores. La capa rozó la hierba. Lía dio un paso corto para no pisarla. Luego dio otro, aún más corto. Su gran vuelta de payasa iba tan despacio que a Mara le dio la risa. «¡Ese baile dura hasta mañana!», bromeó.',
    'La capa rozó la hierba.'],
  ['llueve','Primeras gotas','Empieza a llover y Ñico se acurruca contra el tronco.',
    'Caen unas gotas de lluvia. Ñico se pega al árbol. Lía deja de bailar y lo mira.',
    '¿Adónde va Ñico cuando llueve?',['Junto al árbol','En el río','Bajo una mesa'],0,
    'Una gota cayó en la nariz roja de Lía. Ella paró. Ñico se había pegado al tronco con las alas recogidas. Una gota pasó de una hoja a otra y le cayó al lado. Lía miró a Ñico, luego miró la capa que arrastraba. Se le ocurrió qué hacer con tanta tela.',
    'Ella paró.'],
  ['techo','El techo','Mara y Lía sujetan la capa abierta como techo sobre Ñico.',
    'Lía se quita la capa. Ella y Mara toman una punta cada una. Hacen un techo para Ñico.',
    '¿Para quién hacen el techo?',['Para un sapo','Para Ñico','Para el árbol'],1,
    '«Coge esa punta, Mara». Lía se quitó la capa y levantó el otro extremo con las dos manos. Mara estiró los brazos. Los colores quedaron mirando al cielo. Debajo cabía Ñico. Lía se agachó para verlo. No había terminado su vuelta, pero debajo de aquel techo ocurría algo que quería ver de cerca.',
    'Debajo cabía Ñico.'],
  ['charco','Una tira de color','Unas gotas caen junto al techo de tela y su color se refleja en un charco.',
    'Las gotas caen por el borde. Ñico no se moja. Hay una tira de color en el charco.',
    '¿Qué se ve en el charco?',['Una tira de color','Una piedra roja','El sombrero de Mara'],0,
    'Las gotas corrían por la tela y caían desde el borde. En el charco se veía una tira de los mismos colores. Con cada gota, la tira temblaba y volvía a verse entera. Ñico sacó la punta de un ala y la recogió. Debajo del techo seguía seco.',
    'Debajo del techo seguía seco.'],
  ['rama','Sale el sol','La capa se seca en una rama baja mientras Ñico vuela y las dos miran.',
    'Para de llover. Mara y Lía dejan secar la capa en una rama baja. Ñico sale a volar.',
    '¿Dónde dejan secar la capa?',['En una roca','En una rama','En el suelo'],1,
    'Cuando escampó, Mara y Lía colgaron la capa de una rama baja. La dejaron al aire. Aún caía alguna gota del borde. Ñico voló hacia ellas y fue esquivando las gotas: una vuelta por aquí, otra por allá. Al final sí hubo baile. Solo que no lo bailó Lía. Ella le marcó el ritmo con los pies.',
    'La dejaron al aire.']
]);
export const maraBooks=[echoStory,capeStory];

export const maraBackgrounds={
  'mara-eco':{
    purpose:'Dejar un silencio puede costar más que volver a llamar. Los tres descubren que se puede participar también escuchando el turno de otro.',
    world:'El río del pueblo pasa al pie de una pared que devuelve sonidos con un pequeño retraso. El eco sigue ahí; las llamadas seguidas lo tapan. Los personajes se quedan en tierra firme.',
    depth:'Las dos hablan a la vez por ganas de hacer que el juego funcione. Ñico no llega con una respuesta explicada: lo que hace con la oreja le da a Lía la idea de probar de otra manera.\n\nEl agua siempre sonaba. Cuando lo notan, el lector puede entender por qué una voz aún más pequeña que la de Mara vuelve desde la roca. El turno final es de Ñico, no otra prueba de Lía.',
    cast:[['Lía','Quiere jugar al eco y descubre cómo dejarle un hueco.'],['Mara','Prueba a llamar más alto y después hace sitio al silencio.'],['Ñico','Escucha primero y termina el juego con un solo pip.']],
    before:'Lía conoce la pared de eco del valle y quiere jugar allí con los dos.',
    beats:['Lía llama sin distinguir la respuesta; las dos voces se pisan.','Ñico escucha. Al callarse todos, aparece el sonido del río.','Lía llama una vez y deja tiempo. Ñico prueba cuando llega su turno.'],
    after:'Los tres saben esperar el sonido que se queda un poco atrás.',
    art:'Misma pared y mismo río en toda la secuencia. No dibujar el eco como criatura o palabra. Las miradas y los gestos hacen visibles los turnos.',
    talk:'¿Qué podían oír cuando pararon de hablar? ¿Cómo haríais para oír el pip más pequeño?'
  },
  'mara-capa':{
    purpose:'Lía cambia de plan al ver a quién le hace falta la capa. Mara no le dicta su uso: le sostiene un extremo y deja que lleve la idea a cabo.',
    world:'Las dos están en un claro de la ladera del pueblo. La capa conserva su exterior oscuro y el forro de color. Al darle la vuelta no se borra el cielo ni se invoca otro arcoíris.',
    depth:'El largo de la capa estorba al principio, pero es lo que permite cubrir un espacio útil cuando la sostienen entre las dos. Los colores por fuera se ven en el charco: el reflejo no es magia nueva.\n\nEl baile no se cancela para siempre. Cambia quién lo hace. Ñico, ya seco y sin lluvia, vuela alrededor de las gotas que quedan.',
    cast:[['Lía','Al principio solo piensa en girar. Con la capa al revés inventa una forma de ayudar.'],['Mara','Presta la capa y colabora sin dirigir el juego.'],['Ñico','Busca refugio con las primeras gotas y vuelve a volar al escampar.']],
    before:'Lía ensaya un baile al pie de un árbol y pide prestada la capa.',
    beats:['Lía lleva los colores por fuera. La capa es demasiado larga para su baile.','Llueve; las dos usan la capa como techo para Ñico.','Al escampar dejan secar la capa y Ñico termina con su propio baile.'],
    after:'La capa sigue siendo de Mara. Lía sabe que puede pedirla otra vez y probar una idea distinta.',
    art:'Mantener el color en el forro, por fuera cuando la capa va del revés. Mara no debe llevar otra capa mientras Lía la usa. Sin texto ni emojis en el dibujo.',
    talk:'¿Cuándo dejó de estorbar el largo de la capa? ¿Qué acostumbráis a usar de otra manera en casa?'
  }
};
