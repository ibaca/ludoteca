export function countWords(text) {
  return String(text??'').normalize('NFC').match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)?.length??0;
}
export function readingTextSize(text) {
  const value=String(text??'').normalize('NFC');
  return {words:countWords(value),letters:value.match(/\p{L}/gu)?.length??0};
}
// A long interruption or accidental tap still counts toward volume, not pace.
export const readingPaceLimits=words=>({min:Math.max(250,100*words),max:8000+3000*words});
export function readingPaceExclusion(ms,words,limits=readingPaceLimits(words)) {
  if(!Number.isFinite(ms)||ms<0)return 'no-time';
  const {min,max}=limits;
  return ms<min?'too-short':ms>max?'too-long':null;
}
export function validReadingPace(ms,words) {
  return Number.isFinite(words)&&readingPaceExclusion(ms,words)===null;
}
export const dayKey=date=>[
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
const historicalAdventures=[
  {id:'pizza'},{id:'lantern'},{id:'elves'},{id:'elves-short',metricGroup:'elves'}
];
export function summarize(profile,items,period='all',now=new Date(),adventures=historicalAdventures) {
  const cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(period==='week'?6:0));
  const dayCutoff=dayKey(cutoff);
  const recent=event=>period==='all'||event.at>=cutoff.getTime();
  const lengths=new Map(items.map(item=>[item.id,countWords(item.text)]));
  const groups=new Map(adventures.map(entry=>[entry.id,entry.metricGroup??entry.id]));
  const adventureTotals=new Map([...groups.values()].map(group=>[group,0]));
  const dictations=new Set();
  const totals={dictations:0,games:0,practice:0,readings:0,words:0,visibleMs:0,totalMs:0,hints:0,skips:0};
  for(const [date,day] of Object.entries(profile.playTime??{})) {
    if(period!=='all'&&date<dayCutoff)continue;
    totals.visibleMs+=day.visibleMs;
    totals.totalMs+=day.totalMs;
  }
  for(const e of profile.events) {
    if(!recent(e))continue;
    const [game,stage]=String(e.type).split('.');
    const group=groups.get(game);
    if(e.type==='dictado.completed'&&e.run)dictations.add(e.run);
    if(e.type==='session.completed')totals.practice++;
    if(group&&stage==='completed')adventureTotals.set(group,adventureTotals.get(group)+1);
    if(e.type==='completed'||(group&&stage==='chapter')) {
      totals.readings++;
      totals.words+=e.words??lengths.get(e.item)??0;
      if(e.type==='completed'&&e.timeSource!=='clock') {
        totals.visibleMs+=e.visibleMs??0;
        totals.totalMs+=e.elapsedMs??0;
      }
    }
    if(e.type==='hint'||(group&&stage==='hint'))totals.hints++;
    if(e.type==='skipped'||(group&&stage==='skipped'))totals.skips++;
  }
  totals.dictations=dictations.size;
  totals.games=totals.practice+[...adventureTotals.values()].reduce((a,b)=>a+b,0);
  Object.assign(totals,Object.fromEntries(adventureTotals));
  return totals;
}
export function duration(ms){
  const seconds=Math.floor(ms/1000), hours=Math.floor(seconds/3600), mins=Math.floor(seconds/60)%60;
  if(hours)return hours+' h '+mins+' min';
  if(mins)return mins+' min '+seconds%60+' s';
  return seconds+' s';
}
