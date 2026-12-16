import {readingSeconds as sec} from './reading-history.js';

export function speedChart(results) {
  const valid=results.filter(row=>!row.excluded);
  const mean=valid.length?valid.reduce((sum,row)=>sum+row.ms,0)/valid.length:null;
  const max=results.reduce((longest,row)=>Math.max(longest,row.ms),1000)*1.07;
  const pos=ms=>(100*ms/max).toFixed(3)+'%';
  return '<figure class="speed-figure"><figcaption>Tiempos por reto'+
    (mean===null?'':' <span>│ Media: '+sec(mean)+'</span>')+'</figcaption>'+
    '<ol class="speed-chart"'+(mean===null?'':' style="--mean:'+pos(mean)+'"')+' aria-label="Tiempos sin penalizaciones">'+results.map((row,i)=>
      '<li'+(row.excluded?' class="speed-time-excluded"':'')+'><span><span class="sr-only">Reto </span>'+(row.turn??i+1)+'</span>'+
      '<span class="speed-bar-track" aria-hidden="true"><span class="speed-bar" style="--bar:'+pos(row.ms)+'"></span></span><span>'+sec(row.ms)+
      (row.misses?'<span class="speed-miss" aria-label=" con reintento" title="Con reintento"> ↻</span>':'')+
      (row.excluded?'<span class="sr-only">, no incluido en la media</span>':'')+'</span></li>'
    ).join('')+'</ol></figure>';
}
