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
    ['telaaraña','tela','🕸️'],
    ['bombero','Bombero','🧑‍🚒'],
    ['pintor','Pintor','🧑‍🎨'],
    ['paleta','paleta','🎨']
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
  ]],
  ['básico:cuerpo',[
    ['mano','Mano','✋'],['pie','Pie','🦶'],
    ['ojo','Ojo','👁️'],['oreja','Oreja','👂'],
    ['nariz','Nariz','👃'],['boca','Boca','👄'],
    ['diente','Diente','🦷'],['lengua','Lengua','👅']
  ]],
  ['básico:casa',[
    ['cama','Cama','🛏️'],['sofá','Sofá','🛋️'],
    ['puerta','Puerta','🚪'],['ducha','Ducha','🚿'],
    ['jabón','Jabón','🧼'],['cubo','Cubo','🪣'],
    ['escoba','Escoba','🧹'],['espejo','Espejo','🪞']
  ]],
  ['básico:escuela',[
    ['lápiz','Lápiz','✏️'],['regla','Regla','📏'],
    ['papel','Papel','📄'],['tijeras','Tijeras','✂️'],
    ['mochila','Mochila','🎒'],['cuaderno','Cuaderno','📓']
  ]],
  ['básico:ropa',[
    ['gorra','Gorra','🧢'],['bolso','Bolso','👜'],
    ['gafas','Gafas','👓'],['vestido','Vestido','👗'],
    ['camiseta','Camiseta','👕'],['zapato','Zapato','👞']
  ]],
  ['básico:fruta',[
    ['coco','Coco','🥥'],['uvas','Uvas','🍇'],
    ['limón','Limón','🍋'],['kiwi','Kiwi','🥝'],
    ['mango','Mango','🥭'],['melón','Melón','🍈']
  ]],
  ['básico:comida',[
    ['arroz','Arroz','🍚'],['maíz','Maíz','🌽'],
    ['taza','Taza','☕'],['tomate','Tomate','🍅'],
    ['patata','Patata','🥔'],['helado','Helado','🍦']
  ]],
  ['básico:animales',[
    ['pez','Pez','🐟'],['ratón','Ratón','🐭'],
    ['tigre','Tigre','🐯'],['burro','Burro','🫏'],
    ['cerdo','Cerdo','🐷'],['caballo','Caballo','🐴']
  ]],
  ['básico:entorno',[
    ['árbol','Árbol','🌳'],['seta','Seta','🍄'],
    ['nube','Nube','☁️'],['rayo','Rayo','⚡'],
    ['ola','Ola','🌊'],['playa','Playa','🏖️']
  ]],
  ['básico:transporte',[
    ['coche','Coche','🚗'],['moto','Moto','🏍️'],
    ['barco','Barco','🚢'],['tren','Tren','🚆'],
    ['camión','Camión','🚚'],['tractor','Tractor','🚜']
  ]],
  ['ropa y aseo',[
    ['pantalón','Pantalón','👖'],['bufanda','Bufanda','🧣'],
    ['guantes','Guantes','🧤'],['calcetines','Calcetines','🧦'],
    ['cepillodientes','Cepillo de dientes','🪥'],['papelhigiénico','Papel higiénico','🧻'],
    ['gafassol','Gafas de sol','🕶️'],['abrigo','Abrigo','🧥']
  ]],
  ['hogar',[
    ['ventana','Ventana','🪟'],['cuchara','Cuchara','🥄'],
    ['esponja','Esponja','🧽'],['cesta','Cesta','🧺'],
    ['salero','Salero','🧂'],['cajaherramientas','Caja de herramientas','🧰'],
    ['madejalana','Madeja de lana','🧶'],['maletaviaje','Maleta de viaje','🧳']
  ]],
  ['huerto',[
    ['cebolla','Cebolla','🧅'],['brócoli','Brócoli','🥦'],
    ['pepino','Pepino','🥒'],['berenjena','Berenjena','🍆'],
    ['pimiento','Pimiento','🫑'],['cerezas','Cerezas','🍒'],
    ['arándanos','Arándanos','🫐'],['melocotón','Melocotón','🍑']
  ]],
  ['cocina',[
    ['espaguetis','Espaguetis','🍝'],['sándwich','Sándwich','🥪'],
    ['cruasán','Cruasán','🥐'],['chocolate','Chocolate','🍫'],
    ['piruleta','Piruleta','🍭'],['palomitas','Palomitas','🍿'],
    ['tartacumpleaños','Tarta de cumpleaños','🎂'],['zumo','Zumo','🧃']
  ]],
  ['sabana',[
    ['elefante','Elefante','🐘'],['jirafa','Jirafa','🦒'],
    ['cebra','Cebra','🦓'],['rinoceronte','Rinoceronte','🦏'],
    ['hipopótamo','Hipopótamo','🦛'],['gorila','Gorila','🦍'],
    ['koala','Koala','🐨'],['canguro','Canguro','🦘']
  ]],
  ['ciudad',[
    ['autobús','Autobús','🚌'],['camionbomberos','Camión de bomberos','🚒'],
    ['cochepolicía','Coche de policía','🚓'],['cochecarreras','Coche de carreras','🏎️'],
    ['ambulancia','Ambulancia','🚑'],['patinete','Patinete','🛴'],
    ['sillaruedas','Silla de ruedas','🦽'],['semáforo','Semáforo','🚦']
  ]],
  ['tecnología',[
    ['camarafotos','Cámara de fotos','📷'],['teléfonomóvil','Teléfono móvil','📱'],
    ['mandovideojuegos','Mando de videojuegos','🎮'],['auriculares','Auriculares','🎧'],
    ['ordenadorportátil','Ordenador portátil','💻'],['relojpulsera','Reloj de pulsera','⌚'],
    ['despertador','Despertador','⏰'],['impresora','Impresora','🖨️']
  ]],
  ['música',[
    ['guitarraeléctrica','Guitarra eléctrica','🎸'],['tambor','Tambor','🥁'],
    ['violín','Violín','🎻'],['trompeta','Trompeta','🎺'],
    ['saxofón','Saxofón','🎷'],['flauta','Flauta','🪈']
  ]],
  ['deporte',[
    ['pelotatenis','Pelota de tenis','🎾'],['balónbaloncesto','Balón de baloncesto','🏀'],
    ['pelotabéisbol','Pelota de béisbol','⚾'],['balónrugby','Balón de rugby','🏉'],
    ['guanteboxeo','Guante de boxeo','🥊'],['trofeo','Trofeo','🏆']
  ]],
  ['paisaje',[
    ['nubelluvia','Nube de lluvia','🌧️'],['cubohielo','Cubo de hielo','🧊'],
    ['palmera','Palmera','🌴'],['montaña','Montaña','⛰️'],
    ['caracola','Caracola','🐚'],['roca','Roca','🪨']
  ]],
  ['cuento',[
    ['castillo','Castillo','🏰'],['corona','Corona','👑'],
    ['princesa','Princesa','👸'],['príncipe','Príncipe','🤴'],
    ['hada','Hada','🧚'],['vampiro','Vampiro','🧛']
  ]],
  ['básico:cuerpo:2',[
    ['brazo','Brazo','💪'],['pierna','Pierna','🦵'],
    ['hueso','Hueso','🦴'],['corazón','Corazón','🫀'],
    ['cerebro','Cerebro','🧠'],['pulmones','Pulmones','🫁'],
    ['sangre','Sangre','🩸']
  ]],
  ['básico:salud',[
    ['tirita','Tirita','🩹'],['jeringa','Jeringa','💉'],
    ['pastilla','Pastilla','💊'],['termómetro','Termómetro','🌡️'],
    ['muleta','Muleta','🩼'],['médico','Médico','🧑‍⚕️']
  ]],
  ['básico:casa:2',[
    ['bañera','Bañera','🛁'],['retrete','Retrete','🚽'],
    ['peine','Peine','🪮'],['bombilla','Bombilla','💡'],
    ['cuadro','Cuadro','🖼️'],['planta','Planta','🪴']
  ]],
  ['básico:casa:3',[
    ['plato','Plato','🍽️'],['cuchillo','Cuchillo','🔪'],
    ['cuenco','Cuenco','🥣'],['olla','Olla','🍲'],
    ['sartén','Sartén','🍳'],['vaso','Vaso','🥤'],
    ['biberón','Biberón','🍼'],['tetera','Tetera','🫖'],
    ['tarro','Tarro','🫙']
  ]],
  ['básico:escuela:2',[
    ['bolígrafo','Bolígrafo','🖊️'],['pincel','Pincel','🖌️'],
    ['cera','Cera','🖍️'],['clip','Clip','📎'],
    ['sobre','Sobre','✉️'],['calendario','Calendario','📅'],
    ['carpeta','Carpeta','📁'],['mapa','Mapa','🗺️']
  ]],
  ['básico:ropa:2',[
    ['sombrero','Sombrero','👒'],['bikini','Bikini','👙'],
    ['bañador','Bañador','🩱'],['sandalia','Sandalia','👡'],
    ['bota','Bota','👢'],['zapatilla','Zapatilla','👟'],
    ['corbata','Corbata','👔'],['anillo','Anillo','💍']
  ]],
  ['básico:fruta:2',[
    ['manzana','manzana','🍎'],['plátano','plátano','🍌'],
    ['naranja','Naranja','🍊'],['piña','Piña','🍍'],
    ['lima','Lima','🍋‍🟩'],['aguacate','Aguacate','🥑'],
    ['aceituna','Aceituna','🫒']
  ]],
  ['básico:comida:2',[
    ['leche','leche','🥛'],['huevo','huevo','🥚'],
    ['queso','queso','🧀'],['agua','agua','💧'],
    ['pan','pan','🍞'],['zanahoria','zanahoria','🥕']
  ]],
  ['básico:comida:3',[
    ['filete','Filete','🥩'],['pollo','Pollo','🍗'],
    ['beicon','Beicon','🥓'],['ensalada','Ensalada','🥗'],
    ['mantequilla','Mantequilla','🧈'],['gofre','Gofre','🧇'],
    ['tortitas','Tortitas','🥞']
  ]],
  ['básico:comida:4',[
    ['ajo','Ajo','🧄'],['lechuga','Lechuga','🥬'],
    ['judías','Judías','🫘'],['guisantes','Guisantes','🫛'],
    ['castaña','Castaña','🌰'],['calabaza','Calabaza','🎃']
  ]],
  ['básico:animales:2',[
    ['conejo','Conejo','🐰'],['tortuga','Tortuga','🐢'],
    ['vaca','Vaca','🐄'],['oveja','Oveja','🐑'],
    ['pájaro','Pájaro','🐦'],['cabra','Cabra','🐐']
  ]],
  ['básico:animales:3',[
    ['gallo','Gallo','🐓'],['pollito','Pollito','🐤'],
    ['pavo','Pavo','🦃'],['ganso','Ganso','🪿'],
    ['paloma','Paloma','🕊️'],['águila','Águila','🦅']
  ]],
  ['básico:animales:4',[
    ['ciervo','Ciervo','🦌'],['búfalo','Búfalo','🐃'],
    ['camello','Camello','🐪'],['llama','Llama','🦙'],
    ['panda','Panda','🐼'],['castor','Castor','🦫'],
    ['mapache','Mapache','🦝'],['ballena','Ballena','🐋']
  ]],
  ['básico:animales:5',[
    ['gusano','Gusano','🪱'],['mosca','Mosca','🪰'],
    ['escorpión','Escorpión','🦂'],['serpiente','Serpiente','🐍'],
    ['cucaracha','Cucaracha','🪳'],['orangután','Orangután','🦧']
  ]],
  ['básico:entorno:2',[
    ['pino','Pino','🌲'],['hoja','Hoja','🍃'],
    ['ramo','Ramo','💐'],['rosa','Rosa','🌹'],
    ['tulipán','Tulipán','🌷'],['trébol','Trébol','☘️']
  ]],
  ['básico:entorno:3',[
    ['fuego','fuego','🔥'],['nieve','Nieve','🌨️'],
    ['niebla','Niebla','🌫️'],['viento','Viento','🌬️'],
    ['puente','Puente','🌉'],['fuente','Fuente','⛲']
  ]],
  ['básico:transporte:2',[
    ['taxi','Taxi','🚕'],['metro','Metro','🚇'],
    ['tranvía','Tranvía','🚊'],['furgoneta','Furgoneta','🚐'],
    ['ancla','Ancla','⚓'],['grúa','Grúa','🏗️']
  ]],
  ['básico:ciudad',[
    ['casa','casa','🏠'],['hotel','Hotel','🏨'],
    ['hospital','Hospital','🏥'],['colegio','Colegio','🏫'],
    ['iglesia','Iglesia','⛪'],['tienda','Tienda','🏪'],
    ['gasolinera','Gasolinera','⛽'],['carretera','Carretera','🛣️']
  ]],
  ['básico:objetos',[
    ['puzle','Puzle','🧩'],['patín','Patín','🛼'],
    ['diana','Diana','🎯'],['bolos','Bolos','🎳'],
    ['hilo','Hilo','🧵'],['aguja','Aguja','🪡'],
    ['campana','Campana','🔔'],['radio','Radio','📻'],
    ['tele','Tele','📺']
  ]],
  ['básico:herramientas',[
    ['imán','Imán','🧲'],['martillo','Martillo','🔨'],
    ['tornillo','Tornillo','🔩'],['serrucho','Serrucho','🪚'],
    ['pila','Pila','🔋'],['enchufe','Enchufe','🔌'],
    ['hacha','Hacha','🪓']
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

const isBasicGroup=group=>group==='básico'||group.startsWith('básico:');

function wordItems(group,items) {
  const basic=isBasicGroup(group);
  // Keep the original distractors for all previously saved prompts. New
  // basic cohorts use their own six-or-more-item pool.
  const offsets=group==='básico'?[0,1,6,13]:[0,1,3,5];
  const label=item=>basic?item.text[0].toLocaleUpperCase('es')+item.text.slice(1):item.text;
  return items.map((item,index)=>({
    id:(basic?'palabra-':'vocabulario-')+item.id,text:label(item),correct:0,...(basic?{}:{group}),
    choices:offsets.map(offset=>items[(index+offset)%items.length])
      .map(other=>({label:label(other),art:[vocabularyFigures[other.id][0]],layout:'pair'}))
  }));
}

export const singleWords=groups.filter(([group])=>isBasicGroup(group))
  .flatMap(([group])=>wordItems(group,lexicon.filter(entry=>entry.group===group)));
export const advancedWords=groups.filter(([group])=>!isBasicGroup(group)&&group!=='escenas')
  .flatMap(([group])=>wordItems(group,lexicon.filter(entry=>entry.group===group))).sort((a,b)=>{
    const left=pictogramKey(a.choices[a.correct].art[0]),right=pictogramKey(b.choices[b.correct].art[0]);
    return left<right?-1:left>right?1:0;
  });

// Family catalogue is generated from the exact playable prompts, not another
// list of words. Scene-only figures do not become vocabulary challenges.
export function vocabularyCatalogue(){
  const bank=new Map([...singleWords,...advancedWords].map(item=>[item.id,item]));
  const merged=new Map();
  for(const [group,items] of groups.filter(([group])=>group!=='escenas')
    .sort(([a],[b])=>Number(isBasicGroup(b))-Number(isBasicGroup(a)))){
    const basic=isBasicGroup(group);
    const topic=group==='básico'?'Vocabulario inicial':basic?group.split(':')[1]:group;
    const level=basic?'basic':'advanced',key=level+':'+topic;
    if(!merged.has(key))merged.set(key,{group,topic,level,items:[]});
    merged.get(key).items.push(...items.map(([id])=>{
      const item=bank.get((basic?'palabra-':'vocabulario-')+id);
      return {id:item.id,text:item.text,icon:item.choices[item.correct].art[0]};
    }));
  }
  return [...merged.values()].map(group=>({...group,items:group.items.sort((a,b)=>
    pictogramKey(a.icon).localeCompare(pictogramKey(b.icon)))}));
}
