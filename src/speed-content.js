// Templates keep all four distractors parallel: each dimension must be read.
const shapeNames=['Círculo','Cuadrado','Triángulo','Estrella'];
const shapes=[
  ['rojo','azul',0,'El círculo es rojo.'],['amarillo','verde',1,'El cuadrado es amarillo.'],
  ['azul','morado',1,'El cuadrado es azul.'],['verde','amarillo',0,'El círculo es verde.'],
  ['morado','naranja',0,'El círculo es morado.'],['naranja','rojo',1,'El cuadrado es naranja.'],
  ['blanco','negro',1,'El cuadrado es blanco.'],['negro','marrón',0,'El círculo es negro.'],
  ['marrón','naranja',1,'El cuadrado es marrón.'],['amarillo','azul',0,'El círculo es amarillo.'],
  ['rojo','verde',1,'El cuadrado es rojo.'],['verde','azul',1,'El cuadrado es verde.'],
  ['azul','rojo',0,'El círculo es azul.'],['morado','verde',1,'El cuadrado es morado.'],
  ['blanco','azul',0,'El círculo es blanco.'],['naranja','amarillo',0,'El círculo es naranja.'],
  ['rojo','azul',2,'La figura roja es un triángulo.',0],
  ['amarillo','morado',2,'El triángulo es amarillo.',3],
  ['verde','naranja',2,'Busca el triángulo verde.',1],
  ['azul','amarillo',2,'La figura azul es un triángulo.',1],
  ['morado','verde',2,'El triángulo es morado.',3],
  ['blanco','azul',2,'Hay un triángulo blanco.',0],
  ['rojo','amarillo',3,'Busca la estrella roja.',2],
  ['amarillo','verde',3,'La figura amarilla es una estrella.',0],
  ['verde','morado',3,'La estrella es verde.',1],
  ['azul','rojo',3,'Hay una estrella azul.',2],
  ['morado','rojo',3,'La estrella es morada.',2],
  ['blanco','negro',3,'La figura blanca es una estrella.',1]
].map(([color,other,shape,text,alternate=1-shape])=>{
  const adjective=(word,subject)=>subject===3?word.replace(/o$/,'a'):word;
  return {
    id:'forma-'+shape+'-'+color.normalize('NFD').replace(/\p{M}/gu,''),text,correct:0,group:shape,
    choices:[color,other].flatMap(c=>[shape,alternate].map(s=>({
      label:shapeNames[s]+' '+adjective(c,s),art:[s+':'+c],layout:'figure',shape:s,color:c
    })))
  };
});

const figures={
  rana:['🐸','Rana'],gato:['🐱','Gato'],perro:['🐶','Perro'],pirata:['🏴‍☠️','Pirata'],
  unicornio:['🦄','Unicornio'],robot:['🤖','Robot'],pato:['🦆','Pato'],oso:['🐻','Oso'],
  conejo:['🐰','Conejo'],zorro:['🦊','Zorro'],tortuga:['🐢','Tortuga'],mono:['🐵','Mono'],
  pizza:['🍕','pizza'],pera:['🍐','pera'],manzana:['🍎','manzana'],libro:['📕','libro'],
  llave:['🔑','llave'],pelota:['⚽','pelota'],plátano:['🍌','plátano'],globo:['🎈','globo'],
  fresa:['🍓','fresa'],caja:['📦','caja'],dado:['🎲','dado'],silla:['🪑','silla'],
  flor:['🌸','flor'],regalo:['🎁','regalo']
};
const art=(...ids)=>ids.map(id=>figures[id][0]);
const name=id=>figures[id][1].toLocaleLowerCase('es');
function pair([id,text,a,b,c,d]){
  return {id,text,correct:0,choices:[a,b].flatMap(actor=>[c,d].map(item=>({
    label:figures[actor][1]+' con '+name(item),art:art(actor,item),layout:'pair'
  })))};
}
function position([id,text,item,other,base,onTop]){
  return {id,text,correct:0,choices:[item,other].flatMap(symbol=>[onTop,!onTop].map(top=>({
    label:name(symbol)+(top?' encima de ':' debajo de ')+name(base),
    art:top?art(symbol,base):art(base,symbol),layout:'stack'
  })))};
}
function ordered([id,text,first,second]){
  const other=['robot','conejo','tortuga','oso'].find(name=>name!==first&&name!==second);
  return {id,text,correct:0,choices:[[first,second],[second,first],[first,other],[other,second]].map(([a,b])=>({
    label:'Primero '+name(a)+', luego '+name(b),art:art(a,b),layout:'ordered'
  }))};
}
const scenes=[
  ['pirata-pizza','El pirata lleva una pizza.','pirata','robot','pizza','libro'],
  ['rana-pera','La rana lleva una pera.','rana','gato','pera','manzana'],
  ['robot-llave','El robot tiene la llave.','robot','pirata','llave','dado'],
  ['pato-libro','El pato lleva el libro.','pato','conejo','libro','pelota'],
  ['oso-globo','El oso tiene un globo.','oso','mono','globo','regalo'],
  ['zorro-fresa','El zorro lleva una fresa.','zorro','conejo','fresa','pera'],
  ['unicornio-flor','El unicornio lleva una flor.','unicornio','perro','flor','pelota'],
  ['gato-pelota','El gato tiene la pelota.','gato','perro','pelota','llave']
].map(pair).concat([
  ['dado-abajo','El dado está debajo de la caja.','dado','llave','caja',false],
  ['manzana-arriba','La manzana está encima de la caja.','manzana','pera','caja',true],
  ['libro-abajo','El libro está debajo de la silla.','libro','regalo','silla',false],
  ['llave-arriba','La llave está encima de la caja.','llave','dado','caja',true],
  ['flor-arriba','La flor está encima del libro.','flor','fresa','libro',true],
  ['regalo-abajo','El regalo está debajo de la caja.','regalo','libro','caja',false],
  ['pera-abajo','La pera está debajo del libro.','pera','manzana','libro',false],
  ['pelota-arriba','La pelota está encima de la caja.','pelota','globo','caja',true]
].map(position));

