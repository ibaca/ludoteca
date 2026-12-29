import {advancedWords,retiredOrca,singleWords,vocabularyFigures} from './speed-word-content.js';

// Templates keep all four distractors parallel: each dimension must be read.
const shapeNames=['Círculo','Cuadrado','Corazón','Rombo'];
const figureEmoji=[
  {rojo:'🔴',azul:'🔵',verde:'🟢',amarillo:'🟡',naranja:'🟠',morado:'🟣',marrón:'🟤',negro:'⚫',blanco:'⚪'},
  {rojo:'🟥',azul:'🟦',verde:'🟩',amarillo:'🟨',naranja:'🟧',morado:'🟪',marrón:'🟫',negro:'⬛',blanco:'⬜'},
  {rojo:'❤️',azul:'💙',verde:'💚',amarillo:'💛',naranja:'🧡',morado:'💜',marrón:'🤎',negro:'🖤',blanco:'🤍'},
  {azul:'🔷',naranja:'🔶'}
];
// Old triangle and star prompts lack native color variants. Keep their IDs for completed turns.
export const retiredAdaptiveFigures=[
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
].map(([color,,shape,text])=>({id:'forma-'+shape+'-'+color,text,correct:0,retired:true}));
const shapes=[
  ['rojo','azul',0,'El círculo es rojo.'],['amarillo','verde',1,'El cuadrado es amarillo.'],
  ['azul','morado',1,'El cuadrado es azul.'],['verde','amarillo',0,'El círculo es verde.'],
  ['morado','naranja',0,'El círculo es morado.'],['naranja','rojo',1,'El cuadrado es naranja.'],
  ['blanco','negro',1,'El cuadrado es blanco.'],['negro','marrón',0,'El círculo es negro.'],
  ['marrón','naranja',1,'El cuadrado es marrón.'],['amarillo','azul',0,'El círculo es amarillo.'],
  ['rojo','verde',1,'El cuadrado es rojo.'],['verde','azul',1,'El cuadrado es verde.'],
  ['azul','rojo',0,'El círculo es azul.'],['morado','verde',1,'El cuadrado es morado.'],
  ['blanco','azul',0,'El círculo es blanco.'],['naranja','amarillo',0,'El círculo es naranja.'],
  ['rojo','azul',2,'Busca el corazón rojo.',0],
  ['amarillo','morado',2,'El corazón es amarillo.',1],
  ['verde','naranja',2,'Busca el corazón verde.',1],
  ['azul','amarillo',2,'La figura azul es un corazón.',0],
  ['morado','verde',2,'El corazón es morado.',1],
  ['blanco','azul',2,'Hay un corazón blanco.',0],
  ['azul','naranja',3,'Busca el rombo azul.',0,'círculo'],
  ['naranja','azul',3,'El rombo es naranja.',0,'círculo'],
  ['azul','naranja',3,'El rombo es azul.',1,'cuadrado'],
  ['naranja','azul',3,'Hay un rombo naranja.',1,'cuadrado'],
  ['azul','naranja',3,'Hay un rombo azul.',2,'corazón'],
  ['naranja','azul',3,'Busca el rombo naranja.',2,'corazón']
].map(([color,other,shape,text,alternate=1-shape,variant])=>({
  id:(shape<2?'forma-': 'emoji-forma-')+shape+'-'+color.normalize('NFD').replace(/\p{M}/gu,'')+(variant?'-'+variant:''),
  text,correct:0,group:shape,
  choices:[color,other].flatMap(c=>[shape,alternate].map(s=>({
    label:shapeNames[s]+' '+c,art:[figureEmoji[s][c]],layout:'figure',shape:s,color:c
  })))
}));

const figures=vocabularyFigures;
const art=(...ids)=>ids.map(id=>figures[id][0]);
const name=id=>figures[id][1].toLocaleLowerCase('es');
export function pairChallenge([id,text,a,b,c,d]){
  return {id,text,correct:0,choices:[a,b].flatMap(actor=>[c,d].map(item=>({
    label:figures[actor][1]+' con '+name(item),art:art(actor,item),layout:'pair'
  })))};
}
export function positionChallenge([id,text,item,other,base,onTop]){
  return {id,text,correct:0,choices:[item,other].flatMap(symbol=>[onTop,!onTop].map(top=>({
    label:name(symbol)+(top?' encima de ':' debajo de ')+name(base),
    art:top?art(symbol,base):art(base,symbol),layout:'stack'
  })))};
}
// A distractor replaces exactly one slot. Any two clues still match two cards.
function triple([id,text,...pairs],group) {
  const ordered=group==='orden';
  return {id,text,correct:0,group,choices:[-1,0,1,2].map(changed=>{
    const [a,b,c]=pairs.map((pair,index)=>pair[Number(index===changed)]);
    return {art:art(a,b,c),layout:ordered?'chain':'triple',
      label:ordered?'Primero '+name(a)+', luego '+name(b)+', al final '+name(c)
        :figures[a][1]+' con '+name(b)+' y '+name(c)};
  })};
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
].map(pairChallenge).concat([
  ['dado-abajo','El dado está debajo de la caja.','dado','llave','caja',false],
  ['manzana-arriba','La manzana está encima de la caja.','manzana','pera','caja',true],
  ['libro-abajo','El libro está debajo de la silla.','libro','regalo','silla',false],
  ['llave-arriba','La llave está encima de la caja.','llave','dado','caja',true],
  ['flor-arriba','La flor está encima del libro.','flor','fresa','libro',true],
  ['regalo-abajo','El regalo está debajo de la caja.','regalo','libro','caja',false],
  ['pera-abajo','La pera está debajo del libro.','pera','manzana','libro',false],
  ['pelota-arriba','La pelota está encima de la caja.','pelota','globo','caja',true]
].map(positionChallenge));

