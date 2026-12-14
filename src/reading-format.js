export const readingFonts=[
  ['system','Del dispositivo'],['andika','Andika (iniciación a la lectura)'],['opendyslexic','OpenDyslexic']
];
const defaults={font:'system',size:'normal',spacing:'normal',punctuation:'natural'};
const values={
  font:readingFonts.map(([id])=>id),
  size:['normal','large','larger'],
  spacing:['normal','roomy'],
  punctuation:['natural','marked','lines']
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
  const word=/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu;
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
    for(const match of line.matchAll(word)) {
      appendText(line.slice(offset,match.index),offset);
      tokens.push({text:match[0],word:true,start:marked&&first});
      first=false;offset=match.index+match[0].length;
    }
    appendText(line.slice(offset),offset);
    return tokens;
  });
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
      for(const token of tokens) {
        const button=token.word&&makeWord?.(token.text);
        if(button||token.start||token.end) {
          const node=button||doc.createElement('span');
          node.textContent=token.text;
          if(token.start) {
            const first=token.text.match(/^\p{L}\p{M}*/u)?.[0];
            if(first) {
              const initial=doc.createElement('span');
              initial.className='sentence-start';
              initial.textContent=first;
              node.replaceChildren(initial,doc.createTextNode(token.text.slice(first.length)));
            }
          }
          if(token.end)node.classList.add('sentence-end');
          sentence.append(node);
        } else sentence.append(doc.createTextNode(token.text));
      }
      target.append(sentence);
    }
    if(target!==fragment)fragment.append(target);
  }
  article.replaceChildren(fragment);
}