const meaning=[
  ['orden-rana','Primero va la rana y luego va el gato.','rana','gato'],
  ['orden-pato','El perro va detrás del pato.','pato','perro'],
  ['orden-tortuga','La tortuga va antes que el conejo.','tortuga','conejo'],
  ['orden-oso','El oso espera detrás del mono.','mono','oso'],
  ['orden-robot','Después del robot va el zorro.','robot','zorro'],
  ['orden-unicornio','Antes que el unicornio va el gato.','gato','unicornio'],
  ['orden-perro','Al perro lo sigue la rana.','perro','rana'],
  ['orden-pirata','Va el pirata y, justo detrás, el robot.','pirata','robot']
].map(ordered).concat([
  ['no-pera','El oso lleva una manzana, no una pera.','oso','mono','manzana','pera'],
  ['no-gato','La rana lleva una llave, pero el gato no.','rana','gato','llave','dado'],
  ['no-globo','El pato lleva un libro en vez de un globo.','pato','conejo','libro','globo'],
  ['no-pizza','El pirata deja la pizza y se lleva la llave.','pirata','robot','llave','pizza'],
  ['no-zorro','Quien lleva la pelota es el perro, no el zorro.','perro','zorro','pelota','regalo'],
  ['no-regalo','El robot deja el regalo y se lleva el dado.','robot','pirata','dado','regalo'],
  ['no-fresa','El conejo lleva una pera, aunque quería una fresa.','conejo','pato','pera','fresa'],
  ['no-subida','La pera no está encima, sino debajo de la caja.','pera','manzana','caja',false]
].map((row,i)=>i===7?position(row):pair(row)));
export const speedLevels=[
  {id:'1',title:'Formas y colores',blurb:'Fíjate en las dos pistas.',items:shapes},
  {id:'2',title:'Quién, qué y dónde',blurb:'Une las dos partes de la frase.',items:scenes},
  {id:'3',title:'Orden y pequeños trucos',blurb:'Lee hasta el final: el orden o un «no» lo cambia todo.',items:meaning}
];
export const speedGame={
  kind:'speed-read',id:'reto-lectura',screen:'reto-lectura',title:'Reto de lectura',icon:'⏱️',
  description:'Lee una frase y elige su dibujo. Diez retos contra tu propia marca.',
  action:'Jugar al reto',resume:'Retomar el reto',
  views:{niveles:{},jugar:{keys:speedLevels.map(level=>level.id),back:{view:'niveles',label:'Elegir nivel'}},resultado:{restart:false,keys:speedLevels.map(level=>level.id),back:{view:'niveles',label:'Elegir nivel'}}},
  levels:speedLevels
};
