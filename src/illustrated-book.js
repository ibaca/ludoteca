// Cada fila contiene las tres formas de leer la misma escena.
export function illustratedBook({id,series,saveKey,title,icon,description,endTitle},rows){
  return {
    id,screen:id,saveKey,title,icon,description,endTitle,series,kind:'illustrated',level:2,
    artWidth:512,artHeight:512,optionalQuestions:true,featured:true,action:'Leer el cuento',endText:'Has llegado al final.',
    chapters:rows.map(([id,title,alt,text,question,options,correct],i)=>({
      id,title,image:String(i+1).padStart(2,'0'),alt,text,question,options,correct
    })),
    readAloud:Object.fromEntries(rows.map(row=>[row[0],row[7]])),
    sharedLines:Object.fromEntries(rows.map(row=>[row[0],row[8]]))
  };
}
