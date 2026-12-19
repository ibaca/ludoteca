import {pairChallenge,positionChallenge} from './speed-content.js';

const oldSpatial=[
  ['pelota-abajo','Pelota abajo, caja arriba.','pelota','globo','caja',false],
  ['regalo-arriba','Regalo arriba, caja abajo.','regalo','libro','caja',true],
  ['flor-abajo','Flor abajo, libro arriba.','flor','fresa','libro',false],
  ['dado-arriba','Dado arriba, caja abajo.','dado','llave','caja',true],
  ['llave-abajo','Llave abajo, caja arriba.','llave','dado','caja',false],
  ['pera-arriba','Pera arriba, libro abajo.','pera','manzana','libro',true],
  ['pelota-caja','La pelota está debajo de la caja.','pelota','globo','caja',false],
  ['globo-libro','El globo está encima del libro.','globo','pato','libro',true],
  ['dado-silla','El dado está debajo de la silla.','dado','llave','silla',false],
  ['mariposa-caja','La mariposa vuela encima de la caja.','mariposa','pato','caja',true],
  ['caracol-paraguas','El caracol está debajo del paraguas.','caracol','mariposa','paraguas',false],
  ['mariposa-flor','La mariposa vuela encima de la flor.','mariposa','caracol','flor',true],
  ['llave-silla','La llave está debajo de la silla.','llave','dado','silla',false],
  ['rana-libro','La rana está encima del libro.','rana','gato','libro',true]
];
// Already shown prompts can still be finished exactly as written.
const legacyRelations=oldSpatial.map(([id,...row])=>({
  ...positionChallenge(['dinamico-posicion-'+id,...row]),legacyOnly:true
}));

// Read the literal position; the distractors change the object or flip its position.
const spatial=[
  ['dado-bajo-silla','Bajo la silla hay un dado.','dado','llave','silla',false,'bajo-hay'],
  ['flor-sobre-libro','La flor queda sobre el libro.','flor','fresa','libro',true,'queda'],
  ['mariposa-sobre-caja','Por encima de la caja vuela una mariposa.','mariposa','pato','caja',true,'por-encima'],
  ['caracol-paraguas','El caracol se esconde debajo del paraguas.','caracol','mariposa','paraguas',false,'se-esconde'],
  ['llave-bajo-libro','Busca la llave bajo el libro.','llave','dado','libro',false,'busca'],
  ['rana-sobre-silla','Sobre la silla se sienta la rana.','rana','gato','silla',true,'sobre-sienta'],
  ['pelota-debajo-caja','La pelota está debajo de la caja.','pelota','globo','caja',false,'esta'],
  ['globo-encima-casa','El globo flota por encima de la casa.','globo','pato','casa',true,'flota'],
  ['pera-encima-caja','Encima de la caja hay una pera.','pera','manzana','caja',true,'encima-hay'],
  ['gato-libro','Mira al gato debajo del libro.','gato','perro','libro',false,'mira'],
  ['luna-casa','La luna brilla sobre la casa.','luna','estrella','casa',true,'brilla'],
  ['tortuga-silla','Por debajo de la silla pasa la tortuga.','tortuga','conejo','silla',false,'por-debajo-pasa'],
  ['regalo-sobre-silla','El regalo descansa sobre la silla.','regalo','libro','silla',true,'descansa'],
  ['libro-bajo-flor','El libro queda bajo la flor.','libro','regalo','flor',false,'queda'],
  ['pato-caja','Sobre la caja hay un pato.','pato','conejo','caja',true,'sobre-hay'],
  ['erizo-paraguas','Bajo el paraguas se refugia el erizo.','erizo','ardilla','paraguas',false,'se-refugia'],
  ['mariposa-flor','La mariposa vuela sobre la flor.','mariposa','caracol','flor',true,'vuela'],
  ['llave-debajo-silla','Debajo de la silla quedó la llave.','llave','dado','silla',false,'debajo-quedo'],
  ['manzana-caja','La manzana va sobre la caja.','manzana','pera','caja',true,'va'],
  ['loro-sobre-casa','Busca al loro sobre la casa.','loro','pájaro','casa',true,'busca'],
  ['gato-bajo-caja','Hay un gato bajo la caja.','gato','perro','caja',false,'hay-bajo'],
  ['pizza-sobre-caja','Sobre la caja, una pizza.','pizza','pan','caja',true,'sobre-breve'],
  ['llave-bajo-silla','Bajo la silla, una llave.','llave','dado','silla',false,'bajo-breve'],
  ['rana-encima-libro','La rana se posa sobre el libro.','rana','gato','libro',true,'se-posa'],
  ['pelota-bajo-silla','Pelota bajo la silla.','pelota','globo','silla',false,'bajo-breve'],
  ['regalo-sobre-caja','El regalo reposa sobre la caja.','regalo','libro','caja',true,'reposa'],
  ['dado-encima-libro','Dado encima del libro.','dado','llave','libro',true,'encima-breve'],
  ['pera-bajo-libro','La pera está bajo el libro.','pera','manzana','libro',false,'esta'],
  ['pato-paraguas','Un pato bajo el paraguas.','pato','conejo','paraguas',false,'bajo-breve']
];
export const adaptiveRelations=[...legacyRelations,...spatial.map(([id,text,item,other,base,onTop,frame])=>({
  ...positionChallenge(['dinamico-posicion-natural-'+id,text,item,other,base,onTop]),frame
}))];

