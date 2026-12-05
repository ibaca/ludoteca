import {personalizeExercise} from './character-names.js';
const rows=[
['literal',1,'{{A:Luna}} tiene un gato. El gato duerme en una caja.','¿Dónde duerme el gato?','En una caja','En el jardín','En una cama','Lee la segunda frase.'],
['literal',1,'{{A:Leo}} lleva una gorra roja.','¿De qué color es la gorra?','Roja','Azul','Verde','Busca el color.'],
['inference',1,'{{A:Ana}} tiene frío. Se pone un abrigo.','¿Para qué se pone el abrigo?','Para tener calor','Para nadar','Para dormir','Piensa en el frío.'],
['inference',1,'El suelo está mojado. {{A:Eva}} abre su paraguas.','¿Qué tiempo hace probablemente?','Llueve','Nieva','Hace sol','Piensa para qué sirve el paraguas.'],
['vocabulary',1,'El perro está contento. Mueve la cola.','¿Qué significa contento?','Alegre','Triste','Enfadado','Piensa en cómo se siente.'],
['sequence',1,'{{A:Pablo}} se lava las manos. Luego come pan.','¿Qué hace primero?','Se lava las manos','Come pan','Se duerme','Busca la primera acción.'],
['literal',2,'Una rana verde vive junto al río. Cada mañana salta sobre una piedra.','¿Sobre qué salta?','Una piedra','Una flor','Una mesa','Lee la última frase.'],
['inference',2,'{{A:Nora}} busca su pelota por toda la casa. Al verla debajo de la cama, sonríe.','¿Por qué sonríe {{A:Nora}}?','Ha encontrado la pelota','Tiene sueño','Va a comer','¿Qué estaba buscando?'],
['vocabulary',2,'El camino era estrecho. Solo cabía una persona.','¿Qué significa estrecho?','Poco ancho','Muy largo','Muy alto','Solo cabe una persona.'],
['sequence',2,'El unicornio recoge flores. Después las pone en un vaso y se lo lleva a su amiga.','¿Qué hace antes de llevar el vaso?','Pone las flores en el vaso','Se va a dormir','Bebe agua','Busca la palabra después.'],
['literal',3,'En el bosque, una ardilla guarda tres nueces debajo de un árbol porque quiere comerlas mañana.','¿Cuántas nueces guarda?','Tres','Dos','Cinco','Busca el número.'],
['inference',3,'{{A:Marcos}} dejó su helado al sol mientras jugaba. Cuando regresó, solo quedaba líquido en el plato.','¿Qué le pasó al helado?','Se derritió','Se congeló','Se hizo más grande','Piensa en el calor del sol.'],
['vocabulary',3,'La tortuga avanzaba despacio, mientras el conejo corría deprisa por el sendero.','¿Qué significa deprisa?','Rápidamente','En silencio','Con cuidado','Compara al conejo con la tortuga.'],
['sequence',3,'Antes de salir al parque, {{A:Julia}} guardó agua en su mochila. Al llegar, buscó a {{B:Vera}} y se pusieron a jugar.','¿Qué hizo antes de salir?','Guardó agua','Buscó a {{B:Vera}}','Jugó en el parque','Lee el principio.']];
const templates=rows.map(([skill,level,text,question,correct,...rest],i)=>({id:'es-'+(i+1),skill,level,text,question,answers:[correct,...rest.slice(0,2)],correct,hint:rest[2]}));
export const readBaseItems=cast=>templates.map(item=>personalizeExercise(item,cast));
export const items=readBaseItems();
