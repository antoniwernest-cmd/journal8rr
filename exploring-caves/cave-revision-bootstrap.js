/* The revised cave plot is for new attempts; earlier responses keep their own story. */
(()=>{
 const prior=window.CAVE_PREVIOUS,books=window.CAVE_CURRENT_BOOKS,tasks=window.CAVE_CURRENT_EXTRA;
 let selected='';
 function apply(s){
  if(!s)return;
  if(s.caveStoryRevision===undefined)s.caveStoryRevision=['Teacher-copy','Teacher-Audit'].includes(s.sid)?2:1;
  const current=s.caveStoryRevision===2,source=current?books:prior.books,sourceTasks=current?tasks:prior.extra;
  if(!s.storyBookSnapshot||!current&&s.storyBookSnapshot.caveStoryRevision===2)s.storyBookSnapshot=structuredClone(source[s.level]);
  s.caveTaskSnapshot||=structuredClone(sourceTasks[s.level]);
  s.extraTasks||={};
  // Filled task definitions are frozen too: old answer indices must keep their old meaning.
  for(let p=0;p<s.storyBookSnapshot.sections.length;p++)s.extraTasks[p]||=structuredClone(s.caveTaskSnapshot[p]);
  s.coherenceRevision=2;s.activityAuditVersion=1;s.contentReviewVersion=1;s.concreteReviewVersion=1;s.endBlankRevision=1;s.taskCountVersion=3;
  if(['L','M','N','P','R'].includes(s.level))s.higherReadingTasks=s.caveTaskSnapshot;
  if(s.level==='I')s.lowerAuditTasks=s.caveTaskSnapshot;
  LEVELS[s.level]=s.storyBookSnapshot;window.EXTRA_TASKS[s.level]=s.caveTaskSnapshot;
  window.WHOLE_STORY_AUDIO=current?window.CAVE_CURRENT_WHOLE:prior.whole;
  const art=current?window.CAVE_CURRENT_ART:window.CAVE_OLD_ART,key=s.caveStoryRevision+'|'+s.level;
  if(selected!==key){window.CAMP_ART.splice(0,window.CAMP_ART.length,...art);window.CAMP_REPORT_ART=art.slice();if(typeof reportArt!=='undefined')reportArt=null;selected=key;}
 }
 const read=readStoredAttempt;readStoredAttempt=function(...args){const s=read.apply(this,args);apply(s);return s;};
 const adopt=window.adoptHigherReading;window.adoptHigherReading=function(s){adopt?.(s);apply(s);};
 window.applyCaveRevision=apply;
})();
