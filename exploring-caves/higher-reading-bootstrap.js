/* Select the saved book before any automatic resume or older migration runs. */
(()=>{
 const high=new Set(['L','M','N','P','R']),data=window.HIGHER_READING_DATA;
 const current=window.HIGHER_READING_CURRENT={books:{},extra:{}};
 for(const level of high){current.books[level]=structuredClone(LEVELS[level]);current.extra[level]=structuredClone(window.EXTRA_TASKS[level]);}
 function adopt(s){
  if(s?.level==='I'&&data.lowerAudit){
   if(s.lowerAuditRevision===undefined)s.lowerAuditRevision=['Teacher-Audit','Teacher-copy'].includes(s.sid)?1:0;
   const v=s.lowerAuditRevision===1?data.lowerAudit.current:data.lowerAudit.previous;s.storyBookSnapshot||=structuredClone(v.book);s.lowerAuditTasks||=structuredClone(v.extra);LEVELS.I=s.storyBookSnapshot;window.EXTRA_TASKS.I=s.lowerAuditTasks;return;
  }

  if(!s||!high.has(s.level))return;
  if(s.higherReadingRevision===undefined)s.higherReadingRevision=['Teacher-Audit','Teacher-copy'].includes(s.sid)?1:0;
  if(s.higherReadingRevision===1&&s.levelProgressionRevision===undefined)s.levelProgressionRevision=['Teacher-Audit','Teacher-copy'].includes(s.sid)?1:0;
  const higher=s.higherReadingRevision===1,latest=higher&&s.levelProgressionRevision===1,base=higher?(latest?current:data.priorHigher||current):data.legacy,earlier=!higher&&(s.coherenceBook==='earlier'||!s.coherenceRevision)&&window.COHERENCE_LEGACY;
  s.storyBookSnapshot||=structuredClone((earlier||base).books[s.level]);
  s.higherReadingTasks||=structuredClone((earlier||base).extra[s.level]);
  s.higherReadingPictures||=structuredClone((higher?(latest?data.pictures:data.priorHigher?.pictures||data.pictures):data.legacy.pictures)[s.level]);
  LEVELS[s.level]=s.storyBookSnapshot;window.EXTRA_TASKS[s.level]=s.higherReadingTasks;
 }
 const read=readStoredAttempt;readStoredAttempt=function(...args){const s=read.apply(this,args);adopt(s);return s;};
 window.adoptHigherReading=adopt;
})();
