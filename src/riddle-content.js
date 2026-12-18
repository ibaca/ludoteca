import {vocabularyFigures} from './speed-word-content.js';

export const riddlesGame={kind:'riddles',id:'acertijos',screen:'acertijos',title:'Acertijos',icon:'🔎',
  description:'Ordena dibujos y colócalos donde dicen las pistas. Sin prisa.',action:'Jugar a los acertijos'};

const order=(id,clues,choices,answer,short,long)=>({id,clues,kind:'order',choices,answer,text:{short,long}});
const place=(id,clues,choices,board,slots,short,long)=>({id,clues,kind:'place',choices,board,slots,text:{short,long}});
export const riddlePuzzles=[
  order('cielo',1,['sol','luna'],['luna','sol'],'Primero la luna. Luego el sol.','Va a empezar el desfile del cielo. Primero va la luna. Detrás va el sol.'),
  place('estrella',1,['dado','estrella'],'caja',[['inside','estrella'],['above',null]],
    'Pon la estrella dentro de la caja.','El mago guarda una cosa en su caja. Pon la estrella dentro. Deja el dado donde está.'),
  order('merienda',1,['pera','fresa'],['fresa','pera'],'Primero la fresa. Luego la pera.','Vamos a preparar la merienda. Pon primero la fresa. La pera va detrás.'),
  place('pelota',1,['pelota','libro'],'silla',[['above',null],['below','pelota']],
    'Pon la pelota debajo de la silla.','Se nos ha perdido la pelota. Estaba debajo de la silla. Ponla otra vez allí.'),
  order('fila',2,['pato','conejo','tortuga'],['tortuga','pato','conejo'],'La tortuga va primero. El conejo va al final.',
    'Los animales hacen cola para cruzar. La tortuga va delante de todos. El conejo cierra la fila.'),
  place('llave',2,['libro','llave','flor'],'caja',[['above','flor'],['inside','llave'],['below',null]],
    'La flor va encima de la caja. La llave va dentro.',
    'La caja tiene sitio para una llave. Pon la llave dentro. Adórnala con la flor: déjala encima de la caja.'),
  order('fruta',2,['manzana','fresa','pera'],['pera','manzana','fresa'],'La pera va antes que la manzana. La fresa va al final.',
    'Hacemos un tren de frutas. La pera va delante de la manzana. La fresa va en el último vagón.'),
  place('fiesta',2,['globo','pelota','dado'],'silla',[['above','globo'],['below','pelota']],
    'Pon el globo encima de la silla. Pon la pelota debajo.',
    'Preparamos la sala para una fiesta. Deja el globo encima de la silla. Guarda la pelota debajo de la silla.')
];
export function riddlePiece(id){
  const piece=Object.hasOwn(vocabularyFigures,id)&&vocabularyFigures[id];
  return piece?[piece[0],piece[1][0].toLocaleUpperCase('es')+piece[1].slice(1)]:undefined;
}
export const slotLabels={above:'Encima',inside:'Dentro',below:'Debajo'};
