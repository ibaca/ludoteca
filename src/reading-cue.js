export function readingHintMarkup(id) {
  return '<p id="'+id+'" class="reader-hint" tabindex="-1" role="status" hidden></p>';
}
export function showReadingHint(element,text) {
  const title=element.ownerDocument.createElement('strong');
  title.textContent='💡 Pista: ';
  element.hidden=false;
  element.replaceChildren(title,element.ownerDocument.createTextNode(text));
  element.focus({preventScroll:true});
  // Keep the clue beside the passage instead of returning focus to the top of a long text.
  element.scrollIntoView({block:'nearest'});
}
