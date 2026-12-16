import {countWords} from './metrics.js';

export function branchRoutes(story) {
  const routes=[];
  function walk(id,trail=[],decisions=[]) {
    const node=story.nodes[id];
    if(!node||trail.includes(id))throw new Error('Ruta inválida: '+id);
    const chapters=[...trail,id];
    if(node.choices)for(const [next,,label] of node.choices)walk(next,chapters,[...decisions,{next,label}]);
    else if(node.next)walk(node.next,chapters,decisions);
    else routes.push({id:chapters.join('/'),chapters,choices:decisions.map(d=>d.next),label:decisions.map(d=>d.label).join(' → ')||node.title});
  }
  walk('start');
  return routes;
}

export function catalogProgress(events,adventureIds=['lantern','elves','elves-short','pizza']) {
  const known=new Set(adventureIds);
  const readings=new Map(), chapters=new Map(), routes=new Map(), finishes=new Map();
  const statuses={started:1,skipped:2,completed:3};
  const mark=(map,key,status)=>map.set(key,Math.max(map.get(key)??0,status));
  const inc=(map,key)=>map.set(key,(map.get(key)??0)+1);
  for(const event of events) {
    if(event.item&&Object.hasOwn(statuses,event.type))mark(readings,event.item,statuses[event.type]);
    const [game,kind]=String(event.type??'').split('.');
    if(!known.has(game))continue;
    if((kind==='chapter'||kind==='skipped')&&event.chapter!=null)mark(chapters,game+'/'+event.chapter,kind==='chapter'?3:2);
    if(kind==='completed')inc(finishes,game);
    if(kind==='routeFinished'&&event.route)inc(routes,game+'/'+event.route);
  }
  return {readings,chapters,routes,finishes};
}

export const practiceEligible=(item,{maxWords=100,avoid=''}={})=>
  countWords(item.text)<=maxWords&&(!avoid||!item.text.toLowerCase().includes(avoid.toLowerCase()));
