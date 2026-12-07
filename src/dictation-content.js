// IDs are checkpoints, not labels. Keep the four original items in their original order.
const words=(id,title,icon,examples)=>({id,title,icon,level:0,items:examples.map(([text,target,cue])=>({
  id:text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),text,
  cue:cue??'Busca «'+target+'» en el modelo y compara esa parte en tu papel.'
}))});
const phrases=(id,title,icon,level,examples)=>({id,title,icon,level,items:examples.map(([id,text,cue])=>({id,text,cue}))});
const start='Compara la primera letra: ¿la has escrito en mayúscula?';
const stop='Mira el final de la frase: ¿hay un punto?';
const spaces='Señala cada palabra en el modelo. ¿Las has separado en el papel?';
const comma='Busca la pausa breve: ¿has puesto la coma en el mismo sitio?';
const question='Busca los dos signos que encierran la pregunta: ¿ y ?.';
const exclamation='Busca los dos signos de exclamación: ¡ y !.';

export const dictationLevels=[
  {id:0,title:'Palabras',description:'Practica un sonido o una forma de escribirlo. Si ya resulta fácil, pasa a las frases.',unit:'palabras'},
  {id:1,title:'Frases cortas',description:'De tres a cinco palabras. Un detalle cada vez: mayúscula, espacios o punto.',unit:'frases'},
  {id:2,title:'Frases con más reto',description:'De seis a diez palabras. Escucha otra vez cuando lo necesites y fíjate en las pausas.',unit:'frases'}
];

