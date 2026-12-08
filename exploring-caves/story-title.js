/* A cover is outside the numbered assessment. Resuming work never reopens it. */
(()=>{
 function hasWork(s){return !!(s.done||s.p>0||s.stage==='bike'||s.locked?.length||Object.keys(s.sectionLocks||{}).length||Object.values(s.answers||{}).some(a=>Object.keys(a).length)||Object.keys(s.bikeAnswers||{}).length);}
 function cover(){pageStart=null;stopNarration(false);store();const title=document.title.replace(/ Story$/,'');$('app').innerHTML='<main class="story-title-page test-shell"><header class="story-title-heading"><div><small>ADVENTURE READING · LEVEL '+escapeHTML(state.level)+'</small><h1>'+escapeHTML(title)+'</h1></div>'+captureButtonMarkup()+'</header><div class="story-cover-art"><img src="assets/optimized/title-cover-v1-662e1b8f611e.webp" alt="Mia, Ben and Joe in '+escapeHTML(title)+'"></div><footer class="story-title-actions"><a href="../index.html" class="cover-library">← Stories</a><button type="button" data-start-story class="cover-start">Start story ➜</button><button type="button" data-cover-audit class="cover-audit">Teacher audit</button></footer></main>';
 document.querySelector('[data-start-story]').onclick=()=>{state.storyTitleSeen=true;pageStart=Date.now();store();render();};document.querySelector('[data-cover-audit]').onclick=()=>openTeacherAudit();}
 const prior=render;render=function(...args){if(state&&!state.storyTitleSeen&&!teacherAuditActive){if(hasWork(state)||['Teacher-copy','Teacher-Audit'].includes(state.sid)){state.storyTitleSeen=true;}else{return cover();}}return prior.apply(this,args);};
 if(state)render();
})();
