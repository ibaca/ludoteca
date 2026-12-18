// Each group offers recognizable alternatives without another valid reading of the clue.
// The text is the source of truth for words, letters, filters and dynamic bands.
const groups=[
  ['básico',[
    ['rana','Rana','🐸'],['gato','Gato','🐱'],['perro','Perro','🐶'],['robot','Robot','🤖'],
    ['pato','Pato','🦆'],['oso','Oso','🐻'],['zorro','Zorro','🦊'],['mono','Mono','🐵'],
    ['pizza','pizza','🍕'],['pera','pera','🍐'],['libro','libro','📕'],['llave','llave','🔑'],
    ['pelota','pelota','⚽'],['globo','globo','🎈'],['fresa','fresa','🍓'],['caja','caja','📦'],
    ['dado','dado','🎲'],['silla','silla','🪑'],['flor','flor','🌸'],['regalo','regalo','🎁']
  ]],
  ['escenas',[
    ['conejo','Conejo','🐰'],['tortuga','Tortuga','🐢'],
    ['manzana','manzana','🍎'],['plátano','plátano','🍌'],
    ['vaca','Vaca','🐄'],['oveja','Oveja','🐑'],['leche','leche','🥛'],['huevo','huevo','🥚'],
    ['queso','queso','🧀'],['pájaro','Pájaro','🐦'],['agua','agua','💧'],['pan','pan','🍞'],
    ['zanahoria','zanahoria','🥕'],['telaaraña','tela','🕸️'],['casa','casa','🏠'],
    ['bombero','Bombero','🧑‍🚒'],['fuego','fuego','🔥'],['pintor','Pintor','🧑‍🎨'],['paleta','paleta','🎨']
  ]],
  ['fantasía',[
    ['pirata','Pirata','🏴‍☠️'],['genio','Genio','🧞'],['unicornio','Unicornio','🦄'],
    ['dragón','Dragón','🐉'],['sirena','Sirena','🧜‍♀️'],['dinosaurio','Dinosaurio','🦕']
  ]],
  ['bosque',[
    ['camaleón','Camaleón','🦎'],['ardilla','Ardilla','🐿️'],['erizo','Erizo','🦔'],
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
    ['medalla','Medalla','🏅'],['pelotafutbol','Pelota de fútbol',null,'pelota'],['yoyó','Yoyó','🪀'],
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
  return Array.from(icon.replace(/[\uFE0E\uFE0F]/g,''),char=>char.codePointAt(0).toString(16).padStart(6,'0')).join('-');
}

// A pictogram is declared once. Another reading of the same symbol refers to it by ID.
const lexicon=groups.flatMap(([group,items])=>items.map(([id,text,icon,ref])=>({id,text,icon,ref,group})));
export const vocabularyPictograms=Object.fromEntries(lexicon.filter(entry=>!entry.ref).map(({id,icon})=>[id,icon]));
export const vocabularyFigures=Object.fromEntries(lexicon.map(({id,text,ref})=>[id,[vocabularyPictograms[ref??id],text]]));

function wordItems(group,items) {
  const basic=group==='básico';
  const offsets=basic?[0,1,6,13]:[0,1,3,5];
  const label=item=>basic?item.text[0].toLocaleUpperCase('es')+item.text.slice(1):item.text;
  return items.map((item,index)=>({
    id:(basic?'palabra-':'vocabulario-')+item.id,text:label(item),correct:0,...(basic?{}:{group}),
    choices:offsets.map(offset=>items[(index+offset)%items.length])
      .map(other=>({label:label(other),art:[vocabularyFigures[other.id][0]],layout:'pair'}))
  }));
}

export const singleWords=wordItems('básico',lexicon.filter(entry=>entry.group==='básico'));
export const advancedWords=groups.filter(([group])=>group!=='básico'&&group!=='escenas')
  .flatMap(([group])=>wordItems(group,lexicon.filter(entry=>entry.group===group))).sort((a,b)=>{
    const left=pictogramKey(a.choices[a.correct].art[0]),right=pictogramKey(b.choices[b.correct].art[0]);
    return left<right?-1:left>right?1:0;
  });
