import {countWords} from './metrics.js';

const mara={
  roles:[
    {id:'narrador',label:'Narrador',reader:'mama'},
    {id:'mara',label:'Mara',reader:'mama'},
    {id:'lia',label:'Lía',reader:'active'},
    {id:'nico',label:'Ñico',reader:'active'}
  ],
  scenes:[
    ['lluvia',[
      ['narrador','Ya no llovía. Mara y Lía salieron de paseo con Ñico.'],
      ['nico','¡Mirad! ¡Hay un arcoíris sobre el puente!','exclamó Ñico'],
      ['lia','¡Y hay colores en los charcos!','añadió Lía'],
      ['mara','Ese charco lo salto yo.','dijo Mara']
    ]],
    ['risa',[
      ['narrador','Mara saltó, pero cayó en medio. ¡Chof!\n\nLía se echó a reír.'],
      ['mara','¿Te ríes de mí?','preguntó Mara'],
      ['lia','¡No, es que…!','intentó decir Lía'],
      ['narrador','Mara se alejó sin oír el resto. Las botas le hacían chof, chof.']
    ]],
    ['capa',[
      ['mara','¡A la capa, arcoíris! ¡Todos dentro!','ordenó Mara'],
      ['narrador','El cielo se puso gris. Cayó un rayo y sonó un trueno.'],
      ['lia','¿Ñico? ¿Dónde estás?','llamó Lía']
    ]],
    ['busqueda',[
      ['narrador','Fueron a la casita de Ñico. No estaba allí.'],
      ['lia','Lo vi volar hacia el río, antes del trueno.','dijo Lía'],
      ['mara','Vamos al río. Yo voy contigo.','respondió Mara']
    ]],
    ['puente',[
      ['lia','Espera. ¿Oyes eso?','susurró Lía'],
      ['narrador','Las dos se quedaron quietas.\n\nEntre las rocas se oía un llanto.'],
      ['lia','¿Ñico? ¿Estás ahí?','llamó Lía']
    ]],
    ['rocas',[
      ['nico','¡Sí! Me asustó el trueno y me metí aquí.','respondió Ñico'],
      ['lia','Estamos aquí, Ñico.','dijo Lía'],
      ['nico','No veo dónde aterrizar. ¿Y si me caigo al agua?','preguntó Ñico']
    ]],
    ['miedo',[
      ['mara','No quería dejarte a oscuras, Ñico. Voy a darte luz.','dijo Mara'],
      ['narrador','Mara abrió la capa con cuidado.']
    ]],
    ['luz',[
      ['lia','¡Mira, Ñico! Los colores hacen un puente sobre el agua.','exclamó Lía'],
      ['nico','¡Ya os veo! ¡Allá voy!','gritó Ñico'],
      ['narrador','Ñico siguió la luz. En dos aleteos estaba con ellas.']
    ]],
    ['secreto',[
      ['lia','Mamá, mira. Ñico, pon la cara de antes.','pidió Lía'],
      ['narrador','Ñico sacó la lengua. Lía hizo lo mismo.'],
      ['lia','¡De eso me reía! No del charco.','explicó Lía'],
      ['mara','Creí que te reías de mí. Lo siento, Lía. Debí escucharte.','dijo Mara']
    ]],
    ['todos',[
      ['narrador','Los tres volvieron a casa por el camino del charco.'],
      ['mara','Mira, Lía. ¡Hay un arcoíris hasta en el charco!','dijo Mara'],
      ['nico','¡Y otro en el cielo!','añadió Ñico'],
      ['lia','¡Este sí que lo salto!','exclamó Lía','¡Chof!']
    ]]
  ]
};

export const theaterScript=entry=>entry?.id==='bruja-arcoiris'?mara:null;
export function theaterTurns(entry) {
  const script=theaterScript(entry);
  if(!script)return [];
  return script.scenes.flatMap(([scene,lines])=>lines.map(([role,line,tag,after])=>({
    scene,role,text:tag?'—'+line.replace(/(?<!\.)\.$/u,'')+' —'+tag+'.'+(after?'\n\n'+after:''):line
  })));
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
