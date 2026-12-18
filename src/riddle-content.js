import {vocabularyFigures} from './speed-word-content.js';

const order=(id,choices,answer,text)=>({id,kind:'order',choices,answer,text});
const place=(id,choices,board,slots,text)=>({id,kind:'place',choices,board,slots,text});
export const riddleLevels=[
  {id:'1',title:'Primeras pistas',description:'Una pista corta y dos dibujos.',puzzles:[
    order('cielo',['sol','luna'],['luna','sol'],'Primero la luna. Luego el sol.'),
    place('estrella',['dado','estrella'],'caja',[['inside','estrella'],['above',null]],'Pon la estrella dentro de la caja.'),
    order('merienda',['pera','fresa'],['fresa','pera'],'Primero la fresa. Luego la pera.'),
    place('pelota',['pelota','libro'],'silla',[['above',null],['below','pelota']],'Pon la pelota debajo de la silla.')
  ]},
  {id:'2',title:'Dos pistas',description:'Frases cortas y tres dibujos para relacionar.',puzzles:[
    order('fila',['pato','conejo','tortuga'],['tortuga','pato','conejo'],'La tortuga va primero. El conejo va al final.'),
    place('llave',['libro','llave','flor'],'caja',[['above','flor'],['inside','llave'],['below',null]],'La flor va encima de la caja. La llave va dentro.'),
    order('fruta',['manzana','fresa','pera'],['pera','manzana','fresa'],'La pera va antes que la manzana. La fresa va al final.'),
    place('fiesta',['globo','pelota','dado'],'silla',[['above','globo'],['below','pelota']],'Pon el globo encima de la silla. Pon la pelota debajo.')
  ]},
  {id:'3',title:'Pistas en escena',description:'Una pequeña escena y varias pistas que juntar.',puzzles:[
    order('paseo',['gato','oso','pato','rana'],['pato','rana','gato','oso'],
      'Los animales cruzan el puente de uno en uno. El pato va primero. Justo detrás va la rana. El oso cruza el último.'),
    place('tesoro',['dado','llave','libro','regalo'],'caja',[['above','regalo'],['inside','llave'],['below','libro']],
      'Hay una caja sobre la mesa. La llave se guarda dentro. El regalo va encima de la caja y el libro queda debajo.'),
    order('tren',['conejo','zorro','perro','gato'],['gato','perro','conejo','zorro'],
      'Sale el tren del bosque. El gato conduce en el primer vagón. El perro va justo detrás del gato. El zorro se sube al último vagón.'),
    place('mago',['globo','estrella','libro','flor'],'caja',[['above','globo'],['inside','estrella'],['below','flor']],
      'El mago esconde una estrella dentro de la caja. Deja un globo encima y una flor debajo. El libro no se mueve.')
  ]}
];

export const riddlesGame={kind:'riddles',id:'acertijos',screen:'acertijos',title:'Acertijos',icon:'🔎',
  description:'Ordena dibujos y colócalos donde dicen las pistas. Sin prisa.',action:'Jugar a los acertijos',
  views:{niveles:{restart:false},jugar:{keys:riddleLevels.map(level=>level.id),restart:false,back:{view:'niveles',label:'Elegir nivel'}}}};

export function preferredRiddleLevel(options){
  if(riddleLevels.some(level=>level.id===options?.level))return options.level;
  return options?.clues===2?(options.length==='long'?'3':'2'):'1';
}

export function riddlePiece(id){
  const piece=Object.hasOwn(vocabularyFigures,id)&&vocabularyFigures[id];
  return piece?[piece[0],piece[1][0].toLocaleUpperCase('es')+piece[1].slice(1)]:undefined;
}
export const slotLabels={above:'Encima',inside:'Dentro',below:'Debajo'};
