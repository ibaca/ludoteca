import {pairChallenge,positionChallenge} from './speed-content.js';

const spatial=[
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
export const adaptiveRelations=spatial.map(([id,...row])=>positionChallenge(['dinamico-posicion-'+id,...row]));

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
