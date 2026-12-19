// Draw all options with the same native emoji style. Stacks preserve spatial relations.
const emoji=icon=>'<span class="speed-pictogram">'+icon+'</span>';
const arrow='<span class="speed-arrow">→</span>';
const row=content=>'<span class="speed-art-row">'+content+'</span>';

export function emojiArt({art,layout}) {
  const count=art.length;
  const arrangement=count===1?'single':layout;
  let content;
  if(count===1)content=emoji(art[0]);
  else if(layout==='pair')content=row(art.map(emoji).join(''));
  else if(layout==='stack')content=art.map(icon=>row(emoji(icon))).join('');
  else if(layout==='chain')content=row(emoji(art[0])+arrow+emoji(art[1]))+row(arrow+emoji(art[2]));
  else {
    const split=count===4?2:1;
    content=row(art.slice(0,split).map(emoji).join(''))+row(art.slice(split).map(emoji).join(''));
  }
  return '<span class="speed-art speed-art--'+arrangement+'" aria-hidden="true">'+content+'</span>';
}
