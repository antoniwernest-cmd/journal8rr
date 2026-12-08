/* Final-gap sentences and optional passage artwork; original passages stay intact. */
(()=>{
 const supported=()=>['E','F','G','H'].includes(state?.level),data=()=>window.READING_PAGE_SUPPORT_DATA?.[state?.level];
 function migrate(s){
  if(!s||s.sid==='Teacher-copy'||!['E','F','G','H'].includes(s.level)||s.endBlankRevision||s.done&&s.sid!=='Teacher-Audit')return s;
  const next=window.READING_PAGE_SUPPORT_DATA[s.level],book=structuredClone(s.storyBookSnapshot||LEVELS[s.level]),archive=[];
  const label=w=>['child','children'].includes(w)?'Mia and Ben':w;
  const clear=(p,key)=>{delete s.answers[p][key];s.answerEdits||={};s.answerEdits[p]||={};s.answerEdits[p][key]={at:Date.now()*1000,value:null};};
  for(const[p,section]of book.sections.entries()){
   const preview=s.sid==='Teacher-Audit',closed=!preview&&s.locked?.some(l=>l.kind==='story'&&l.section===p+1),a=s.answers?.[p]||{};
   if(!closed&&(preview||!s.sectionLocks?.[p]?.language))for(const blank of section.cloze.blanks){
    const target=next.language[p].blanks.find(b=>b.id===blank.id);if(!target||![target.word,target.previousWord].includes(blank.word))continue;
    if(blank.word==='child'&&!section.text.join(' ').includes('Mia'))continue;
    const selected=a[blank.id],bank=section.cloze.bank.find(w=>w.id===selected),similar=selected?.match(new RegExp('^similar-'+blank.id+'-(\\d+)$')),response=bank?.word||(similar?window.concreteComparable?.(blank.word)[Number(similar[1])]:'')||'';
    if(selected!==undefined&&blank.prompt!==target.prompt)archive.push({section:p+1,item:'Earlier-'+blank.id,prompt:blank.prompt,options:section.cloze.bank.map(w=>label(w.word)),response:label(response),correct:label(blank.word),mark:response===blank.word?1:0});
    if(blank.word!==target.word){const correct=section.cloze.bank.find(w=>w.id===blank.token||w.word===blank.word);if(correct)correct.word=target.word;if(selected!==undefined)clear(p,blank.id);}
    Object.assign(blank,structuredClone(target));
   }
   if(!closed&&(preview||!s.sectionLocks?.[p]?.review)&&next.review[p]){
    s.extraTasks||={};s.extraTasks[p]||=structuredClone(window.EXTRA_TASKS[s.level][p]);const old=s.extraTasks[p].review||window.EXTRA_TASKS[s.level][p].review,target=structuredClone(next.review[p]);target.prefix=old.prefix;
    old.items.forEach((q,i)=>{const value=a[old.prefix+i];if(value===undefined)return;const n=target.items[i],changed=JSON.stringify(q.choices)!==JSON.stringify(n.choices);if(q.prompt!==n.prompt||changed)archive.push({section:p+1,item:'Earlier-'+old.prefix+i,prompt:q.reviewPrompt||q.prompt,options:q.choices,response:q.choices[Number(value)]||'',correct:q.choices[q.answer],mark:Number(value)===q.answer?1:0});if(changed){const sameKey=q.choices[q.answer]===n.choices[n.answer],j=n.choices.indexOf(q.choices[Number(value)]);if(sameKey&&j>=0){a[old.prefix+i]=String(j);s.answerEdits||={};s.answerEdits[p]||={};s.answerEdits[p][old.prefix+i]={at:Date.now()*1000,value:String(j)};}else clear(p,old.prefix+i);}});s.extraTasks[p].review=target;
   }
  }
  if(archive.length){s.contentRevisions||=[];s.contentRevisions.push({at:new Date().toISOString(),reason:'Sentence blanks moved to the end. Original responses are retained here.',level:s.level,rows:archive});}
  s.storyBookSnapshot=book;s.endBlankRevision=1;return s;
 }
 const read=readStoredAttempt;readStoredAttempt=function(...args){return migrate(read.apply(this,args));};
 const merge=mergeSavedResponses;mergeSavedResponses=function(a,b,...args){migrate(a);migrate(b);return merge.call(this,a,b,...args);};
 const sentence=sentenceForBlank;sentenceForBlank=function(section,blank){return supported()&&blank.endSentence?blank.endSentence:sentence.apply(this,arguments);};
 const report=results;results=function(...args){migrate(state);return report.apply(this,args);};
 let frame=0,rendering=0,finalFit=0;
 function clearArt(){document.querySelectorAll('.adaptive-passage-art').forEach(n=>n.remove());}
 function addArt(){
  if(!state||state.done||state.stage!=='story')return;
  const host=document.querySelector('.independent-story');if(!host?.getClientRects().length||!host.querySelector('p')||host.scrollHeight>host.clientHeight+2)return;
  clearArt();host.closest('.reading-card')?.querySelectorAll('.inline-story-picture').forEach(n=>n.remove());
  const section=LEVELS[state.level].sections[state.p],art=document.createElement('div');art.className='adaptive-passage-art';art.innerHTML=notebookPicture(section,'adaptive-passage-image');art.style.setProperty('height','0px','important');host.append(art);
  const box=host.getBoundingClientRect(),top=art.getBoundingClientRect().top,available=Math.floor(box.top+host.clientTop+host.clientHeight-top-3);
  if(available<110){art.remove();return;}
  const height=Math.min(available,host.clientWidth);art.style.setProperty('height',height+'px','important');const img=art.querySelector('img');img.style.setProperty('height',height+'px','important');img.style.setProperty('width','auto','important');img.style.setProperty('max-width','100%','important');img.style.setProperty('max-height','none','important');img.style.setProperty('min-height','0','important');
  if(host.scrollHeight>host.clientHeight+2)art.remove();
 }
 function finish(){
  finalFit++;
  try{if(supported()&&state?.stage==='story'&&view==='review'){
   document.querySelector('.test-shell')?.classList.add('large-art-mode');const card=document.querySelector('.review-card'),ws=document.querySelector('.test-workspace');
   if(card){if(innerHeight<=540){ws.dataset.layout='beside';document.querySelector('.test-shell').dataset.layout='beside';ws.style.setProperty('grid-template-columns','minmax(0,.48fr) minmax(0,.52fr)','important');}fitExtraActivity(card);let font=parseFloat(card.style.getPropertyValue('--review-font'))||22;const over=()=>[card,...card.querySelectorAll('.review-grid,.review-item')].some(n=>n.scrollHeight>n.clientHeight+3||n.scrollWidth>n.clientWidth+3);while(innerHeight<=540&&over()&&font>14){font-=.25;card.style.setProperty('--review-font',font+'px');}window.fitStudentQuestionReading?.();window.refreshStudentLineHighlight?.();}
  }}finally{finalFit--;}
  addArt();
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!rendering)finish();});}
 function fitWithClear(previous){return function(...args){clearArt();const result=previous.apply(this,args);if(!finalFit)schedule();return result;};}
 fitPersistentStory=fitWithClear(fitPersistentStory);fitCoreQuestions=fitWithClear(fitCoreQuestions);fitBeginnerSentenceText=fitWithClear(fitBeginnerSentenceText);if(window.fitStudentQuestionReading)window.fitStudentQuestionReading=fitWithClear(window.fitStudentQuestionReading);
 const before=render;render=function(...args){migrate(state);clearArt();rendering++;let result;try{result=before.apply(this,args);}finally{rendering--;}if(!rendering)finish();return result;};
 window.addEventListener('resize',clearArt,true);window.addEventListener('resize',()=>requestAnimationFrame(schedule));document.fonts.ready.then(schedule);if(state)render();
})();