// Literal statements: each wrong option shares at most one of the two cues.
export const adaptiveFacts=[
  ['gallina','La gallina pone huevos.','gallina','pato','huevo','pan'],
  ['vaca','La vaca da leche.','vaca','oveja','leche','queso'],
  ['pajaro','El pájaro hace un nido.','pájaro','loro','nidohuevos','casa'],
  ['abeja','La abeja hace miel.','abeja','hormiga','tarromiel','leche'],
  ['arana','La araña teje su tela.','araña','escarabajo','telaaraña','nidohuevos'],
  ['perro','El perro bebe agua.','perro','gato','agua','leche'],
  ['conejo','El conejo come zanahoria.','conejo','tortuga','zanahoria','pera'],
  ['bombero','El bombero apaga el fuego.','bombero','pintor','fuego','paleta'],
  ['pintor','El pintor usa una paleta.','pintor','bombero','paleta','lupa'],
  ['mono','El mono come un plátano.','mono','conejo','plátano','zanahoria']
].map(([id,...row])=>({
  ...pairChallenge(['dinamico-tema-'+id,...row]),kind:'facts'
}));

// More medium-length sentences so the next band is not just position questions.
export const adaptiveScenes=[
  ['pirata','El pirata mira por el telescopio.','pirata','robot','telescopio','brújula','mira-con'],
  ['mago','El mago mueve su varita mágica.','mago','ninja','varitamagica','libro','mueve'],
  ['zombi','El zombi se come una hamburguesa.','zombi','pirata','hamburguesa','rosquilla','come'],
  ['astronauta','El astronauta viaja en un cohete.','astronauta','genio','cohete','avión','viaje'],
  ['ninja','El ninja se sube al monopatín.','ninja','mago','monopatín','bicicleta','sube'],
  ['ardilla','La ardilla come un trozo de manzana.','ardilla','erizo','manzana','pera','come'],
  ['detective','El detective mira con su lupa.','detective','pintor','lupa','linterna','mira-con'],
  ['conejo','El conejo se lleva la llave.','conejo','gato','llave','dado','lleva'],
  ['fantasma','Un fantasma aparece con una vela.','fantasma','calavera','vela','linterna','enciende'],
  ['oso','El oso va con su globo.','oso','mono','globo','regalo','tiene'],
  ['robot','El robot encuentra un reloj de arena.','robot','pirata','relojarena','brújula','encuentra']
].map(([id,text,a,b,c,d,frame])=>({
  ...pairChallenge(['dinamico-escena-'+id,text,a,b,c,d]),frame
}));