const packs=[
  words('palabras-vocales','Las vocales','🍇',[
    ['uva','u'],['ala','a'],['eco','e'],['isla','i'],['ola','o'],['aro','a'],['uno','u'],['oso','o']
  ]),
  words('palabras-m-p','M y p','🐒',[
    ['mano','ma'],['mapa','ma'],['mimo','mi'],['mula','mu'],['pala','pa'],['pipa','pi'],['pelo','pe'],['puma','pu']
  ]),
  words('palabras-l-t','L y t','🌙',[
    ['lata','la'],['leona','le'],['lima','li'],['luna','lu'],['tapa','ta'],['tela','te'],['tipo','ti'],['tubo','tu']
  ]),
  words('palabras-s','Palabras con s','☀️',[
    ['sol','s','Compara la forma de la primera letra con el modelo.'],
    ['sopa','s','Compara hacia dónde mira la s del inicio.'],
    ['mesa','s','Busca la s dentro de la palabra y compara su forma.'],
    ['isla','s','Mira qué letra va justo después de la i.'],
    ['sapo','sa'],['seda','se'],['silla','si'],['suma','su']
  ]),
  words('palabras-d-n','D y n','🦕',[
    ['dado','da'],['dedo','de'],['duna','du'],['nido','ni'],['nube','nu'],['nata','na'],['nene','ne'],['dona','do']
  ]),
  words('palabras-f-enye','F y ñ','🦭',[
    ['foca','fo'],['faro','fa'],['fila','fi'],['funda','fu'],['moño','ño'],['niña','ña'],['piña','ña'],['puño','ño']
  ]),
  words('palabras-c-qu','Palabras con c y qu','🐸',[
    ['casa','ca','Busca la primera sílaba: ca.'],
    ['saco','co','Busca la última sílaba: co.'],
    ['queso','que','Mira qué dos letras van delante de la e.'],
    ['equipo','qui','Busca qui en medio de la palabra.'],
    ['cuna','cu'],['copa','co'],['quema','que'],['mosquito','qui']
  ]),
  words('palabras-g-gu','G, gu y gü','🐱',[
    ['gato','ga'],['goma','go'],['gusano','gu'],['guiso','gui'],['guerra','gue'],['guinda','gui'],['pingüino','güi'],['cigüeña','güe']
  ]),
  words('palabras-j-g','J y g ante e, i','🪴',[
    ['jardín','ja'],['jefe','je'],['jirafa','ji'],['jota','jo'],['jugo','ju'],['gel','ge'],['girasol','gi'],['gigante','gi']
  ]),
  words('palabras-r-rr','R al inicio y rr entre vocales','🐶',[
    ['rana','ra'],['remo','re'],['risa','ri'],['ropa','ro'],['perro','rr'],['torre','rr'],['jarra','rr'],['barro','rr']
  ]),
  words('palabras-r-suave','R suave entre vocales','🏮',[
    ['cara','r'],['pera','r'],['arena','r'],['pirata','r'],['faro','r'],['aro','r'],['toro','r'],['tesoro','r']
  ]),
  words('palabras-ch-ll-y','Ch, ll e y','🌧️',[
    ['chapa','ch'],['chico','ch'],['churro','ch'],['llave','ll'],['lluvia','ll'],['llama','ll'],['yema','y'],['yate','y']
  ]),
  words('palabras-b-v','B y v','⛵',[
    ['barco','b'],['bota','b'],['burro','b'],['boca','b'],['vaca','v'],['vela','v'],['vuelo','v'],['vaso','v']
  ]),
  words('palabras-c-z','C ante e, i y z','🦊',[
    ['cena','ce'],['cine','ci'],['cero','ce'],['cima','ci'],['zorro','zo'],['zumo','zu'],['zapato','za'],['taza','za']
  ]),
  words('palabras-h','H que no suena','🧊',[
    ['hada','h'],['hoja','h'],['hilo','h'],['humo','h'],['huevo','h'],['hielo','h'],['hueso','h'],['helado','h']
  ]),
  words('palabras-grupos','Dos consonantes juntas','🚂',[
    ['brazo','br'],['pluma','pl'],['globo','gl'],['tren','tr'],['flor','fl'],['fruta','fr'],['grillo','gr'],['clavo','cl']
  ]),
  words('palabras-k-w-x','K, w y x','🎷',[
    ['kiwi','k'],['koala','k'],['kilo','k'],['kayak','k'],['web','w'],['wifi','w'],['taxi','x'],['saxofón','x']
  ]),
  phrases('frases-punto','Frases con punto','🐈',1,[
    ['gato','El gato salta.',start],['luna','La luna sale.',stop],['rana','La rana nada.',spaces],['pato','El pato mira al pez.',stop],
    ['perro','Mi perro bosteza.',start],['barco','El barco se mueve.',spaces],['hoja','La hoja cae.',stop],['duna','La duna tiene arena.',stop]
  ]),
  phrases('frases-cuento','Un misterio en casa','🔎',1,[
    ['ruido','La puerta suena.',start],['caja','Miro dentro de la caja.',spaces],['pluma','Veo una pluma roja.',stop],['pista','La pluma es una pista.',spaces],
    ['sala','Entro en la sala.',start],['huella','Hay huellas en el suelo.',stop],['gato','Mi gato se esconde.',spaces],['fin','Mi gato sale solo.',stop]
  ]),
  phrases('frases-merienda','La merienda del dragón','🐉',2,[
    ['pan','El dragón trae pan para la merienda.',start],['mesa','Sobre la mesa hay peras, uvas y queso.',comma],
    ['pregunta','¿Quién ha dejado las galletas junto al fuego?',question],['trapo','El dragón esconde las tazas bajo un trapo.',spaces],
    ['susto','¡Una de las tazas tiene dentro un caracol!',exclamation],['calma','El caracol sale despacio, pero no se cae.',comma],
    ['plato','Entre todos preparan un plato para el caracol.',stop],['fin','Al final meriendan bajo un árbol del patio.',stop]
  ]),
  phrases('frases-mapa','El mapa del tesoro','🗺️',2,[
    ['cajon','El mapa estaba en el último cajón.',start],['dibujo','El mapa muestra un árbol, un puente y una roca.',comma],
    ['pregunta','¿Por qué hay una cruz al lado del puente?',question],['linterna','La pirata coge una linterna y una cuerda.',spaces],
    ['rio','Al llegar al río, se quita las botas.',comma],['isla','¡En la otra orilla hay un cofre azul!',exclamation],
    ['cofre','Dentro del cofre solo encuentran papeles de colores.',spaces],['fin','Cada papel guarda la pista de otro tesoro.',stop]
  ])
];

export const dictation={
  kind:'dictation',id:'dictado',screen:'dictado',title:'Dictado con lápiz',icon:'📝',
  description:'Escucha, escribe en papel y compara con el modelo.',action:'Jugar al dictado',resume:'Retomar dictado',
  views:{series:{},jugar:{keys:packs.map(pack=>pack.id),back:{view:'series',label:'Elegir dictado'}}},packs
};
