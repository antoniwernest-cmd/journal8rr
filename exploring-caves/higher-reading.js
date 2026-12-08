/* Reading-rich L-R books are versioned per attempt; earlier work keeps its own book. */
(()=>{
 const high=new Set(['L','M','N','P','R']),data=window.HIGHER_READING_DATA,current=window.HIGHER_READING_CURRENT,adopt=window.adoptHigherReading;
 const read=readStoredAttempt;readStoredAttempt=function(...args){const value=read.apply(this,args);adopt(value);return value;};
 const merge=mergeSavedResponses;mergeSavedResponses=function(a,b,...args){adopt(a);adopt(b);const result=merge.call(this,a,b,...args);adopt(a);return result;};
 const pic=pictureTask;pictureTask=function(level=state?.level,p=state?.p){
  if(!high.has(level))return pic.apply(this,arguments);
  if(state?.level===level&&state.higherReadingRevision===1&&state.higherReadingPictures?.[p])return structuredClone(state.higherReadingPictures[p]);
  if(state?.level===level&&state.pictureTasks?.[p])return state.pictureTasks[p];
  const tasks=state?.level===level?state.higherReadingPictures:data.pictures[level];
  return structuredClone(tasks?.[p]||pic.apply(this,arguments));
 };
 const report=results;results=function(...args){adopt(state);const value=report.apply(this,args);if(high.has(state?.level)){value.storyBook=structuredClone(LEVELS[state.level]);value.higherReadingRevision=state.higherReadingRevision;value.levelProgressionRevision=state.levelProgressionRevision;}return value;};
 const isReview=()=>high.has(state?.level)&&state.higherReadingRevision===1&&view==='review';
 function cursor(){const task=extraTasksAt().review;state.higherReviewCursor||={};return Math.max(0,Math.min(Number(state.higherReviewCursor[state.p])||0,task.items.length-1));}
 const extra=extraCard;extraCard=function(group){
  if(group!=='review'||!high.has(state?.level)||state.higherReadingRevision!==1)return extra.apply(this,arguments);
  const task=extraTasksAt().review,at=cursor(),q=task.items[at],answers=state.answers[state.p]||{},locked=taskLock('review'),key=task.prefix+at,done=task.items.filter((_,i)=>answers[task.prefix+i]!==undefined).length;
  return '<section class="test-card extra-activity higher-review-card" data-extra-card="review" aria-label="Who, what, where, when, why and how"><div class="extra-heading"><h2>'+extraSectionNumber('review')+'. Story review</h2><p>Who, what, where, when, why and how · '+done+' of 6 answered</p></div><nav class="higher-review-pages" aria-label="Six story review questions">'+task.items.map((item,i)=>'<button type="button" data-higher-review-page="'+i+'" aria-pressed="'+(at===i)+'" class="'+(answers[task.prefix+i]!==undefined?'is-answered':'')+'">'+(i+1)+'. '+escapeHTML(item.wh)+(answers[task.prefix+i]!==undefined?' ✓':'')+'</button>').join('')+'</nav><div class="higher-review-question"><h3>'+q.emoji+' '+(at+1)+'. '+escapeHTML(q.wh)+'</h3><p>'+childText(q.prompt,state.level)+'</p><div class="higher-review-options" role="group" aria-label="'+escapeHTML(q.wh)+' answer">'+q.choices.map((c,i)=>'<button type="button" data-higher-review-answer="'+i+'" aria-pressed="'+(answers[key]===String(i))+'" '+(locked?'disabled':'')+'>'+childText(c,state.level)+'</button>').join('')+'</div></div>'+assessmentSave('review',task.label,LEVELS[state.level].sections[state.p],answers)+'</section>';
 };
 const fit=fitExtraActivity;fitExtraActivity=function(card){if(!card)return;if(!card.classList.contains('higher-review-card'))return fit.apply(this,arguments);let font=22;card.style.setProperty('--higher-review-font',font+'px');while([card,...card.querySelectorAll('.higher-review-question,.higher-review-options')].some(n=>n.scrollHeight>n.clientHeight+2||n.scrollWidth>n.clientWidth+2)&&font>15){font-=.5;card.style.setProperty('--higher-review-font',font+'px');}};
 function fitPassage(){
  const host=document.querySelector('.independent-story'),card=host?.closest('.reading-card');if(!host||!card)return;
  if(host.scrollHeight>host.clientHeight+2)card.querySelector('.inline-story-picture')?.remove();
  let font=parseFloat(getComputedStyle(host).fontSize);const floor=innerHeight<560?15:16;
  while((host.scrollHeight>host.clientHeight+2||card.scrollHeight>card.clientHeight+2)&&font>floor){font-=.25;host.style.setProperty('font-size',font+'px','important');}
 }
 const coreFit=fitCoreQuestions;fitCoreQuestions=function(...args){const result=coreFit.apply(this,args);if(high.has(state?.level)&&innerHeight<560){document.querySelectorAll('.tick-question[data-large-current]').forEach(q=>{q.classList.toggle('higher-text-question',[...q.querySelectorAll('.tick-option')].some(n=>n.textContent.length>45));});}return result;};
 function finish(){
  if(!high.has(state?.level)||state.higherReadingRevision!==1||state.stage!=='story'||state.done)return;
  document.querySelector('.test-shell')?.classList.add('higher-reading-book');
  if(view==='sentences'){
   const card=document.querySelector('.language-card'),grid=card?.querySelector('.language-fields'),rows=[...grid?.children||[]];
   if(card&&grid){
    for(const row of rows){row.style.setProperty('white-space','normal','important');const span=row.lastElementChild;span.style.setProperty('white-space','normal','important');span.style.setProperty('flex','1 1 0','important');span.style.setProperty('min-width','0','important');span.style.removeProperty('letter-spacing');}
    let font=Math.min(innerHeight<560?19:24,24*activityTextSize/100);
    const ctx=document.createElement('canvas').getContext('2d');
    const apply=()=>rows.forEach(row=>{row.style.setProperty('font-size',font+'px','important');row.querySelectorAll('select').forEach(s=>{s.style.setProperty('font-size',font+'px','important');const cs=getComputedStyle(s);ctx.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;s.style.setProperty('--sentence-select-width',Math.ceil(ctx.measureText(s.selectedOptions[0]?.textContent||'Choose').width)+42+'px');});});apply();
    while((card.scrollHeight>card.clientHeight+2||grid.scrollHeight>grid.clientHeight+2||rows.some(n=>n.scrollWidth>n.clientWidth+2))&&font>15){font-=.5;apply();}
   }
  }
  if(isReview()){
   const task=extraTasksAt().review,at=cursor(),q=task.items[at],section=LEVELS[state.level].sections[state.p],host=document.querySelector('.independent-story');
   if(host){const proof=section.text.join(' ').includes(q.evidence)?[]:[q.evidence];host.innerHTML=proof.map(t=>'<p class="higher-review-evidence">'+childText(t,state.level)+'</p>').join('')+section.text.map((t,i)=>'<p>'+readingWordFragment(t,state.p,section.text.slice(0,i).join(' ').split(/\s+/).filter(Boolean).length)+'</p>').join('');readingWordKeyboardStops(host);host.closest('.reading-card')?.querySelector('.inline-story-picture')?.remove();fitPersistentStory();}
   const read=host?.closest('.reading-card');if(host&&read){if(innerHeight<560){host.style.setProperty('line-height','1.14','important');host.querySelectorAll('p').forEach(p=>{p.style.setProperty('margin-top','0','important');p.style.setProperty('margin-bottom','0','important');});}let font=parseFloat(getComputedStyle(host).fontSize);while((host.scrollHeight>host.clientHeight+2||read.scrollHeight>read.clientHeight+2)&&font>15){font-=.25;host.style.setProperty('font-size',font+'px','important');}}
   const card=document.querySelector('.higher-review-card');fitExtraActivity(card);
   card?.querySelectorAll('[data-higher-review-page]').forEach(b=>b.onclick=()=>{stopNarration(false);state.higherReviewCursor[state.p]=Number(b.dataset.higherReviewPage);store();render();});
   card?.querySelectorAll('[data-higher-review-answer]').forEach(b=>b.onclick=()=>answerExtra(task.prefix+cursor(),b.dataset.higherReviewAnswer,'review'));
  }
  fitPassage();
  window.refreshStudentLineHighlight?.();
 }
 const before=render;render=function(...args){adopt(state);document.documentElement.classList.toggle('higher-reading-active',high.has(state?.level)&&state.higherReadingRevision===1&&state.stage==='story'&&!state.done);const value=before.apply(this,args);finish();return value;};
 window.addEventListener('resize',()=>requestAnimationFrame(finish));document.fonts.ready.then(finish);
 window.HigherReading={revision:1,adopt,counts:data.counts,current};
 if(state)render();else landing();
})();
