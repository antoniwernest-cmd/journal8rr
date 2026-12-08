/* Six pictured spelling words; keep older saved sections and all their work intact. */
(()=>{
 const tasksBefore=extraTasksAt;
 extraTasksAt=function(p=state.p){
  let tasks=tasksBefore(p);const task=tasks.spelling;if(!task||!['E','F','G','H','I'].includes(state.level))return tasks;
  state.extraTasks||={};if(!state.extraTasks[p])tasks=state.extraTasks[p]=structuredClone(tasks);
  if(task.words.length===6)return tasks;
  const teacher=['Teacher-copy','Teacher-Audit'].includes(state.sid),closed=state.done||state.sectionLocks?.[p]?.spelling||state.locked?.some(l=>l.kind==='story'&&l.section===p+1);
  if(closed&&!teacher)return tasks;
  const words=task.words.slice(0,6),intro=state.extraTasks?.[0]?.wordParts||window.EXTRA_TASKS[state.level][0].wordParts;
  for(const q of intro.items){if(words.length>=6)break;if(words.some(w=>w.word===q.word))continue;const i=words.length,fresh=window.EXTRA_TASKS[state.level][p]?.spelling?.words.find(w=>w.word===q.word);if(fresh){words.push({...structuredClone(fresh),prefix:'s'+i});continue;}const units=/^(fl|wh|tr|br|sn|st)/.test(q.word)?q.units:[...q.word],pool=[...'abcdefghijklmnopqrstuvwxyz'].filter(l=>!q.word.includes(l)),letters=[...units,...pool.slice(i%10,i%10+2)].map((text,n)=>({id:'letter'+n,text})).reverse();words.push({word:q.word,units,prefix:'s'+i,letters,picture:structuredClone(q.picture),audio:q.audio});}
  const a=state.answers[p]||{};
  if(task.words.length>6&&!teacher){const rows=task.words.slice(6).flatMap((w,i)=>{const units=w.units||[...w.word],selected=units.map((_,n)=>w.letters.find(l=>l.id===a[w.prefix+'l'+n])?.text||'');if(!selected.some(Boolean)&&!a[w.prefix])return[];return[{section:p+1,item:'Earlier-S'+(i+7),prompt:'Spelling word heard: "'+w.word+'".',options:w.letters.map(l=>l.text),response:selected.map(s=>s||'_').join(' + '),correct:units.join(' + ')+' = '+w.word,picture:w.picture,mark:selected.join('')===w.word?1:0}];});if(rows.length){state.contentRevisions||=[];state.contentRevisions.push({reason:'Spelling now has six words; earlier additional responses retained.',level:state.level,rows});}}
  tasks.spelling={...task,version:6,words,items:words.map(w=>({prompt:'Hear the word. Arrange the tiles. Two tiles are extra.',choices:w.letters.map(t=>t.text),answer:0,skill:'Spell the pictured word'}))};
  if(state.spellingCursor?.[p]>5)state.spellingCursor[p]=5;return tasks;
 };
 if(state)render();
})();
