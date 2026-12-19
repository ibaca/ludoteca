export const readingPaceUnits={
  words:{label:'Segundos por palabra',suffix:'s/palabra'},
  letters:{label:'Segundos por 10 letras',suffix:'s/10 letras'},
  wpm:{label:'Palabras por minuto',suffix:'pal/min'}
};

// These are rates of the source task, not test scores. Convert only from
// matching amounts and durations; never infer a word count from letters.
export function readingPaceValue(ms,count,unit){
  if(!Number.isFinite(ms)||ms<0||!Number.isFinite(count)||count<=0)return null;
  if(unit==='wpm')return ms>0?60000*count/ms:null;
  return ms/count/1000*(unit==='letters'?10:1);
}

export const paceDirection=unit=>unit==='wpm'?'Más es más rápido':'Menos es más rápido';
