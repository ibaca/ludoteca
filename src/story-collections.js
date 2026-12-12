export const storyCollections=[
  {id:'clasicos',title:'Clásicos de siempre y de estreno',style:'Acuarela de cuaderno',
    blurb:'Dos cuentos tradicionales y uno nuevo, dibujados como en un cuaderno.',target:3},
  {id:'alba',title:'El mundo de Alba',style:'Cuento ilustrado',
    blurb:'Cuatro aventuras de Alba y su unicornio, del palacio a las islas del cielo.',target:4},
  {id:'rulo',title:'Las aventuras de Rulo y Luma',style:'Animación de cuento',target:3},
  {id:'mara',title:'La magia de Mara y Lía',style:'Carboncillo expresivo',target:3},
  {id:'teo',title:'Los mapas imposibles de Teo',style:'3D con trazos de manga',target:3}
];

export function storyCollectionGroups(cards){
  const sections=storyCollections.map(collection=>({...collection,cards:cards.filter(({entry})=>entry.series===collection.id)}));
  const grouped=sections.filter(section=>section.cards.length>1);
  const starter=sections.filter(section=>section.cards.length===1).flatMap(section=>section.cards.map(card=>({...card,seriesTitle:section.title})));
  const other=cards.filter(({entry})=>!storyCollections.some(collection=>collection.id===entry.series));
  return [...grouped,...(starter.length?[{id:'aventuras',title:'Series de aventuras',cards:starter}]:[]),
    ...(other.length?[{id:'otros',title:'Más cuentos',cards:other}]:[])];
}
