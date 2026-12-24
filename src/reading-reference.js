// Editorial guide, not normed percentiles. Keep the requested course bands
// separate from results actually reported in the published studies.
export const readingCourseReferences=[
  {grade:1,central:[45,55],range:[35,65],studyMean:48.67,studyRange:[25,72]},
  {grade:2,central:[75,85],range:[60,100],studyMean:72.96,studyRange:[45,101]},
  {grade:3,central:[90,105],range:[80,125],studyMean:84.59,studyRange:[58,111]},
  {grade:4,central:[110,125],range:[100,145],studyMean:104.48,studyRange:[75,134]},
  {grade:5,central:[130,140],range:[120,165],studyMean:113.84,studyRange:[83,145]},
  {grade:6,central:[145,155],range:[130,175],studyMean:124.38,studyRange:[95,154]}
];
export const readingCourseReference=grade=>readingCourseReferences.find(row=>row.grade===grade);
export const courseLabel=grade=>grade+'.º de Primaria';
const interval=range=>range.join('–');
const seasons=[['Otoño',28.4],['Invierno',41.4],['Primavera',51.9]];
const format=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
function referenceTable(study=false){
  return '<table class="evolution-reference-table"><caption>'+ (study?'Metaanálisis: lectura en voz alta (ppm)':'Guía orientativa: lectura en voz alta (ppm)')+
    '</caption><thead><tr><th scope="col">Curso</th><th scope="col">'+(study?'Media combinada':'Media orientativa')+
    '</th><th scope="col">'+(study?'Rango estimado':'Franja orientativa')+'</th></tr></thead><tbody>'+
    readingCourseReferences.map(row=>'<tr data-reference-course="'+row.grade+'"><th scope="row">'+row.grade+'.º</th><td>'+
      (study?format.format(row.studyMean):interval(row.central))+'</td><td>'+interval(study?row.studyRange:row.range)+'</td></tr>').join('')+
    '</tbody></table>';
}
export function oralReferenceMarkup(){
  return '<details class="reading-history-group evolution-reference"><summary>Referencias de lectura oral: 1.º a 6.º de Primaria</summary>'+
    '<p>Orientación para textos leídos en voz alta. <strong>No son metas ni son comparables con el ritmo del juego.</strong> Estas franjas no son percentiles validados.</p>'+
    referenceTable()+
    '<details class="evolution-reference-study"><summary>Datos de investigación y fuentes</summary>'+
    '<p>Las medias combinadas y los rangos estimados siguientes proceden del metaanálisis de Ripoll, Tapia y Aguado (2020), tabla 5; no representan los percentiles 25 y 75. Combina medidas y poblaciones distintas.</p>'+
    referenceTable(true)+
    '<p><a href="https://ojs.ehu.eus/index.php/psicodidactica/article/download/23345/20701#page=7" target="_blank" rel="noopener noreferrer">Metaanálisis de lectura en español (2020), tabla 5</a></p>'+
    '<p>También se han contrastado las referencias de <a href="https://www.smartick.es/blog/lectura/velocidad-lectora/" target="_blank" rel="noopener noreferrer">Smartick</a> y <a href="https://refuerzoeducativo.es/velocidad-lectora-primaria/" target="_blank" rel="noopener noreferrer">Refuerzo Educativo</a>. La <a href="https://blogsaverroes.juntadeandalucia.es/eoepriegodecordoba/creacion-de-texto-para-evaluar-la-exactitud-y-velocidad-lectora/" target="_blank" rel="noopener noreferrer">tabla del EOE de Priego</a> es un ejemplo de respuesta de IA, no una prueba baremada. No hay un baremo nacional único respaldado por estas fuentes.</p></details>'+
    '<h3>1.º de Primaria durante el curso</h3><p>Medias de 947 escolares de Canarias en una prueba de texto continuo leído en voz alta (palabras correctas por minuto).</p>'+
    '<figure class="reading-overview"><figcaption>Medias del estudio IPAL</figcaption><ul class="evolution-reference-values">'+
    seasons.map(([season,value])=>'<li><span>'+season+'</span><meter min="0" max="60" value="'+value+'" aria-label="'+season+'">'+value+'</meter><strong>'+
      format.format(value)+'</strong></li>').join('')+'</ul></figure>'+
    '<p><a href="https://revistas.um.es/analesps/article/view/615011" target="_blank" rel="noopener noreferrer">Jiménez y García Miranda (2025), tabla 1</a></p></details>';
}
