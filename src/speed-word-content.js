// Each group offers recognizable alternatives without another valid reading of the clue.
// The text is the source of truth for words, letters, filters and dynamic bands.
const groups=[
  ['fantasía',[
    ['pirata','Pirata','🏴‍☠️'],['genio','Genio','🧞'],['unicornio','Unicornio','🦄'],
    ['dragón','Dragón','🐉'],['sirena','Sirena','🧜‍♀️'],['dinosaurio','Dinosaurio','🦕']
  ]],
  ['bosque',[
    ['camaleón','Camaleón','camaleón'],['ardilla','Ardilla','🐿️'],['erizo','Erizo','🦔'],
    ['murciélago','Murciélago','🦇'],['mariposa','Mariposa','🦋'],['mariquita','Mariquita','🐞']
  ]],
  ['mar',[
    ['tiburón','Tiburón','🦈'],['delfín','Delfín','🐬'],['pulpo','Pulpo','🐙'],
    ['medusa','Medusa','🪼'],['cangrejo','Cangrejo','🦀'],['langosta','Langosta','🦞']
  ]],
  ['naturaleza',[
    ['arcoíris','Arcoíris','🌈'],['volcán','Volcán','🌋'],['tornado','Tornado','🌪️'],
    ['girasol','Girasol','🌻'],['cactus','Cactus','🌵'],['coponieve','Copo de nieve','❄️']
  ]],
  ['viaje',[
    ['helicóptero','Helicóptero','🚁'],['velero','Velero','⛵'],['cohete','Cohete','🚀'],
    ['locomotora','Locomotora','🚂'],['bicicleta','Bicicleta','🚲'],['monopatín','Monopatín','🛹']
  ]],
  ['objetos',[
    ['paraguas','Paraguas','☂️'],['megáfono','Megáfono','📣'],['telescopio','Telescopio','🔭'],
    ['brújula','Brújula','🧭'],['microscopio','Microscopio','🔬'],['acordeón','Acordeón','🪗']
  ]],
  ['expresiones',[
    ['relojarena','Reloj de arena','⌛'],['arbolnavidad','Árbol de Navidad','🎄'],
    ['muneconieve','Muñeco de nieve','⛄'],['bolacristal','Bola de cristal','🔮'],
    ['montanarusa','Montaña rusa','🎢'],['varitamagica','Varita mágica','🪄']
  ]]
];

export const advancedWords=groups.flatMap(([group,items])=>items.map(([id,text],index)=>({
  id:'vocabulario-'+id,text,correct:0,group,
  choices:[0,1,3,5].map(offset=>items[(index+offset)%items.length])
    .map(([,label,icon])=>({label,art:[icon],layout:'pair'}))
})));
