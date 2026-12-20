// Existing checkpoints use v1. Older app versions leave a deferred v2 book untouched.
export const illustratedStoryVersion=2;
export const freshIllustratedStory=()=>({version:1,index:0,phase:'reading'});

export function illustratedState(entry,value) {
  const deferred=value?.version===illustratedStoryVersion;
  if((!deferred&&value?.version!==1)||!Number.isInteger(value.index)||value.index<0||value.index>=entry.chapters.length||
    !(deferred?['reading','review','review-correct','done']:['reading','question','correct','done']).includes(value.phase)||
    (value.phase==='done'&&value.index!==entry.chapters.length-1))return freshIllustratedStory();
  const pages=items=>Array.isArray(items)?[...new Set(items.filter(i=>
    Number.isInteger(i)&&i>=0&&i<entry.chapters.length))]:undefined;
  const visited=pages(value.visited);
  if(deferred){
    if(!visited?.length)return freshIllustratedStory();
    const reviewing=['review','review-correct'].includes(value.phase);
    if((reviewing||value.phase==='done')&&(visited.length!==entry.chapters.length||value.index!==entry.chapters.length-1))
      return freshIllustratedStory();
    if(value.phase==='reading'&&value.index>visited.length)return freshIllustratedStory();
    if(reviewing&&(!Number.isInteger(value.questionIndex)||value.questionIndex<0||value.questionIndex>=entry.chapters.length))
      return freshIllustratedStory();
    return {version:illustratedStoryVersion,index:value.index,phase:value.phase,visited,
      ...(reviewing?{questionIndex:value.questionIndex}:{})};
  }
  const skipped=entry.optionalQuestions&&pages(value.skipped)?.filter(i=>!visited?.includes(i));
  return {version:1,index:value.index,phase:value.phase,...(visited?{visited}:{}),...(skipped?.length?{skipped}:{})};
}
export const illustratedReadPages=state=>state.visited??Array.from({length:state.index+(state.phase==='done'?1:0)},(_,i)=>i);
export const illustratedSeenPages=state=>[...new Set([...illustratedReadPages(state),...(state.skipped??[])])];
export const hasDeferredQuestions=state=>state.version===illustratedStoryVersion;
export const canDeferQuestions=state=>!hasDeferredQuestions(state)&&state.index===0&&state.phase==='reading'&&!illustratedSeenPages(state).length;
export const canOpenIllustratedPage=(state,index)=>!hasDeferredQuestions(state)||
  state.phase==='reading'&&index<=illustratedReadPages(state).length;
export function illustratedJump(entry,state,index){
  if(!Number.isInteger(index)||index<0||index>=entry.chapters.length||!canOpenIllustratedPage(state,index)||
    (index===state.index&&state.phase==='reading'))return state;
  return {...state,index,phase:'reading',visited:illustratedReadPages(state)};
}
export function illustratedAdvance(entry,state,action,answer) {
  const last=entry.chapters.length-1;
  if(action==='defer'&&canDeferQuestions(state)||action==='read-next'&&hasDeferredQuestions(state)&&state.phase==='reading'){
    const visited=[...new Set([...illustratedReadPages(state),state.index])];
    return {version:illustratedStoryVersion,visited,...(state.index===last?
      {index:last,phase:'review',questionIndex:0}:{index:state.index+1,phase:'reading'})};
  }
  if(hasDeferredQuestions(state)){
    if(action==='answer'&&state.phase==='review'&&answer===entry.chapters[state.questionIndex].correct)
      return {...state,phase:'review-correct'};
    if(action==='next'&&state.phase==='review-correct'){
      const {questionIndex,...next}=state;
      return questionIndex===last?{...next,phase:'done'}:{...next,phase:'review',questionIndex:questionIndex+1};
    }
    return state;
  }
  if(action==='reveal'&&state.phase==='reading')return {...state,phase:'question'};
  if(action==='answer'&&state.phase==='question'&&answer===entry.chapters[state.index].correct)return {...state,phase:'correct'};
  const skipped=action==='skip'&&entry.optionalQuestions&&['reading','question'].includes(state.phase);
  if(skipped||(action==='next'&&state.phase==='correct')){
    const next={...state};
    if(skipped){
      next.visited=illustratedReadPages(state);
      if(!next.visited.includes(state.index))next.skipped=[...new Set([...(state.skipped??[]),state.index])];
    }else{
      if(state.visited)next.visited=[...new Set([...state.visited,state.index])];
      if(state.skipped){
        next.skipped=state.skipped.filter(i=>i!==state.index);
        if(!next.skipped.length)delete next.skipped;
      }
    }
    return state.index===entry.chapters.length-1?{...next,phase:'done'}:{...next,index:state.index+1,phase:'reading'};
  }
  return state;
}
