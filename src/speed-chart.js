import {readingSeconds as sec} from './reading-history.js';
import {readingPaceValue} from './reading-pace.js';

const paceNumber=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1,minimumFractionDigits:1});
const validMetric=metric=>metric==='wpm'?'wpm':'time';
const pace=row=>readingPaceValue(row.ms,row.words,'wpm');

export function speedChartData(results,metric='time'){
  const isPace=validMetric(metric)==='wpm';
  const rows=results.map(row=>({...row,value:isPace?pace(row):row.ms}));
  const valid=rows.filter(row=>!row.excluded&&row.value!==null);
  const mean=isPace
    ?readingPaceValue(valid.reduce((sum,row)=>sum+row.ms,0),valid.reduce((sum,row)=>sum+row.words,0),'wpm')
    :valid.length?valid.reduce((sum,row)=>sum+row.ms,0)/valid.length:null;
  return {rows,mean};
}

function chartPlot(results,metric){
  const isPace=metric==='wpm';
  const {rows,mean}=speedChartData(results,metric);
  const max=rows.reduce((longest,row)=>Math.max(longest,row.value??0),isPace?1:1000)*1.07;
  const pos=value=>(100*value/max).toFixed(3)+'%';
  const format=value=>isPace?paceNumber.format(value)+' ppm':sec(value);
  return '<div class="speed-chart-heading"><strong>'+(isPace?'Ritmo por reto':'Tiempos por reto')+'</strong>'+
    (mean===null?'':' <span>│ Media: '+format(mean)+'</span>')+'</div>'+
    '<ol class="speed-chart"'+(mean===null?'':' style="--mean:'+pos(mean)+'"')+' aria-label="'+
    (isPace?'Palabras por minuto sin penalizaciones':'Tiempos sin penalizaciones')+'">'+rows.map((row,i)=>
      '<li'+(row.excluded?' class="speed-time-excluded"':'')+'><span><span class="sr-only">Reto </span>'+(row.turn??i+1)+'</span>'+
      '<span class="speed-bar-track" aria-hidden="true">'+(row.value===null?'':'<span class="speed-bar" style="--bar:'+pos(row.value)+'"></span>')+'</span><span>'+
      (row.value===null?'<span title="Sin recuento o tiempo válido">—<span class="sr-only"> Sin medida</span></span>':format(row.value))+
      (row.misses?'<span class="speed-miss" aria-label=" con reintento" title="Con reintento"> ↻</span>':'')+
      (row.excluded?'<span class="sr-only">, no incluido en la media</span>':'')+'</span></li>'
    ).join('')+'</ol>'+
    (isPace?'<p class="session-progress">Más es más rápido. La media usa palabras totales y tiempo real de los retos incluidos, no la media de sus ritmos. Incluye también elegir el dibujo.</p>':'');
}

export function speedChart(results,metric='time') {
  metric=validMetric(metric);
  return '<figure class="speed-figure" data-speed-chart="'+metric+'"><figcaption class="sr-only">Gráfica por reto</figcaption>'+
    '<label class="speed-chart-control">Medida <select id="speed-chart-metric">'+
    '<option value="time"'+(metric==='time'?' selected':'')+'>Tiempo por reto</option>'+
    '<option value="wpm"'+(metric==='wpm'?' selected':'')+'>Palabras por minuto</option></select></label>'+
    '<div data-speed-chart-plot>'+chartPlot(results,metric)+'</div></figure>';
}

// Keep the selector mounted: changing the measure doesn't scroll, restart or
// alter any results, and the same preference applies in both reading modes.
export function bindSpeedChart(root,profile,save,results){
  const figure=root.querySelector('[data-speed-chart]');
  const select=figure?.querySelector('#speed-chart-metric');
  select?.addEventListener('change',()=>{
    const metric=validMetric(select.value);
    profile.speedChartMetric=metric;
    figure.dataset.speedChart=metric;
    figure.querySelector('[data-speed-chart-plot]').innerHTML=chartPlot(results,metric);
    save();
  });
}
