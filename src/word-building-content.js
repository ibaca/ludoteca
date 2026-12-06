// Fixed, non-personal vocabulary. Use ordinary syllable boundaries and include
// the target exactly once in the short sentence.
export const wordBuildingWords=[
  {id:'queso',level:1,target:'queso',chunks:['que','so'],distractors:['qui','sa'],
    phrase:'El elfo come queso.',icon:'🧀',clue:'Es un alimento que se hace con leche.',focus:'que'},
  {id:'sapo',level:1,target:'sapo',chunks:['sa','po'],distractors:['so','pa'],
    phrase:'El sapo salta al agua.',icon:'🐸',clue:'Es un animal que salta y vive cerca del agua.',focus:'sa'},
  {id:'barco',level:1,target:'barco',chunks:['bar','co'],distractors:['bal','ca'],
    phrase:'El barco cruza el mar.',icon:'⛵',clue:'Viaja por el mar.',focus:'sílaba cerrada'},
  {id:'paquete',level:2,target:'paquete',chunks:['pa','que','te'],distractors:['qui','ta'],
    phrase:'El paquete lleva un lazo.',icon:'📦',clue:'Es una caja envuelta que podemos enviar o regalar.',focus:'que'},
  {id:'equipo',level:2,target:'equipo',chunks:['e','qui','po'],distractors:['que','pa'],
    phrase:'El equipo juega en el parque.',icon:'⚽',clue:'Es un grupo de personas que juegan juntas.',focus:'qui'},
  {id:'tesoro',level:2,target:'tesoro',chunks:['te','so','ro'],distractors:['sa','ra'],
    phrase:'La pirata encuentra un tesoro.',icon:'💎',clue:'Es algo de gran valor que se puede esconder en un cofre.',focus:'tres sílabas'}
];

// A sequence is assembled from IDs, independently of authoring order.
export const wordBuildingSets=[
  {id:'primeras-silabas',wordIds:['queso','sapo','barco','paquete','equipo','tesoro']}
];
export function composeWordSet(set,words=wordBuildingWords) {
  const available=new Map(words.map(word=>[word.id,word]));
  return set.wordIds.map(id=>{
    const word=available.get(id);
    if(!word)throw new Error('Palabra desconocida en '+set.id+': '+id);
    return word;
  });
}
