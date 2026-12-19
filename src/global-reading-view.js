import {paceDirection,readingPaceUnits} from './reading-pace.js';
import {dayPace,globalReadingDays,globalReadingModes} from './global-reading.js';

const fmt=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
const dateFmt=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const longDateFmt=new Intl.DateTimeFormat('es-ES',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const localStamp=day=>Date.parse(day+'T12:00:00Z');
const axisDate=day=>dateFmt.format(localStamp(day));
const choices=(values,current)=>values.map(([value,label])=>
  '<option value="'+value+'"'+(String(current)===String(value)?' selected':'')+'>'+label+'</option>').join('');
const unitLabel=metric=>readingPaceUnits[metric].suffix;
const paceLabel=(value,metric)=>value===null?'Sin ritmo medido':fmt.format(value)+' '+unitLabel(metric);
function chart(days,metric) {
  const values=days.map(day=>({day:day.day,stamp:localStamp(day.day),value:dayPace(day,metric)}));
  const points=values.filter(point=>point.value!==null);
  if(!points.length)return '<p>No hay tiempos válidos para dibujar con esta selección.</p>';
  const first=points[0].stamp,last=points.at(-1).stamp;
  const x=stamp=>first===last?212:48+330*(stamp-first)/(last-first);
  const max=points.reduce((top,point)=>Math.max(top,point.value),0.4);
  const scale=10**Math.floor(Math.log10(max/4));
  const step=[1,2,2.5,5,10].find(n=>n*scale>=max/4)*scale;
  const y=value=>142-120*value/(step*4);
  return '<figure class="reading-overview"><figcaption><strong>Ritmo por día</strong><span>'+unitLabel(metric)+' · '+paceDirection(metric)+'</span></figcaption>'+
    '<svg class="reading-timeline global-reading-chart" viewBox="0 0 400 176" role="img" aria-label="Ritmo por fecha. Cifras exactas en el registro diario.">'+
    [0,1,2,3,4].map(tick=>{
      const pos=y(tick*step);
      return '<path class="reading-gridline" d="M48 '+pos+'H378"/><text x="42" y="'+(pos+4)+'" text-anchor="end">'+fmt.format(tick*step)+'</text>';
    }).join('')+points.slice(1).map((next,i)=>{
      const prev=points[i],left=x(prev.stamp),right=x(next.stamp),mid=(left+right)/2,a=y(prev.value),b=y(next.value);
      return '<path class="reading-trendline'+(next.stamp-prev.stamp>86400000?' reading-trendline--guide':'')+
        '" d="M'+left+' '+a+'C'+mid+' '+a+' '+mid+' '+b+' '+right+' '+b+'"/>';
    }).join('')+points.map(point=>'<circle cx="'+x(point.stamp)+'" cy="'+y(point.value)+'" r="4"><title>'+
      axisDate(point.day)+' · '+paceLabel(point.value,metric)+'</title></circle>').join('')+
    (first===last?'<text x="212" y="168" text-anchor="middle">'+axisDate(points[0].day)+'</text>':
      '<text x="48" y="168">'+axisDate(points[0].day)+'</text><text x="378" y="168" text-anchor="end">'+axisDate(points.at(-1).day)+'</text>')+
    '</svg></figure>';
}
export function globalReadingMarkup(samples,{mode='all',days=14,metric='words',readingOnly=false,now=new Date()}={}) {
  const rows=globalReadingDays(samples,{mode,days,readingOnly,now}), today=rows.at(-1);
  const modes=[['all','Todos los juegos'],...Object.entries(globalReadingModes).filter(([id])=>samples.some(s=>s.mode===id))];
  const cards='<dl class="metrics-grid"><div class="metric-card"><dt>Palabras practicadas hoy</dt><dd data-reading-today>'+fmt.format(today.words)+'</dd></div>'+
    '<div class="metric-card"><dt>Ritmo de hoy</dt><dd data-reading-today-pace>'+paceLabel(dayPace(today,metric),metric)+'</dd></div></dl>';
  const controls='<div class="global-reading-controls">'+
    '<label>Juego <select id="global-reading-mode">'+choices(modes,mode)+'</select></label>'+
    '<label>Periodo <select id="global-reading-days">'+choices([[7,'Últimos 7 días'],[14,'Últimos 14 días'],[30,'Últimos 30 días'],[0,'Todo el historial']],days)+'</select></label>'+
    '<label>Medida <select id="global-reading-metric">'+choices(Object.entries(readingPaceUnits).map(([id,{label}])=>[id,label]),metric)+'</select></label></div>'+
    '<label class="global-reading-check"><input type="checkbox" id="global-reading-only"'+(readingOnly?' checked':'')+'> Excluir los retos con dibujos del ritmo</label>';
  const active=rows.filter(row=>row.words>0||row===today);
  return cards+controls+chart(rows,metric)+
    '<details class="reading-history-group"><summary>Cómo se cuenta</summary><p>En las historias el tiempo va desde que aparece el texto hasta «Ver pregunta». No cuenta contestarla. En el Reto de lectura y su modo dinámico sí entra el tiempo de elegir el dibujo; puedes excluirlo del ritmo sin cambiar el total.</p>'+
    '<p>Se suman las palabras de cada lectura confirmada, incluidas las repeticiones. «Construye y lee» suma la palabra y la frase, pero solo cronometra la frase. Revisar un dictado suma sus palabras, no el tiempo de corregir. Los trazos no suman palabras.</p>'+
    '<p>El ritmo usa el total de tiempo y de palabras o letras de las lecturas válidas. Las palabras por minuto son 60 por las palabras practicadas en esas lecturas, dividido entre sus segundos. No son palabras correctas por minuto en voz alta. Si se usa audio, se falla el dibujo, o se tarda más de 8 segundos más 3 por palabra, la lectura suma palabras, pero ese tiempo no entra. También se descartan toques demasiado rápidos. Compara el mismo juego para ver mejor la evolución. El histórico más antiguo no llevaba todas estas medidas.</p></details>'+
    '<h3>Registro diario</h3><ul class="global-reading-days">'+[...active].reverse().map(day=>
      '<li><time datetime="'+day.day+'">'+(day===today?'Hoy':longDateFmt.format(localStamp(day.day)))+'</time>'+
      '<strong>'+fmt.format(day.words)+(day.words===1?' palabra':' palabras')+'</strong>'+
      '<span>'+paceLabel(dayPace(day,metric),metric)+'</span>'+
      '<small>'+(metric==='letters'?day.usableLetters:day.usable)+' con tiempo válido'+
      (day.excluded+(metric==='letters'?day.usable-day.usableLetters:0)?
        ' · '+(day.excluded+(metric==='letters'?day.usable-day.usableLetters:0))+' sin ritmo':'')+
      (day.countOnly?' · '+day.countOnly+' solo suman palabras':'')+'</small></li>').join('')+'</ul>'+
    '<p class="muted">Solo aparecen los días con actividad y el de hoy.</p>';
}
