import {countWords} from './metrics.js';

const mara={
  roles:[
    {id:'narrador',label:'Narrador',avatar:'buho'},
    {id:'mara',label:'Mara',avatar:'buho'},
    {id:'lia',label:'Lía',avatar:'zorro'},
    {id:'nico',label:'Ñico',avatar:'zorro'}
  ],
  scenes:[
    ['lluvia',[
      ['narrador','Ya no llovía. Mara y Lía salieron de paseo con Ñico.'],
      ['nico','¡Mirad! ¡Hay un arcoíris sobre el puente!'],
      ['lia','¡Y hay colores en los charcos!'],
      ['mara','Ese charco lo salto yo.']
    ]],
    ['risa',[
      ['narrador','Mara saltó, pero cayó en medio. ¡Chof!\n\nLía se echó a reír.'],
      ['mara','¿Te ríes de mí?'],
      ['lia','¡No, es que…!'],
      ['narrador','Mara se alejó sin oír el resto. Las botas le hacían chof, chof.']
    ]],
    ['capa',[
      ['mara','¡A la capa, arcoíris! ¡Todos dentro!'],
      ['narrador','El cielo se puso gris. Cayó un rayo y sonó un trueno.'],
      ['lia','¿Ñico? ¿Dónde estás?']
    ]],
    ['busqueda',[
      ['narrador','Fueron a la casita de Ñico. No estaba allí.'],
      ['lia','Lo vi volar hacia el río, antes del trueno.'],
      ['mara','Vamos al río. Yo voy contigo.']
    ]],
    ['puente',[
      ['lia','Espera. ¿Oyes eso?'],
      ['narrador','Las dos se quedaron quietas.\n\nEntre las rocas se oía un llanto.'],
      ['lia','¿Ñico? ¿Estás ahí?']
    ]],
    ['rocas',[
      ['nico','¡Sí! Me asustó el trueno y me metí aquí.'],
      ['lia','Estamos aquí, Ñico.'],
      ['nico','No veo dónde aterrizar. ¿Y si me caigo al agua?']
    ]],
    ['miedo',[
      ['mara','No quería dejarte a oscuras, Ñico. Voy a darte luz.'],
      ['narrador','Mara abrió la capa con cuidado.']
    ]],
    ['luz',[
      ['lia','¡Mira, Ñico! Los colores hacen un puente sobre el agua.'],
      ['nico','¡Ya os veo! ¡Allá voy!'],
      ['narrador','Ñico siguió la luz. En dos aleteos estaba con ellas.']
    ]],
    ['secreto',[
      ['lia','Mamá, mira. Ñico, pon la cara de antes.'],
      ['narrador','Ñico sacó la lengua. Lía hizo lo mismo.'],
      ['lia','¡De eso me reía! No del charco.'],
      ['mara','Creí que te reías de mí. Lo siento, Lía. Debí escucharte.']
    ]],
    ['todos',[
      ['narrador','Los tres volvieron a casa por el camino del charco.'],
      ['mara','Mira, Lía. ¡Hay un arcoíris hasta en el charco!'],
      ['nico','¡Y otro en el cielo!'],
      ['lia','¡Este sí que lo salto! ¡Chof!']
    ]]
  ]
};

export const theaterScript=entry=>entry?.id==='bruja-arcoiris'?mara:null;
export const theaterAvatars=[
  ['buho','🦉','Búho'],['zorro','🦊','Zorro'],['gato','🐱','Gato'],['koala','🐨','Koala'],
  ['perro','🐶','Perro'],['conejo','🐰','Conejo'],['panda','🐼','Panda'],['rana','🐸','Rana']
];

export function theaterTurns(entry) {
  const script=theaterScript(entry);
  if(!script)return [];
  return script.scenes.flatMap(([scene,lines])=>lines.map(([role,text])=>({scene,role,text})));
}

export function theaterReadingLoads(turns) {
  const loads=new Map();
  for(const {role,text} of turns){
    const load=loads.get(role)??{turns:0,words:0};
    load.turns++;
    load.words+=countWords(text);
    loads.set(role,load);
  }
  return loads;
}
