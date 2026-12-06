const themes={
  forest:{emoji:['🍃','🦋','🍄','🌼'],colors:['#66a85c','#e7b64c','#70bb99']},
  sparkles:{emoji:['✨','🌈','🦄','⭐'],colors:['#eb74c4','#ac63dc','#ffbfde']},
  dinos:{emoji:['🦕','🌿','🥚','🦴'],colors:['#88ad44','#e9a644','#6cab5c']},
  pirates:{emoji:['🦜','⚓','🪙','🗺️'],colors:['#439fc6','#e6b849','#83d2df']}
};
const trajectories=[
  [-34,-12,-12],[-20,15,12],[22,-15,-10],[34,8,15],
  [-44,8,-14],[-30,20,-7],[-13,-19,-12],[12,17,7],[32,-23,10],[44,-8,17]
];
const wideTrajectories=[
  [-39,-36,-18],[38,-37,14],[-40,29,-14],[40,31,16],
  [-45,-13,-12],[-40,12,10],[-23,-43,-8],[-15,40,9],[18,-44,8],[22,40,14],
  [45,-12,-12],[44,12,8],[-31,-20,12],[32,-23,-10],[-29,36,-11],[29,36,14]
];

export function celebrationTheme(world) {
  return Object.hasOwn(themes,world)?themes[world]:themes.forest;
}

// Reusable, non-interactive decoration. Nothing about the lesson or score lives here.
export function playCelebration(anchor,{world=anchor?.ownerDocument?.body?.dataset.world,wide=false}={}) {
  const doc=anchor?.ownerDocument;
  if(!doc||doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return null;
  anchor.querySelector(':scope > .celebration')?.remove();
  anchor.classList.add('celebration-anchor');
  const theme=celebrationTheme(world);
  const burst=doc.createElement('span');
  burst.className='celebration'+(wide?' celebration-wide':'');
  burst.setAttribute('aria-hidden','true');
  burst.style.setProperty('--burst-ring',theme.colors[0]);
  burst.style.setProperty('--burst-light',theme.colors[2]);
  const ring=doc.createElement('span');
  ring.className='celebration-ring';
  burst.append(ring);
  if(wide){
    const echo=doc.createElement('span');
    echo.className='celebration-ring celebration-echo';
    burst.append(echo);
  }
  for(const [index,[x,y,spin]] of (wide?wideTrajectories:trajectories).entries()){
    const particle=doc.createElement('span');
    const emoji=theme.emoji[index];
    particle.className=emoji?'celebration-particle':'celebration-particle celebration-dot';
    if(emoji)particle.textContent=emoji;
    particle.style.setProperty('--burst-x',String(x)+'cqi');
    particle.style.setProperty('--burst-y',String(y)+(wide?'cqb':'px'));
    particle.style.setProperty('--burst-spin',String(spin)+'deg');
    particle.style.setProperty('--burst-dot',theme.colors[index%theme.colors.length]);
    particle.style.setProperty('--burst-delay',String((index%3)*32)+'ms');
    burst.append(particle);
  }
  anchor.append(burst);
  const timer=doc.defaultView?.setTimeout(()=>burst.remove(),wide?1350:920);
  return ()=>{
    doc.defaultView?.clearTimeout(timer);
    burst.remove();
  };
}
