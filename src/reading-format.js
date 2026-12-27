export const readingFonts=[
  ['system','Del dispositivo'],['andika','Andika (iniciación a la lectura)'],['opendyslexic','OpenDyslexic']
];
const defaults={font:'system',size:'normal',spacing:'normal',punctuation:'natural',letterCase:'natural'};
const values={
  font:readingFonts.map(([id])=>id),
  size:['normal','large','larger'],
  spacing:['normal','roomy'],
  punctuation:['natural','marked','lines'],
  letterCase:['natural','uppercase']
};
export function readingOptions(value) {
  return Object.fromEntries(Object.entries(defaults).map(([key,fallback])=>
    [key,values[key].includes(value?.[key])?value[key]:fallback]));
}
export function applyReadingStyle(target,value) {
  const options=readingOptions(value);
  target.dataset.readFont=options.font;
  target.dataset.readSize=options.size;
  target.dataset.readSpacing=options.spacing;
  target.dataset.readCase=options.letterCase;
  return options;
}
export function sentences(text) {
  const source=String(text??'');
  if(typeof Intl.Segmenter==='function') {
    const lines=[];
    let leading='';
    for(const {segment} of new Intl.Segmenter('es',{granularity:'sentence'}).segment(source)) {
      // A blank line can be its own segment, but never its own sentence.
      if(segment.trim()) {lines.push(leading+segment);leading='';}
      else if(lines.length) lines[lines.length-1]+=segment;
      else leading+=segment;
    }
    return leading?[leading]:lines;
  }
  let start=0;
  const lines=[];
  for(const end of source.matchAll(/[.!?…]+(?:[»”"')\]]*)(?=\s|$)\s*/gu)) {
    const next=end.index+end[0].length;
    lines.push(source.slice(start,next));start=next;
  }
  if(start<source.length)lines.push(source.slice(start));
  return lines;
}

// Preserve the original characters even when styling a start or end.
export function readingTokens(text,marked,split=marked) {
  const wordsAndNumbers=/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*|\p{N}+(?:[.,]\p{N}+)*/gu;
  return (split?sentences(text):[String(text??'')]).map(line=>{
    const tokens=[];
    const last=marked?line.match(/[.!?…]+(?=[»”"')\]\s]*$)/u):null;
    let offset=0,first=true;
    function appendText(fragment,from) {
      if(last&&last.index>=from&&last.index<from+fragment.length) {
        const pos=last.index-from;
        if(pos)tokens.push({text:fragment.slice(0,pos)});
        tokens.push({text:last[0],end:true});
        if(pos+last[0].length<fragment.length)tokens.push({text:fragment.slice(pos+last[0].length)});
      } else if(fragment)tokens.push({text:fragment});
    }
    for(const match of line.matchAll(wordsAndNumbers)) {
      appendText(line.slice(offset,match.index),offset);
      const word=/^\p{L}|^\p{M}/u.test(match[0]);
      tokens.push(word?{text:match[0],word:true,start:marked&&first}:{text:match[0],number:true});
      if(word)first=false;
      offset=match.index+match[0].length;
    }
    appendText(line.slice(offset),offset);
    return tokens;
  });
}
// Keep closing punctuation with the preceding word or number. It may still
// have its own highlight; it must not become an independent line-break point.
export function readingUnits(tokens){
  const closing=/^[,.;:!?…»”"')\]\}]+/u;
  const units=[];
  for(const token of tokens){
    const previous=units.at(-1);
    const suffix=!(token.word||token.number)&&token.text.match(closing)?.[0];
    if(suffix&&(previous?.word||previous?.number)){
      (previous.suffix??=[]).push({...token,text:suffix});
      if(suffix.length<token.text.length)units.push({text:token.text.slice(suffix.length)});
    }else units.push({...token});
  }
  return units;
}

function appendReadingWord(node,token,doc){
  const first=token.start?token.text.match(/^\p{L}\p{M}*/u)?.[0]??'':'';
  const trailing=token.suffix?token.text.match(/(?:[^\p{M}]\p{M}*|\p{M}+)$/u)?.[0]??'':'';
  const initial=first?doc.createElement('span'):null;
  if(initial){initial.className='sentence-start';initial.textContent=first;}
  const onlyInitial=Boolean(first&&first.length===token.text.length&&trailing);
  if(initial&&!onlyInitial)node.append(initial);
  node.append(doc.createTextNode(token.text.slice(first.length,token.text.length-trailing.length)));
  if(!trailing)return;
  // A long word may still wrap on a very narrow screen, but the last glyph
  // (including its accents) and its punctuation remain on the same line.
  const tail=doc.createElement('span');
  tail.className='reading-punctuation-tail';
  tail.append(onlyInitial?initial:doc.createTextNode(trailing));
  for(const suffix of token.suffix){
    if(suffix.end){
      const mark=doc.createElement('span');
      mark.className='sentence-end';mark.textContent=suffix.text;
      tail.append(mark);
    }else tail.append(doc.createTextNode(suffix.text));
  }
  node.append(tail);
}

export function renderReading(article,text,format,makeWord) {
  const mode=readingOptions(format).punctuation;
  article.dataset.punctuation=mode;
  const doc=article.ownerDocument;
  const fragment=doc.createDocumentFragment();
  const parts=String(text??'').split(/(\r?\n[ \t]*\r?\n+)/u);
  let index=0;
  for(const [i,part] of parts.entries()) {
    if(i%2){fragment.append(doc.createTextNode(part));continue;}
    const target=parts.length===1?fragment:doc.createElement('p');
    if(target!==fragment)target.className='reading-paragraph';
    for(const tokens of readingTokens(part,mode!=='natural',true)) {
      const sentence=doc.createElement('span');
      sentence.className='reading-sentence';
      sentence.dataset.sentenceIndex=String(index++);
      for(const token of readingUnits(tokens)) {
        const button=token.word&&makeWord?.(token.text);
        if(button||token.start||token.suffix||token.end){
          const node=button||doc.createElement('span');
          node.replaceChildren();
          appendReadingWord(node,token,doc);
          if(token.end)node.classList.add('sentence-end');
          sentence.append(node);
        }else sentence.append(doc.createTextNode(token.text));
      }
      target.append(sentence);
    }
    if(target!==fragment)fragment.append(target);
  }
  article.replaceChildren(fragment);
}