const triples=[
  ['tres-rana','La rana lleva una pera y una llave.',['rana','gato'],['pera','manzana'],['llave','dado']],
  ['tres-pirata','El pirata lleva una pizza y un libro.',['pirata','robot'],['pizza','pelota'],['libro','regalo']],
  ['tres-pato','El pato va con una pelota y una flor.',['pato','conejo'],['pelota','manzana'],['flor','llave']],
  ['tres-oso','El oso lleva una fresa y un globo.',['oso','mono'],['fresa','pera'],['globo','regalo']],
  ['tres-unicornio','El unicornio va con un regalo y una flor.',['unicornio','zorro'],['regalo','libro'],['flor','fresa']],
  ['tres-gato','El gato tiene una manzana y un dado.',['gato','perro'],['manzana','pera'],['dado','llave']],
  ['tres-robot','El robot tiene un libro y una pelota.',['robot','pirata'],['libro','pizza'],['pelota','globo']],
  ['tres-zorro','El zorro lleva una llave y un plátano.',['zorro','conejo'],['llave','dado'],['plátano','pera']]
].map(row=>triple(row,'escena')).concat([
  ['fila-rana','Primero va la rana, luego el gato y al final el pato.',['rana','tortuga'],['gato','perro'],['pato','conejo']],
  ['fila-oso','Primero va el oso, luego el mono y cierra el zorro.',['oso','perro'],['mono','pato'],['zorro','gato']],
  ['fila-perro','Van en fila el perro, la tortuga y el conejo.',['perro','pato'],['tortuga','rana'],['conejo','gato']],
  ['fila-pirata','Van en fila el pirata, el robot y el unicornio.',['pirata','mono'],['robot','gato'],['unicornio','oso']],
  ['fila-gato','En la fila van el gato, el conejo y el oso.',['gato','zorro'],['conejo','tortuga'],['oso','mono']],
  ['fila-mono','Primero va el mono, luego el pato y cierra la rana.',['mono','pirata'],['pato','conejo'],['rana','tortuga']],
  ['fila-zorro','Van en fila el zorro, el perro y el pato.',['zorro','oso'],['perro','gato'],['pato','rana']],
  ['fila-tortuga','En la fila van la tortuga, el oso y la rana.',['tortuga','conejo'],['oso','mono'],['rana','pato']]
].map(row=>triple(row,'orden')));
const scenePrompts=[
  ['rana','la rana','gato','una pera','pera','manzana','una llave','llave','dado'],
  ['pirata','el pirata','robot','una pizza','pizza','pelota','un libro','libro','regalo'],
  ['pato','el pato','conejo','una pelota','pelota','manzana','una flor','flor','llave'],
  ['oso','el oso','mono','una fresa','fresa','pera','un globo','globo','regalo'],
  ['unicornio','el unicornio','zorro','un regalo','regalo','libro','una flor','flor','fresa'],
  ['gato','el gato','perro','una manzana','manzana','pera','un dado','dado','llave'],
  ['robot','el robot','pirata','un libro','libro','pizza','una pelota','pelota','globo'],
  ['zorro','el zorro','conejo','una llave','llave','dado','un plátano','plátano','pera'],
  ['tortuga','la tortuga','rana','un globo','globo','regalo','una caja','caja','silla'],
  ['mono','el mono','oso','una flor','flor','fresa','una pizza','pizza','pelota'],
  ['conejo','el conejo','pato','un dado','dado','llave','una pera','pera','manzana'],
  ['perro','el perro','gato','una caja','caja','silla','un regalo','regalo','libro']
];
const capital=text=>text[0].toUpperCase()+text.slice(1);
const extraTwoSentenceScenes=[
  ['rana','la rana','tortuga','un globo','globo','regalo','un libro','libro','pizza','-globo'],
  ['pirata','el pirata','robot','un dado','dado','llave','una flor','flor','fresa','-dado'],
  ['pato','el pato','conejo','una llave','llave','dado','una fresa','fresa','pera','-llave'],
  ['oso','el oso','mono','una caja','caja','silla','un plátano','plátano','pera','-caja'],
  ['unicornio','el unicornio','zorro','un libro','libro','pizza','una pelota','pelota','globo','-libro'],
  ['gato','el gato','perro','una flor','flor','fresa','un globo','globo','regalo','-flor'],
  ['robot','el robot','pirata','una pera','pera','manzana','un regalo','regalo','libro','-pera'],
  ['zorro','el zorro','conejo','una pizza','pizza','pelota','una manzana','manzana','pera','-pizza']
];
const paragraphs=n=>(n===2?[...scenePrompts,...extraTwoSentenceScenes]:scenePrompts).map(([actor,subject,alt,a,one,altOne,b,two,altTwo,suffix=''])=>triple([
  n+'-frases-'+actor+suffix,
  n===2?capital(subject)+' lleva '+a+'. También tiene '+b+'.'
    :'Mira '+(subject.startsWith('el ')?'al '+subject.slice(3):'a '+subject)+'. Tiene '+a+'. También lleva '+b+'.',
  [actor,alt],[one,altOne],[two,altTwo]
],'escena'));
const retiredThree=['orden-rana','orden-pato','orden-tortuga','orden-oso','orden-robot','orden-unicornio',
  'orden-perro','orden-pirata','no-pera','no-gato','no-globo','no-pizza','no-zorro','no-regalo','no-fresa','no-subida'];
