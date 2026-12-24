import {courseLabel,readingCourseReference,readingCourseReferences} from './reading-reference.js';
import {curiosities} from './curiosity-content.js';
import {paceDirection,readingPaceUnits,readingPaceValue} from './reading-pace.js';
import {dailyPaceExclusion,dayPace,globalReadingDays,globalReadingModes,textReadingLimits,readingSessions} from './global-reading.js';
import {readingPaceLimits} from './metrics.js';
import {buttonClass,escapeHtml as esc} from './ui.js';

const fmt=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
const dateFmt=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const longDateFmt=new Intl.DateTimeFormat('es-ES',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const localStamp=day=>Date.parse(day+'T12:00:00Z');
const axisDate=day=>dateFmt.format(localStamp(day));
const choices=(values,current)=>values.map(([value,label])=>
  '<option value="'+value+'"'+(String(current)===String(value)?' selected':'')+'>'+label+'</option>').join('');
const unitLabel=metric=>readingPaceUnits[metric].suffix;
const paceLabel=(value,metric)=>value===null?'Sin ritmo medido':fmt.format(value)+' '+unitLabel(metric);
const dayMs=86400000;
function axisStep(max,minStep) {
  const scale=10**Math.floor(Math.log10(Math.max(minStep,max/4)));
  return Math.max(minStep,[1,2,2.5,5,10].find(n=>n*scale>=max/4)*scale);
}
function chart(days,metric,referenceGrade) {
  const values=days.map(day=>({day:day.day,stamp:localStamp(day.day),words:day.words,value:dayPace(day,metric)}));
  const points=values.filter(point=>point.value!==null), bars=values.filter(day=>day.words>0);
  const reference=metric==='wpm'&&points.length?readingCourseReference(referenceGrade):null;
  const bandLabel=reference?'Franja orientativa de '+courseLabel(reference.grade)+' ('+reference.range.join('–')+' pal/min)':null;
  if(!bars.length)return '<p>No hay palabras registradas para dibujar con esta selección.</p>';
  const left=54,right=349,bottom=150,height=120;
  const first=values[0],last=values.at(-1),slots=(last.stamp-first.stamp)/dayMs+1;
  const slot=(right-left)/slots,barWidth=Math.min(18,slot*.72);
  const x=stamp=>left+slot*((stamp-first.stamp)/dayMs+.5);
  const paceStep=axisStep(points.reduce((top,point)=>Math.max(top,point.value),reference?.range[1]??0),.1);
  const wordStep=Math.ceil(axisStep(bars.reduce((top,day)=>Math.max(top,day.words),0),1));
  const axisY=(value,step)=>bottom-height*value/(step*4);
  const y=value=>axisY(value,paceStep), volumeY=value=>axisY(value,wordStep);
  const tip=row=>axisDate(row.day)+' · '+fmt.format(row.words)+(row.words===1?' palabra':' palabras')+
    ' · '+paceLabel(row.value,metric);
  return '<figure class="reading-overview global-reading-overview"><figcaption><strong>Lectura por día</strong>'+
    '<ul class="reading-legend global-reading-legend">'+
    (points.length?'<li><span class="global-reading-line-key" aria-hidden="true"></span>Ritmo ('+unitLabel(metric)+', izquierda)</li>':'')+
    '<li><span class="global-reading-bars-key" aria-hidden="true"></span>Palabras leídas (derecha)</li>'+
    (reference?'<li><span class="global-reading-reference-key" aria-hidden="true"></span>'+esc(bandLabel)+' (izquierda)</li>':'')+'</ul>'+
    (points.length?'<span>'+paceDirection(metric)+'</span>':'<span>Sin ritmo medido en este periodo.</span>')+'</figcaption>'+
    (reference?'<p class="muted global-reading-reference-note">Franja de lectura oral, no percentil ni resultado equivalente al del juego.</p>':'')+
    '<svg class="reading-timeline global-reading-chart" viewBox="0 0 400 180" role="img" aria-label="Palabras leídas y ritmo por fecha. '+(reference?esc(bandLabel)+'. ':'')+'Cifras exactas en el registro diario.">'+
    (reference?'<rect class="global-reading-reference-band" data-reference-grade="'+reference.grade+'" x="'+left+'" y="'+y(reference.range[1])+
      '" width="'+(right-left)+'" height="'+(y(reference.range[0])-y(reference.range[1]))+'"><title>'+esc(bandLabel)+'</title></rect>':'')+
    [0,1,2,3,4].map(tick=>{
      const pos=volumeY(tick*wordStep);
      return '<path class="reading-gridline" d="M'+left+' '+pos+'H'+right+'"/>'+
        (points.length?'<text x="'+(left-6)+'" y="'+(pos+4)+'" text-anchor="end">'+fmt.format(tick*paceStep)+'</text>':'')+
        '<text class="global-reading-volume-axis" x="'+(right+6)+'" y="'+(pos+4)+'">'+fmt.format(tick*wordStep)+'</text>';
    }).join('')+bars.map(row=>{
      const top=volumeY(row.words);
      return '<rect class="global-reading-volume-bar" data-word-day="'+row.day+'" x="'+(x(row.stamp)-barWidth/2)+
        '" y="'+top+'" width="'+barWidth+'" height="'+(bottom-top)+'" rx="'+Math.min(3,barWidth/4)+'"><title>'+tip(row)+'</title></rect>';
    }).join('')+points.slice(1).map((next,i)=>{
      const prev=points[i],start=x(prev.stamp),end=x(next.stamp),mid=(start+end)/2,a=y(prev.value),b=y(next.value);
      return '<path class="reading-trendline'+(next.stamp-prev.stamp>dayMs?' reading-trendline--guide':'')+
        '" d="M'+start+' '+a+'C'+mid+' '+a+' '+mid+' '+b+' '+end+' '+b+'"/>';
    }).join('')+points.map(point=>'<circle data-pace-day="'+point.day+'" cx="'+x(point.stamp)+'" cy="'+y(point.value)+'" r="4"><title>'+
      tip(point)+'</title></circle>').join('')+
    (first===last?'<text x="'+x(first.stamp)+'" y="175" text-anchor="middle">'+axisDate(first.day)+'</text>':
      '<text x="'+left+'" y="175">'+axisDate(first.day)+'</text><text x="'+right+'" y="175" text-anchor="end">'+axisDate(last.day)+'</text>')+
    '</svg></figure>';
}
const seconds=ms=>fmt.format(ms/1000)+' s';
const observedPace=(elapsed,words)=>{
  const value=readingPaceValue(elapsed,words,'wpm');
  return value===null?'':paceLabel(value,'wpm');
};
function timingGuide(){
  const words=15,{max}=textReadingLimits(words);
  return 'En los textos, el límite se adapta a tus lecturas anteriores. Sin suficientes datos, para '+
    words+' palabras se usan '+seconds(max)+' (mín. '+observedPace(max,words)+').';
}
function paceReason(reason,sample){
  const {min,max,reference}=sample.limits??readingPaceLimits(sample.words);
  switch(reason){
    case 'manual':return 'Excluida del ritmo manualmente.';
    case 'volume':return 'Solo se guardó el recuento de palabras.';
    case 'no-time':return 'No se guardó un tiempo para esta lectura.';
    case 'assisted':return 'Se usó una pista u otra ayuda.';
    case 'repeated-audio':return 'Se usó el audio '+fmt.format(sample.audioPlays)+' veces durante la lectura.';
    case 'retry':return 'Hubo un reintento al elegir la respuesta.';
    case 'too-short':return 'Por debajo del mínimo de '+seconds(min)+' para este texto (máx. '+observedPace(min,sample.words)+').';
    case 'too-long':return 'Supera el límite de '+seconds(max)+' para este texto (mín. '+observedPace(max,sample.words)+').'+
      (reference?' Límite ajustado a tu ritmo anterior ('+observedPace(reference,1)+').':'');
    case 'filtered':return 'El filtro actual excluye los retos con dibujos.';
    case 'no-letters':return 'No hay recuento de letras para esta medida.';
    default:return '';
  }
}
const historyAction=(label,action,id,extra='')=>'<button type="button" class="'+buttonClass('quiet','compact')+'" data-reading-edit="'+action+'" data-reading-id="'+esc(id)+'"'+extra+'>'+esc(label)+'</button>';
function sampleDetails(sample,preferences,label){
  const reason=dailyPaceExclusion(sample,preferences),name=label??(sample.mode==='curiosidades'?curiosities.find(card=>card.id===sample.chapter)?.title:null)??globalReadingModes[sample.mode]??'Lectura';
  const pace=observedPace(sample.elapsed,sample.words);
  const status=reason==='volume'?'volume':reason?'excluded':'included';
  const statusLabel=status==='volume'?'Solo recuento.':reason?'Fuera de la media.':'En la media.';
  const manual=sample.adjustment==='include'?' Incluida manualmente.':'';
  const change=sample.adjustment!=='auto'?historyAction('Filtro automático','auto',sample.id):
    sample.automaticExclusion==='too-long'&&sample.kind==='reading'?historyAction('Incluir en ritmo','include',sample.id):
    sample.exclusion===null?historyAction('Excluir del ritmo','exclude',sample.id):'';
  return '<li data-pace-status="'+status+'" data-reading-sample="'+esc(sample.id)+'"><strong>'+esc(name)+'</strong><span>'+fmt.format(sample.words)+(sample.words===1?' palabra':' palabras')+
    ' · '+(sample.elapsed===null?'Sin tiempo guardado':seconds(sample.elapsed))+
    (pace?' <strong class="global-reading-sample-pace">('+pace+')</strong>':'')+'</span>'+
    '<small><strong class="global-reading-sample-status">'+statusLabel+'</strong>'+manual+
    (reason?' '+paceReason(reason,sample):'')+
    (sample.audioPlays===1?' Audio: 1 reproducción.':sample.legacyAudio?' Audio: no se guardó cuántas veces.':'')+'</small>'+
    '<div class="global-reading-sample-actions">'+change+historyAction('Borrar','removed',sample.id)+'</div></li>';
}
export function globalReadingDayDetails(row,preferences){
  if(!row.samples.length)return '<p>No hay lecturas registradas este día.</p>';
  return '<ul class="global-reading-sessions">'+readingSessions(row.samples,preferences.readingOnly).map(group=>{
    const {samples}=group,name=globalReadingModes[group.mode]??'Lectura';
    if(samples.length===1)return '<li><ul class="global-reading-samples">'+sampleDetails(samples[0],preferences)+'</ul></li>';
    const metric=preferences.metric??'wpm';
    const excluded=group.excluded+(metric==='letters'?group.usable-group.usableLetters:0);
    const description=fmt.format(samples.length)+(samples.every(s=>s.page)?' páginas':' lecturas')+' · '+fmt.format(group.words)+' palabras · '+paceLabel(dayPace(group,metric),metric);
    return '<li><details class="global-reading-session" data-reading-session="'+esc(group.id)+'"><summary><strong>'+esc(name)+'</strong><span>'+description+'</span>'+
      (excluded?'<small>'+excluded+' fuera de la media</small>':'')+'</summary><div class="global-reading-session-body"><ul class="global-reading-samples">'+
      samples.map((sample,i)=>sampleDetails(sample,preferences,sample.page?'Página '+sample.page:'Lectura '+(i+1))).join('')+'</ul>'+
      historyAction('Borrar sesión','remove-session',group.id)+'</div></details></li>';
  }).join('')+'</ul>';
}

export function globalReadingMarkup(samples,{mode='all',days=14,metric='words',readingOnly=false,referenceGrade=0,now=new Date()}={},
    rows=globalReadingDays(samples,{mode,days,readingOnly,now})) {
  const today=rows.at(-1);
  const modes=[['all','Todos los juegos'],...Object.entries(globalReadingModes).filter(([id])=>id===mode||samples.some(s=>s.mode===id))];
  const cards='<dl class="metrics-grid"><div class="metric-card"><dt>Palabras practicadas hoy</dt><dd data-reading-today>'+fmt.format(today.words)+'</dd></div>'+
    '<div class="metric-card"><dt>Ritmo de hoy</dt><dd data-reading-today-pace>'+paceLabel(dayPace(today,metric),metric)+'</dd></div></dl>';
  const controls='<div class="global-reading-controls">'+
    '<label>Juego <select id="global-reading-mode">'+choices(modes,mode)+'</select></label>'+
    '<label>Periodo <select id="global-reading-days">'+choices([[7,'Últimos 7 días'],[14,'Últimos 14 días'],[30,'Últimos 30 días'],[0,'Todo el historial']],days)+'</select></label>'+
    '<label>Medida <select id="global-reading-metric">'+choices(Object.entries(readingPaceUnits).map(([id,{label}])=>[id,label]),metric)+'</select></label></div>'+
    '<label class="global-reading-check"><input type="checkbox" id="global-reading-only"'+(readingOnly?' checked':'')+'> Excluir los retos con dibujos del ritmo</label>'+
    (metric==='wpm'?'<label class="global-reading-reference-control">Franja orientativa <select id="global-reading-reference" aria-describedby="global-reading-reference-hint">'+
      choices([[0,'Sin franja'],...readingCourseReferences.map(row=>[row.grade,courseLabel(row.grade)])],referenceGrade)+'</select></label>'+
      '<p class="muted global-reading-reference-note" id="global-reading-reference-hint">Referencia visual de lectura oral; para comparar, usa textos en voz alta y mide también precisión y comprensión.</p>':'');
  const active=rows.filter(row=>row.words>0||row===today);
  return cards+controls+chart(rows,metric,referenceGrade)+
    '<details class="reading-history-group"><summary>Cómo se cuenta</summary><p>En las historias el tiempo va desde que aparece el texto hasta «Ver pregunta». No cuenta contestarla. En el Reto de lectura y su modo dinámico sí entra el tiempo de elegir el dibujo; puedes excluirlo del ritmo sin cambiar el total.</p>'+
    '<p>Se suman las palabras de cada lectura confirmada, incluidas las repeticiones. «Construye y lee» suma la palabra y la frase, pero solo cronometra la frase. Revisar un dictado suma sus palabras, no el tiempo de corregir. Los trazos no suman palabras.</p>'+
    '<p>El ritmo usa el total de tiempo y de palabras o letras de las lecturas válidas. Las palabras por minuto son 60 por las palabras practicadas en esas lecturas, dividido entre sus segundos. No son palabras correctas por minuto en voz alta. En textos, el límite se ajusta con la mediana de las lecturas anteriores del mismo juego o cuento, con margen para releer. Una reproducción de audio no excluye la lectura; dos o más sí. En el Reto de lectura se mantienen los criterios del juego, incluidos los reintentos. Los tiempos fuera de rango suman palabras, pero no entran en la media automáticamente: el límite es una estimación, no una prueba de distracción. Puedes incluir una lectura lenta confirmada o excluir un tiempo dudoso sin perder sus palabras. Borrar retira ese registro de General, sin reiniciar la partida ni modificar las marcas del Reto de lectura. El registro agrupa por sesión; para datos antiguos las sesiones son aproximadas. El detalle muestra el ritmo observado para cualquier lectura con tiempo positivo, aunque no entre en la media. Compara el mismo juego para ver mejor la evolución. El histórico más antiguo no llevaba todas estas medidas.</p></details>'+
    '<h3>Registro diario</h3><p class="muted global-reading-timing-guide">'+timingGuide()+'</p><ul class="global-reading-days">'+[...active].reverse().map(day=>
      '<li><details data-reading-day="'+day.day+'"><summary><time datetime="'+day.day+'">'+(day===today?'Hoy':longDateFmt.format(localStamp(day.day)))+'</time>'+
      '<strong>'+fmt.format(day.words)+(day.words===1?' palabra':' palabras')+'</strong>'+
      '<span>'+paceLabel(dayPace(day,metric),metric)+'</span>'+
      '<small>'+(metric==='letters'?day.usableLetters:day.usable)+' con tiempo válido'+
      (day.excluded+(metric==='letters'?day.usable-day.usableLetters:0)?
        ' · '+(day.excluded+(metric==='letters'?day.usable-day.usableLetters:0))+' fuera de la media':'')+
      (day.countOnly?' · '+day.countOnly+' solo suman palabras':'')+'</small></summary><div data-reading-day-detail></div></details></li>').join('')+'</ul>'+
    '<p class="muted">Solo aparecen los días con actividad y el de hoy.</p>';
}
