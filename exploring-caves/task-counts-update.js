/* Six visible cloze rows, seven choices, and three spelling words for E/F/G. */
function migrateReadingTaskCounts(value){
 if(!value||value.done||!['E','F','G'].includes(value.level)||value.taskCountVersion===3)return value;
 const fresh=window.EXTRA_TASKS?.[value.level]?.[0];if(!fresh?.listenFill||fresh.listenFill.items.length!==6)return value;
 const tasks=value.extraTasks?.[0],answers=value.answers?.[0]||{},reopen=[];
 if(tasks){
  if(tasks.listenFill?.items.length>6){const old=tasks.listenFill,prefix=fresh.listenFillNext.prefix,revision=Date.now()*1000;tasks.listenFillNext={...structuredClone(old),prefix,items:old.items.slice(5,10)};value.answerEdits||={};value.answerEdits[0]||={};for(let i=5;i<10;i++){const from=old.prefix+i,to=prefix+(i-5);for(const[key,response]of Object.entries(answers))if(key===from||key.startsWith(from+'_')){const target=to+key.slice(from.length);if(answers[target]===undefined){answers[target]=response;value.answerEdits[0][target]={at:revision,value:response};}delete answers[key];value.answerEdits[0][key]={at:revision,value:null};}}if(value.sectionLocks?.[0]?.listenFill&&!value.sectionLocks[0].listenFillNext)value.sectionLocks[0].listenFillNext=structuredClone(value.sectionLocks[0].listenFill);tasks.listenFill={...old,items:old.items.slice(0,5)};}
  for(const group of ['listenFill','listenFillNext']){
   const old=tasks[group],next=fresh[group];if(!old)continue;
   if(old.items.length===6&&old.wordBank?.length===7)continue;
   const correctWords=next.items.map(q=>q.word),oldBank=old.wordBank||old.items.map(q=>q.word),retainedExtra=old.items.map((_,i)=>answers[old.prefix+i]).find(w=>typeof w==='string'&&oldBank.includes(w)&&!correctWords.includes(w)),bank=[...correctWords,retainedExtra||next.wordBank[6]],accepted=new Set(bank);
   old.items.forEach((q,i)=>{const response=answers[old.prefix+i];if(typeof response==='string'&&(old.wordBank||old.items.map(q=>q.word)).includes(response)){accepted.add(response);if(!next.wordBank.includes(response)){value.contentRevisions||=[];value.contentRevisions.push({reason:'Earlier cloze choice retained when the word bank changed.',level:value.level,rows:[{section:1,item:old.prefix+i,prompt:q.before+'______'+q.after,options:old.wordBank||old.items.map(q=>q.word),response,correct:q.word,mark:response===q.word?1:0,picture:q.picture}]});}}});
   tasks[group]={...structuredClone(next),wordBank:bank,legacyAcceptedWords:[...accepted]};
   if(value.sectionLocks?.[0]?.[group]&&!accepted.has(answers[next.prefix+5])){
    value.sectionLockResets||={};value.sectionLockResets[0]||={};value.sectionLockResets[0][group]=Date.now()*1000;delete value.sectionLocks[0][group];reopen.push(group);
   }
  }
  const spelling=tasks.spelling;
  if(spelling?.words?.length>3){
   const rows=spelling.words.slice(3).flatMap((word,i)=>{const units=word.units||[...word.word],letters=units.map((_,n)=>word.letters.find(l=>l.id===answers[word.prefix+'l'+n])?.text||'');if(!letters.some(Boolean)&&!answers[word.prefix])return[];const response=letters.some(Boolean)?letters.map(s=>s||'_').join(' + ')+' = '+letters.map(s=>s||'_').join(''):String(answers[word.prefix]);return[{section:1,item:'Earlier-S'+(i+4),prompt:'Spelling word heard: "'+word.word+'". Arrange the tiles.',options:word.letters.map(l=>l.text),response,correct:units.join(' + ')+' = '+word.word,mark:letters.every(Boolean)&&letters.join('')===word.word?1:0,picture:word.picture}];});
   if(rows.length){value.contentRevisions||=[];value.contentRevisions.push({reason:'Spelling reduced to three words; previous additional work retained.',level:value.level,rows});}
   tasks.spelling={...spelling,version:4,words:spelling.words.slice(0,3),items:spelling.items.slice(0,3)};
   if(value.spellingCursor?.[0]>2)value.spellingCursor[0]=2;
  }
 }
 if(reopen.length){value.locked=(value.locked||[]).filter(l=>!(l.kind==='story'&&l.section===1));value.p=0;value.stage='story';value.activityLocation={p:0,stage:'story',view:reopen[0]};value.taskCountReopened=reopen;}
 for(const[p,cached]of Object.entries(value.extraTasks||{})){if(Number(p)<1||!cached.spelling)continue;const task=cached.spelling,a=value.answers?.[p]||{},offset=Number(p)===1?3:0,rows=(task.words||[]).slice(offset).flatMap((word,i)=>{const units=word.units||[...word.word],selected=units.map((_,n)=>word.letters.find(l=>l.id===a[word.prefix+'l'+n])?.text||'');if(!selected.some(Boolean)&&!a[word.prefix])return[];return[{section:Number(p)+1,item:'Earlier-S'+(i+offset+1),prompt:'Spelling word heard: "'+word.word+'".',options:word.letters.map(l=>l.text),response:selected.some(Boolean)?selected.map(s=>s||'_').join(' + ')+' = '+selected.join(''):String(a[word.prefix]),correct:units.join(' + ')+' = '+word.word,mark:selected.every(Boolean)&&selected.join('')===word.word?1:0,picture:word.picture}];});if(rows.length){value.contentRevisions||=[];value.contentRevisions.push({reason:Number(p)===1?'Spelling reduced to three words; previous additional work retained.':'Spelling removed from chapters 3 and 4; original work retained.',level:value.level,rows});}if(Number(p)===1){cached.spelling={...task,words:task.words.slice(0,3),items:task.items.slice(0,3)};if(value.spellingCursor?.[p]>2)value.spellingCursor[p]=2;continue;}delete cached.spelling;if(value.sectionLocks?.[p])delete value.sectionLocks[p].spelling;if(value.activityLocation?.p===Number(p)&&value.activityLocation?.view==='spelling')value.activityLocation.view='story';}
 value.taskCountVersion=3;return value;
}
(()=>{
 const beforeRead=readStoredAttempt;readStoredAttempt=function(level,id){const old=beforeRead(level,id),needed=old&&!old.done&&['E','F','G'].includes(old.level)&&old.taskCountVersion!==3,result=migrateReadingTaskCounts(old);if(needed)attemptStorage.setItem(attemptKey(level,id),JSON.stringify(result));return result;};
 const beforeMerge=mergeSavedResponses;mergeSavedResponses=function(current,saved){migrateReadingTaskCounts(current);migrateReadingTaskCounts(saved);beforeMerge(current,saved);current.taskCountVersion=Math.max(current.taskCountVersion||0,saved.taskCountVersion||0);};
 const beforeTasks=extraTasksAt;extraTasksAt=function(p=state.p){migrateReadingTaskCounts(state);return beforeTasks(p);};
 const beforeRender=render;render=function(...args){const changed=state&&!state.done&&['E','F','G'].includes(state.level)&&state.taskCountVersion!==3;migrateReadingTaskCounts(state);if(changed&&state?.taskCountReopened?.length)view=state.activityLocation.view;if(state&&['E','F','G'].includes(state.level)&&state.p>=2&&view==='spelling')view='story';return beforeRender.apply(this,args);};
 if(state&&!state.done&&['E','F','G'].includes(state.level)){migrateReadingTaskCounts(state);if(state.taskCountReopened?.length)view=state.activityLocation.view;if(!teacherAuditActive)store();render();}
})();
