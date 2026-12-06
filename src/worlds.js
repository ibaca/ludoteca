import {personalizeExercise} from './character-names.js';
export const worlds = [
  {id:'forest',name:'Bosque encantado',icon:'🌳',stickers:['🍄','🦋','🍃'],invitation:'Sigue las huellas entre los árboles.'},
  {id:'sparkles',name:'Unicornios y brilli brilli',icon:'🦄',stickers:['✨','🌈','⭐'],invitation:'Cruza el arcoíris y busca estrellas.'},
  {id:'dinos',name:'Valle de los dinosaurios',icon:'🦕',stickers:['🥚','🌿','🦴'],invitation:'Sigue las huellas de los dinosaurios.'},
  {id:'pirates',name:'Isla pirata',icon:'🏴‍☠️',stickers:['⚓','🦜','🗺️'],invitation:'Despliega el mapa y busca el tesoro.'}
];
export const getWorld = id => worlds.find(world=>world.id===id)??worlds[0];

const rows = [
 ['sparkles','star','literal',1,'{{A:Nina}} es un unicornio. Tiene una estrella en la cola.','¿Dónde tiene la estrella?','En la cola','En la pata','En la oreja','Lee la última frase.',1],
 ['sparkles','boots','sequence',1,'{{A:Lía}} se pone las botas. Luego salta sobre un charco rosa.','¿Qué hace primero?','Se pone las botas','Salta sobre un charco','Se quita las botas','Busca lo que ocurre antes de «Luego».',0],
 ['sparkles','cloud','inference',2,'Una nube tapa el arcoíris. {{A:Lía}} sopla, pero la nube no se mueve. Se sienta a esperar que salga el sol.','¿Por qué espera a que salga el sol?','Para poder ver el arcoíris','Para ponerse las botas','Para que empiece a nevar','¿Qué está tapando la nube?',0],
 ['sparkles','beads','vocabulary',2,'{{A:Sol}} recoge cuentas brillantes. Las pasa por un hilo y hace una pulsera para su unicornio, {{B:Menta}}.','¿Qué son las cuentas en este cuento?','Piezas pequeñas para hacer la pulsera','Los nombres de las estrellas','Los saltos del unicornio','Busca qué cosas pasan por el hilo.',1],
 ['sparkles','night','literal',3,'Al caer la noche, {{A:Nina}} lleva un farol al puente. Allí encuentra tres estrellas dormidas. Las coloca en una cesta y las lleva hasta la cima de una colina.','¿Dónde encuentra las estrellas?','En el puente','En la cima de la colina','Dentro de una casa','Busca dónde está {{A:Nina}} cuando las encuentra.',1],
 ['sparkles','rainbow','sequence',3,'Antes de cruzar el arcoíris, {{A:Sara}} ata un cascabel a su mochila. Al llegar al otro lado, escucha un tintineo y ve que un unicornio la ha seguido.','¿Qué hizo {{A:Sara}} antes de cruzar?','Ató un cascabel a la mochila','Escuchó un tintineo','Vio un unicornio','Fíjate en lo que viene justo después de «Antes».',0],
 ['dinos','fern','literal',1,'{{A:Tito}} es un dinosaurio. Come hojas de un helecho.','¿Qué come {{A:Tito}}?','Hojas','Piedras','Huevos','Lee la segunda frase.',1],
 ['dinos','rain','inference',1,'Llueve mucho. El dinosaurio se mete en una cueva.','¿Para qué entra en la cueva?','Para no mojarse','Para ver el sol','Para volar','¿Qué tiempo hace fuera?',0],
 ['dinos','tracks','vocabulary',2,'{{A:Ada}} encuentra huellas enormes junto al lago. Una de ellas es tan grande que caben sus dos botas dentro.','¿Qué significa «enormes»?','Muy grandes','Muy nuevas','Muy redondas','Imagina dos botas dentro de una huella.',0],
 ['dinos','egg','sequence',2,'La cría rompe el cascarón. Luego asoma la cabeza y, por último, sale del huevo.','¿Qué hace antes de salir del huevo?','Asoma la cabeza','Se va al lago','Busca hojas','Busca qué pasa justo después de «Luego».',1],
 ['dinos','nest','inference',3,'En el valle, un dinosaurio duerme junto a su nido. {{A:Vega}} oye un crujido cerca y se detiene. No quiere que la madre se asuste y se marche.','¿Por qué se detiene {{A:Vega}}?','Para no asustar a la madre','Porque quiere abrir el huevo','Porque está buscando el lago','Vuelve a leer la última frase.',2],
 ['dinos','river','literal',3,'{{A:Bruno}} ve tres dinosaurios al amanecer. Dos caminan hacia el río para beber agua. El más pequeño espera junto a una roca hasta que los otros vuelven.','¿Dónde espera el más pequeño?','Junto a una roca','Dentro del río','Debajo de un árbol','Fíjate en la última frase.',2],
 ['pirates','parrot','literal',1,'{{A:Luz}} tiene un loro en su barco. El loro se llama Coco.','¿Cómo se llama el loro?','Coco','{{A:Luz}}','{{B:Tito}}','Busca el nombre en la última frase.',1],
 ['pirates','sail','sequence',1,'{{A:Noa}} sube al barco. Luego abre el mapa.','¿Qué hace primero {{A:Noa}}?','Sube al barco','Abre el mapa','Llama al loro','Lee la primera frase.',0],
 ['pirates','cove','vocabulary',2,'El barco entra en una cala, un rincón pequeño de la costa donde el agua está tranquila. Allí la tripulación baja a tierra.','¿Qué es una cala?','Un rincón de la costa','Una parte de la vela','Una caja de madera','El texto lo explica después de la coma.',0],
 ['pirates','treasure','inference',2,'En el mapa hay una cruz roja justo al lado de una palmera. {{A:Ada}} prepara una pala y camina hacia ese árbol.','¿Para qué lleva la pala?','Para cavar donde marca el mapa','Para trepar a la palmera','Para remar en el barco','Mira dónde está dibujada la cruz.',0],
 ['pirates','box','literal',3,'La tripulación encuentra un cofre entre dos rocas. Al abrirlo, no ve monedas: encuentra cartas de niños de otras islas. {{A:Luz}} decide leerlas en voz alta.','¿Qué hay dentro del cofre?','Cartas','Monedas','Piedras','Busca lo que encuentran al abrirlo.',1],
 ['pirates','lighthouse','inference',3,'Sale niebla y desde el barco ya no se ve el puerto. De pronto se enciende la luz del faro. La capitana gira el timón hacia la luz.','¿Por qué gira hacia el faro?','La luz le indica dónde está el puerto','Le molesta la niebla y quiere dormir','Quiere encontrar un loro','Piensa en qué le ayuda a ver la luz.',1]
];
const worldTemplates=rows.map(([world,id,skill,level,text,question,correct,a,b,hint,evidence])=>({
  id:world+'-'+id,world,skill,level,text,question,correct,answers:[correct,a,b],hint,evidence
}));
export function readingsFor(world,items) {
  const id=getWorld(world).id;
  return items.filter(item=>!item.world||item.world===id);
}
export const readWorldItems=cast=>worldTemplates.map(item=>personalizeExercise(item,cast));
export const worldItems=readWorldItems();
