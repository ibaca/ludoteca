export function countWords(text) {
  return String(text??'').match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)?.length??0;
}
const dayKey=date=>[
  date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')
].join('-');
export function recordTime(profile,start,end,visible) {
  if(end<=start)return;
  profile.playTime??={};
  while(start<end) {
    const date=new Date(start);
    const midnight=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1).getTime();
    const until=Math.min(midnight,end);
    const day=profile.playTime[dayKey(date)]??={visibleMs:0,totalMs:0};
    day.totalMs+=until-start;
    if(visible)day.visibleMs+=until-start;
    start=until;
  }
}
export function gameClock({now,visible,persist}) {
  let profile,mode,since,showing,suspended=false;
  function flush() {
    if(!profile||!mode||suspended)return;
    const end=now();
    if(end>since){recordTime(profile,since,end,showing);persist();}
    since=end;
  }
  return {
    change(nextProfile,nextMode) {
      if(profile===nextProfile&&mode===nextMode)return;
      flush();profile=nextProfile;mode=nextMode;since=now();showing=visible();
    },
    visibility(){flush();showing=visible();},
    suspend(){flush();suspended=true;},
    resume(){suspended=false;since=now();showing=visible();},
    flush
  };
}
export function summarize(profile,items,period='all',now=new Date()) {
  const cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(period==='week'?6:0));
  const dayCutoff=dayKey(cutoff);
  const recent=event=>period==='all'||event.at>=cutoff.getTime();
  const lengths=new Map(items.map(item=>[item.id,countWords(item.text)]));
  const totals={games:0,practice:0,pizza:0,lantern:0,elves:0,readings:0,words:0,visibleMs:0,totalMs:0,hints:0,skips:0};
  for(const [date,day] of Object.entries(profile.playTime??{})) {
    if(period!=='all'&&date<dayCutoff)continue;
    totals.visibleMs+=day.visibleMs;
    totals.totalMs+=day.totalMs;
  }
  for(const e of profile.events) {
    if(!recent(e))continue;
    if(e.type==='session.completed')totals.practice++;
    if(e.type==='pizza.completed')totals.pizza++;
    if(e.type==='lantern.completed')totals.lantern++;
    if(e.type==='elves.completed')totals.elves++;
    if(e.type==='completed'||e.type==='pizza.chapter'||e.type==='lantern.chapter'||e.type==='elves.chapter') {
      totals.readings++;
      totals.words+=e.words??lengths.get(e.item)??0;
      if(e.type==='completed'&&e.timeSource!=='clock') {
        totals.visibleMs+=e.visibleMs??0;
        totals.totalMs+=e.elapsedMs??0;
      }
    }
    if(e.type==='hint'||e.type==='pizza.hint'||e.type==='lantern.hint'||e.type==='elves.hint')totals.hints++;
    if(e.type==='skipped'||e.type==='pizza.skipped'||e.type==='lantern.skipped'||e.type==='elves.skipped')totals.skips++;
  }
  totals.games=totals.practice+totals.pizza+totals.lantern+totals.elves;
  return totals;
}
export function duration(ms){
  const seconds=Math.floor(ms/1000), hours=Math.floor(seconds/3600), mins=Math.floor(seconds/60)%60;
  if(hours)return hours+' h '+mins+' min';
  if(mins)return mins+' min '+seconds%60+' s';
  return seconds+' s';
}
