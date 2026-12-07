// Stable IDs identify checkpoints. Add packs without changing the player.
export const dictation={
  kind:'dictation',id:'dictado',screen:'dictado',title:'Dictado con lápiz',icon:'📝',
  description:'Escucha, escribe en papel y compara con el modelo.',action:'Jugar al dictado',resume:'Retomar dictado',
  packs:[
    {id:'palabras-c-qu',title:'Palabras con c y qu',icon:'🐸',level:1,items:[
      {id:'casa',text:'casa',cue:'Busca la primera sílaba: ca.'},
      {id:'saco',text:'saco',cue:'Busca la última sílaba: co.'},
      {id:'queso',text:'queso',cue:'Mira qué dos letras van delante de la e.'},
      {id:'equipo',text:'equipo',cue:'Busca qui en medio de la palabra.'}
    ]},
    {id:'palabras-s',title:'Palabras con s',icon:'☀️',level:1,items:[
      {id:'sol',text:'sol',cue:'Compara la forma de tu primera letra con la del modelo.'},
      {id:'sopa',text:'sopa',cue:'¿Tu s del inicio mira hacia el mismo lado que la del modelo?'},
      {id:'mesa',text:'mesa',cue:'Busca la s dentro de la palabra y compara su forma.'},
      {id:'isla',text:'isla',cue:'Mira qué letra va justo después de la i.'}
    ]},
    {id:'frases-punto',title:'Frases con punto',icon:'🐈',level:2,items:[
      {id:'gato',text:'El gato salta.',cue:'Mira cómo empieza la frase: la primera letra es mayúscula.'},
      {id:'luna',text:'La luna sale.',cue:'¿Hay un punto al final de tu frase?'},
      {id:'rana',text:'La rana nada.',cue:'Mira el hueco entre rana y nada: son dos palabras.'},
      {id:'pato',text:'El pato mira al pez.',cue:'Busca el final de tu frase. ¿Has puesto el punto después de pez?'}
    ]}
  ]
};
