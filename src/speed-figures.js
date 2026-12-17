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

// The generic lizard emoji lacks the chameleon's telltale curled tail and raised eye.
const chameleon='<svg viewBox="0 0 48 48" width="1.25em" height="1.25em" aria-hidden="true" focusable="false" style="vertical-align:middle">'+
  '<path d="M3 39q19 1 43-6" fill="none" stroke="#805733" stroke-width="2.8" stroke-linecap="round"/>'+
  '<path d="M32 25c15-8 17 12 7 11-5-.5-5-7 0-7" fill="none" stroke="#31704c" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M10 25c0-6 7-14 16-14 6 0 10 5 10 13-7 6-16 7-24 4Z" fill="#6ab754" stroke="#286246" stroke-width="1.6"/>'+
  '<path d="M14 24 6 23 5 19l9-10 5 5-1 8Z" fill="#86c665" stroke="#286246" stroke-width="1.6" stroke-linejoin="round"/>'+
  '<path d="M18 28l-3 6-4 3m16-9 4 5-4 3" fill="none" stroke="#286246" stroke-width="2.2" stroke-linecap="round"/>'+
  '<circle cx="13" cy="17" r="3.5" fill="#ffd95e" stroke="#286246"/><circle cx="12" cy="17" r="1.4" fill="#162927"/></svg>';
// Emoji U+1FACD, drawn inline so older system emoji fonts still show an orca.
const orca='<svg viewBox="0 0 48 48" width="1.25em" height="1.25em" aria-hidden="true" focusable="false" style="vertical-align:middle">'+
  '<path d="M4 28c1-5 8-8 15-8 3-4 4-9 4-14 3 2 6 8 6 14 4 2 7 3 9 2l1-7c2 2 3 5 3 7l5 2c-2 2-5 3-8 3-4 8-15 12-25 11-7-1-11-4-10-10Z" fill="#192a38" stroke="#132332" stroke-width="1.3"/>'+
  '<path d="M7 32c5 2 9 2 15 0 4 0 8-1 13-4-4 5-11 9-21 8-4 0-5-1-7-4Z" fill="#fff"/>'+
  '<ellipse cx="16" cy="25" rx="4" ry="2.6" transform="rotate(-18 16 25)" fill="#fff"/>'+
  '<circle cx="10" cy="27" r="0.8" fill="#b9dbe9"/><path d="M20 30c2 1 5 5 4 9-4-1-7-5-7-7" fill="#192a38"/></svg>';
const draw=icon=>icon==='camaleón'?chameleon:icon==='🫍'?orca:icon;

export function emojiArt({art,layout,shape,color}) {
  if(layout==='figure')return speedFigure(shape,color);
  return '<span class="speed-art speed-art--'+layout+'" aria-hidden="true">'+
    art.map((icon,index)=>(index&&layout==='chain'?'<span class="speed-arrow">→</span>':'')+'<span>'+draw(icon)+'</span>').join('')+'</span>';
}
