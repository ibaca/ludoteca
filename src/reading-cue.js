export function readingHintMarkup(id) {
  return '<p id="'+id+'" class="reader-hint" tabindex="-1" role="status" hidden></p>';
}
export function showReadingHint(element,text,{article,evidence,focus=true}={}) {
  article?.querySelectorAll('.reading-evidence').forEach(sentence=>sentence.classList.remove('reading-evidence'));
  if(Number.isSafeInteger(evidence)&&evidence>=0) {
    article?.querySelector('[data-sentence-index="'+evidence+'"]')?.classList.add('reading-evidence');
  }
  const title=element.ownerDocument.createElement('strong');
  title.textContent='💡 Pista: ';
  element.hidden=false;
  element.replaceChildren(title,element.ownerDocument.createTextNode(text));
  if(focus) {
    element.focus({preventScroll:true});
    // Keep the clue beside the passage instead of returning focus to the top of a long text.
    element.scrollIntoView({block:'nearest'});
  }
}
