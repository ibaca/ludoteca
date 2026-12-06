import {personalizeExercise} from './character-names.js';
const rows=[
['es-1','literal',1,'{{A:Luna}} tiene un gato. El gato duerme en una caja.','¿Dónde duerme el gato?','En una caja','En el jardín','En una cama','Lee la segunda frase.',1],
['es-2','literal',1,'{{A:Leo}} lleva una gorra roja.','¿De qué color es la gorra?','Roja','Azul','Verde','Busca el color.',0],
['es-3','inference',1,'{{A:Ana}} tiene frío. Se pone un abrigo.','¿Para qué se pone el abrigo?','Para tener calor','Para nadar','Para dormir','Piensa en el frío.',0],
['es-4','inference',1,'El suelo está mojado. {{A:Eva}} abre su paraguas.','¿Qué tiempo hace probablemente?','Llueve','Nieva','Hace sol','Piensa para qué sirve el paraguas.',1],
['es-5','vocabulary',1,'El perro está contento. Mueve la cola.','¿Qué significa contento?','Alegre','Triste','Enfadado','Piensa en cómo se siente.',1],
['es-6','sequence',1,'{{A:Pablo}} se lava las manos. Luego come pan.','¿Qué hace primero?','Se lava las manos','Come pan','Se duerme','Busca la primera acción.',0],
['es-7','literal',2,'Una rana verde vive junto al río. Cada mañana salta sobre una piedra.','¿Sobre qué salta?','Una piedra','Una flor','Una mesa','Lee la última frase.',1],
['es-8','inference',2,'{{A:Nora}} busca su pelota por toda la casa. Al verla debajo de la cama, sonríe.','¿Por qué sonríe {{A:Nora}}?','Ha encontrado la pelota','Tiene sueño','Va a comer','¿Qué estaba buscando?',1],
['es-9','vocabulary',2,'El camino era estrecho. Solo cabía una persona.','¿Qué significa estrecho?','Poco ancho','Muy largo','Muy alto','Solo cabe una persona.',1],
['es-10','sequence',2,'El unicornio recoge flores. Después las pone en un vaso y se lo lleva a su amiga.','¿Qué hace antes de llevar el vaso?','Pone las flores en el vaso','Se va a dormir','Bebe agua','Busca la palabra después.',1],
['es-11','literal',3,'En el bosque, una ardilla guarda tres nueces debajo de un árbol porque quiere comerlas mañana.','¿Cuántas nueces guarda?','Tres','Dos','Cinco','Busca el número.',0],
['es-12','inference',3,'{{A:Marcos}} dejó su helado al sol mientras jugaba. Cuando regresó, solo quedaba líquido en el plato.','¿Qué le pasó al helado?','Se derritió','Se congeló','Se hizo más grande','Piensa en el calor del sol.',1],
['es-13','vocabulary',3,'La tortuga avanzaba despacio, mientras el conejo corría deprisa por el sendero.','¿Qué significa deprisa?','Rápidamente','En silencio','Con cuidado','Compara al conejo con la tortuga.',0],
['es-14','sequence',3,'Antes de salir al parque, {{A:Julia}} guardó agua en su mochila. Al llegar, buscó a {{B:Vera}} y se pusieron a jugar.','¿Qué hizo antes de salir?','Guardó agua','Buscó a {{B:Vera}}','Jugó en el parque','Lee el principio.',0]];
const templates=rows.map(([id,skill,level,text,question,correct,a,b,hint,evidence])=>({
  id,skill,level,text,question,answers:[correct,a,b],correct,hint,evidence
}));
export const readBaseItems=cast=>templates.map(item=>personalizeExercise(item,cast));
export const items=readBaseItems();
