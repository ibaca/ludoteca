// Vector alternatives share an outline and scale, independent of OS emoji art.
const colors={rojo:'#dc3737',azul:'#2c69d6',verde:'#21845a',amarillo:'#f6ce37',
  naranja:'#f28731',morado:'#934eb8',marrón:'#9c644a',negro:'#252536',blanco:'#fff'};
const shapes=[
  '<circle cx="24" cy="24" r="16"/>',
  '<rect x="9" y="9" width="30" height="30" rx="1"/>',
  '<path d="M24 7 42 39H6Z"/>',
  '<path d="m24 5 5.7 12.5 13.6 1.7-10 9.3 2.6 13.5L24 35.4l-11.9 6.6 2.6-13.5-10-9.3 13.6-1.7Z"/>'
];
export function speedFigure(shape,color) {
  if(!Number.isInteger(shape)||!shapes[shape]||!Object.hasOwn(colors,color))return '';
  return '<svg class="speed-figure-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="'+colors[color]+
    '" stroke="#303044" stroke-width="1.7" stroke-linejoin="round">'+shapes[shape]+'</svg>';
}

export function emojiArt({art,layout,shape,color}) {
  if(layout==='figure')return speedFigure(shape,color);
  return '<span class="speed-art speed-art--'+layout+'" aria-hidden="true">'+
    art.map((icon,index)=>(index&&layout==='chain'?'<span class="speed-arrow">→</span>':'')+'<span>'+icon+'</span>').join('')+'</span>';
}
