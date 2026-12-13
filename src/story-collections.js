export const storyCollections=[
  {id:'clasicos',title:'Clásicos de siempre y de estreno',style:'Acuarela de cuaderno',
    blurb:'Dos cuentos tradicionales y uno nuevo, dibujados como en un cuaderno.',target:3},
  {id:'alba',title:'El mundo de Alba',style:'Cuento ilustrado',
    blurb:'Cuatro aventuras de Alba y su unicornio, del palacio a las islas del cielo.',target:4},
  {id:'rulo',title:'Las aventuras de Rulo y Luma',style:'Animación de cuento',blurb:'Un robot y un unicornio entre los faroles del pueblo y los claros del bosque.',target:3},
  {id:'mara',title:'La magia de Mara y Lía',style:'Carboncillo expresivo',blurb:'Una bruja, su hija payasa y un pequeño murciélago junto al río.',target:3},
  {id:'teo',title:'Los mapas imposibles de Teo',style:'3D con trazos de manga',blurb:'Un grumete dibuja un mar de islas con piratas y dinosaurios.',target:3}
];

// Independent of the reader and its saved state: these editions were revised in family conversations.
const familyReviewedStories=new Set(['bruja-arcoiris','alba-cielo']);
export const storyReviewedInFamily=id=>familyReviewedStories.has(id);

export function storyCollectionGroups(cards){
  const sections=storyCollections.map(collection=>({...collection,cards:cards.filter(({entry})=>entry.series===collection.id)}));
  const other=cards.filter(({entry})=>!storyCollections.some(collection=>collection.id===entry.series));
  return [...sections.filter(section=>section.cards.length),
    ...(other.length?[{id:'otros',title:'Más cuentos',cards:other}]:[])];
}