export const speedLevels=[
  {id:'1',title:'Formas y colores',next:'2',goal:5000,blurb:'Fíjate en las dos pistas.',items:shapes,retired:retiredAdaptiveFigures.map(item=>item.id)},
  {id:'2',title:'Quién, qué y dónde',next:'3',goal:5000,blurb:'Une las dos partes de la frase.',items:scenes},
  {id:'3',title:'Tres pistas',next:'4',goal:5000,blurb:'Encuentra quién lleva las dos cosas o quién va en cada lugar de la fila.',items:triples,retired:retiredThree,edition:'tres-pistas'},
  {id:'4',title:'Dos frases',blurb:'Junta las pistas de dos frases cortas.',next:'5',goal:10000,items:paragraphs(2),rotate:true},
  {id:'5',title:'Tres frases',blurb:'Lee el mini texto para elegir el dibujo.',goal:10000,items:paragraphs(3),rotate:true},
  {id:'palabras',title:'Palabras sueltas',blurb:'Lee una palabra y toca su dibujo.',unit:'palabra',next:'1',items:singleWords,edition:'longitud-equilibrada',
    lengthMix:[{max:4,count:5},{max:5,count:4},{max:Infinity,count:1}]},
  {id:'vocabulario',title:'Palabras y expresiones',blurb:'Descubre palabras más largas y pequeños grupos de palabras.',
    unit:'expresión',next:'1',items:advancedWords,retired:[retiredOrca.id],rotate:true}
];
const scenicEnding={
  rana:'Se para junto al estanque.',pirata:'Camina hacia el barco.',pato:'Vuelve a su charca.',oso:'Se sienta bajo un árbol.',
  unicornio:'Cruza el puente del bosque.',gato:'Sale al patio a pasear.',robot:'Saluda con la mano.',zorro:'Se esconde entre los árboles.',
  tortuga:'Camina despacio por la orilla.',mono:'Se sube a una rama.',conejo:'Se sienta en la hierba.',perro:'Mueve la cola muy contento.'
};
export const adaptiveLongTexts=scenePrompts.map(([actor,subject,alt,a,one,altOne,b,two,altTwo],index)=>triple([
  'dinamico-largo-'+actor,capital(subject)+(index%2?' va de paseo.':' pasea.')+' Lleva '+a+'. También tiene '+b+'. '+scenicEnding[actor],
  [actor,alt],[one,altOne],[two,altTwo]
],'escena'));
export const speedGame={
  kind:'speed-read',id:'reto-lectura',screen:'reto-lectura',title:'Reto de lectura',icon:'⏱️',
  description:'Lee palabras, frases y textos cortos. Elige la duración de tu ronda.',
  action:'Jugar al reto',resume:'Retomar el reto',
  views:{niveles:{},catalogo:{transient:true,restart:false,back:{view:'niveles',label:'Elegir nivel'}},dinamico:{restart:false,back:{view:'niveles',label:'Elegir modo'}},duelo:{transient:true,restart:false,back:{view:'niveles',label:'Elegir modo'}},historial:{restart:false,back:{view:'niveles',label:'Elegir nivel'}},jugar:{keys:speedLevels.map(level=>level.id),back:{view:'niveles',label:'Elegir nivel'}},resultado:{restart:false,keys:speedLevels.map(level=>level.id),back:{view:'niveles',label:'Elegir nivel'}}},
  levels:speedLevels
};
