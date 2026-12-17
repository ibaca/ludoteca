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
  ]],
  ['personajes',[
    ['zombi','Zombi','🧟'],['mago','Mago','🧙'],['ninja','Ninja','🥷'],
    ['detective','Detective','🕵️'],['astronauta','Astronauta','🧑‍🚀'],['papanoel','Papá Noel','🎅']
  ]],
  ['exploración',[
    ['nidohuevos','Nido con huevos','🪺'],['desierto','Desierto','🏜️'],['planetatierra','Planeta Tierra','🌍'],
    ['cometa','Cometa','☄️'],['isladesierta','Isla desierta','🏝️'],['esquiador','Esquiador','⛷️']
  ]],
  ['animales',[
    ['lobo','Lobo','🐺'],['leopardo','Leopardo','🐆'],['león','León','🦁'],
    ['cocodrilo','Cocodrilo','🐊'],['tiranosaurio','Tiranosaurio','🦖'],['mosquito','Mosquito','🦟']
  ]],
  ['merienda',[
    ['cacahuetes','Cacahuetes','🥜'],['hamburguesa','Hamburguesa','🍔'],['rosquilla','Rosquilla','🍩'],
    ['galleta','Galleta','🍪'],['tarromiel','Tarro de miel','🍯'],['sandía','Sandía','🍉']
  ]],
  ['juguetes',[
    ['medalla','Medalla','🏅'],['pelotafutbol','Pelota de fútbol','⚽'],['yoyó','Yoyó','🪀'],
    ['maracas','Maracas','🪇'],['pompas','Pompas de jabón','🫧'],['peluche','Oso de peluche','🧸']
  ]],
  ['aventura',[
    ['avión','Avión','✈️'],['paracaídas','Paracaídas','🪂'],['botas','Botas de montaña','🥾'],
    ['equipobuceo','Equipo de buceo','🤿'],['canoa','Canoa','🛶'],['tiendacampana','Tienda de campaña','⛺']
  ]],
  ['emociones',[
    ['feliz','Feliz','😄'],['triste','Triste','😢'],['enfadado','Enfadado','😠'],
    ['asustado','Asustado','😨'],['sorprendido','Sorprendido','😮'],['tranquilo','Tranquilo','😌']
  ]],
  ['espacio',[
    ['sol','Sol','☀️'],['luna','Luna','🌙'],['estrella','Estrella','⭐'],
    ['saturno','Saturno','🪐'],['alienígena','Alienígena','👽'],['ovni','Ovni','🛸']
  ]],
  ['misterio',[
    ['calavera','Calavera','💀'],['fantasma','Fantasma','👻'],['vela','Vela','🕯️'],
    ['candado','Candado','🔒'],['lupa','Lupa','🔍'],['linterna','Linterna','🔦']
  ]],
  ['aves',[
    ['gallina','Gallina','🐔'],['cisne','Cisne','🦢'],['pavoreal','Pavo real','🦚'],
    ['flamenco','Flamenco','🦩'],['búho','Búho','🦉'],['loro','Loro','🦜']
  ]],
  ['océano',[
    ['pezglobo','Pez globo','🐡'],['foca','Foca','🦭'],['nutria','Nutria','🦦'],
    ['pingüino','Pingüino','🐧'],['calamar','Calamar','🦑'],['coral','Coral','🪸']
  ]],
  ['bichos',[
    ['hormiga','Hormiga','🐜'],['araña','Araña','🕷️'],['caracol','Caracol','🐌'],
    ['abeja','Abeja','🐝'],['grillo','Grillo','🦗'],['escarabajo','Escarabajo','🪲']
  ]]
];

// Preserve checkpoints from the release that briefly included this Emoji 17.0 item.
export const retiredOrca={id:'vocabulario-orca',text:'Orca',correct:0,retired:true};

// Compare Unicode code-point sequences, ignoring text/emoji presentation selectors.
export function pictogramKey(icon) {
  if(icon==='camaleón')return '~'+icon;
  return Array.from(icon.replace(/[\uFE0E\uFE0F]/g,''),char=>char.codePointAt(0).toString(16).padStart(6,'0')).join('-');
}

export const advancedWords=groups.flatMap(([group,items])=>items.map(([id,text],index)=>({
  id:'vocabulario-'+id,text,correct:0,group,
  choices:[0,1,3,5].map(offset=>items[(index+offset)%items.length])
    .map(([,label,icon])=>({label,art:[icon],layout:'pair'}))
}))).sort((a,b)=>{
  const left=pictogramKey(a.choices[a.correct].art[0]),right=pictogramKey(b.choices[b.correct].art[0]);
  return left<right?-1:left>right?1:0;
});
