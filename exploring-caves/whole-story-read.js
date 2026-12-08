/* A separate, user-requested read-aloud comes before the numbered activities. */
(()=>{
 const levels=['E','F','G','H'];let playback=null;
 function record(){
  if(!state||!levels.includes(state.level)||['Teacher-copy','Teacher-Audit'].includes(state.sid))return null;
  if(!state.wholeStoryRead){const started=state.done||state.p>0||state.stage==='bike'||state.locked?.length||Object.keys(state.sectionLocks||{}).length||Object.values(state.answers||{}).some(a=>Object.keys(a).length)||Object.keys(state.readingRecords||{}).length;state.wholeStoryRead={version:1,required:!started,exempt:started?'Resumed earlier work':undefined,completed:{},part:0};store();}
  return state.wholeStoryRead;
 }
 const parts=()=>window.WHOLE_STORY_AUDIO?.[state.level]||[];
 const pending=()=>parts().findIndex((_,i)=>!record()?.completed[i]);
 function active(){const r=record();return !!(r?.required&&!r.finished&&state.storyTitleSeen&&!state.done&&!teacherAuditActive);}
 function stop(){if(!playback)return;const p=playback;playback=null;p.audio.onended=p.audio.onerror=null;p.audio.pause();p.audio.remove();}
 function fit(){const text=document.querySelector('.whole-story-text');if(!text)return;let font=parseFloat(getComputedStyle(text).fontSize);while((text.scrollHeight>text.clientHeight+2||text.scrollWidth>text.clientWidth+2)&&font>16){font-=.5;text.style.fontSize=font+'px';}}
 window.fitWholeStoryReading=fit;
 function turn(i){const r=record(),list=parts();if(!active()||!Number.isInteger(i)||i<0||i>=list.length)return;stop();r.part=i;store();draw();play(i);}
 function draw(){
  const r=record(),list=parts(),i=Math.max(0,Math.min(r.part||0,list.length-1)),part=list[i],ready=pending()<0,heard=Object.keys(r.completed).length;
  if(!part)return;
  $('app').innerHTML='<main class="whole-story-preview"><header><div><small>LISTEN TO THE WHOLE STORY · LEVEL '+escapeHTML(state.level)+'</small><h1>'+escapeHTML(document.title.replace(/ Story$/,''))+'</h1></div>'+captureButtonMarkup()+'<button type="button" data-preview-audit>Teacher audit</button></header><section class="whole-story-content"><article class="whole-story-reading"><h2>'+escapeHTML(part.title)+'</h2><div class="whole-story-text" tabindex="0">'+part.text.map(p=>'<p>'+escapeHTML(p)+'</p>').join('')+'</div></article><div class="whole-story-picture"><img decoding="async" fetchpriority="high" src="'+CAMP_ART[(LEVELS[state.level].sections[i].artPage??i)+1]+'" alt="'+escapeHTML(part.title)+'"></div></section><footer><nav aria-label="Story pages"><button type="button" class="story-page-back" data-preview-step="-1" aria-label="Previous story page" '+(i===0?'disabled':'')+'>← Back</button>'+list.map((p,n)=>'<button type="button" data-preview-part="'+n+'" aria-label="Story page '+(n+1)+'" aria-pressed="'+(n===i)+'">'+(n+1)+(r.completed[n]?' ✓':'')+'</button>').join('')+'<button type="button" class="story-page-next" data-preview-step="1" aria-label="Next story page" '+(i===list.length-1?'disabled':'')+'>Next page ➡️</button></nav><p data-preview-status role="status">Page '+(i+1)+' of '+list.length+'. '+(ready?'You heard the whole story. Lock & save to start the activities.':heard+' of '+list.length+' pages heard. '+(!playback&&r.completed[i]?'Page finished. Turn the page when you are ready.':'You can turn the page while listening.'))+'</p><div class="whole-story-controls"><a href="../index.html">← Stories</a><button type="button" data-preview-play>'+(playback?'⏹ Stop':'▶ Read page')+'</button>'+(ready?'<button type="button" class="primary" data-preview-finish><span class="whole-story-lock" aria-hidden="true">🔒</span> Lock & save →</button>':'')+'</div></footer></main>';
  document.querySelector('[data-preview-play]').onclick=()=>{if(playback){stop();draw();}else play(r.part||0);};
  document.querySelector('[data-preview-audit]').onclick=()=>openTeacherAudit();
  document.querySelectorAll('[data-preview-part]').forEach(b=>b.onclick=()=>turn(Number(b.dataset.previewPart)));
  document.querySelectorAll('[data-preview-step]').forEach(b=>b.onclick=()=>turn(i+Number(b.dataset.previewStep)));
  document.querySelector('[data-preview-finish]')?.addEventListener('click',()=>{if(pending()>=0)return;stop();r.finished=true;r.finishedAt=now();view='characters';state.p=0;state.stage='story';state.activityLocation={p:0,stage:'story',view:'characters'};pageStart=Date.now();store();render();});
  fit();if(typeof window.mountStudentLineHighlighter==='function')window.mountStudentLineHighlighter();
 }
 async function play(i){
  if(!active()||playback)return;const r=record(),part=parts()[i];if(!part)return;
  const audio=document.createElement('audio'),scope=state.startT+'|'+state.level,p={audio,index:i,scope};playback=p;r.part=i;audio.hidden=true;audio.preload='auto';audio.setAttribute('playsinline','');audio.src=caveMediaURL(part.audio);document.body.append(audio);store();draw();
  const failed=()=>{if(playback!==p)return;stop();draw();const status=document.querySelector('[data-preview-status]');if(status)status.textContent='Tap Read page to hear this page to the end. Your finished pages are saved.';};
  audio.onerror=failed;
  audio.onended=()=>{if(playback!==p||!active()||state.startT+'|'+state.level!==scope)return;let full=false;try{full=audio.ended&&Number.isFinite(audio.duration)&&audio.duration>0&&audio.currentTime>=audio.duration-.05&&audio.played.length>0&&audio.played.start(0)<.1&&audio.played.end(audio.played.length-1)>=audio.duration-.05;}catch{}if(!full){failed();return;}r.completed[i]||={at:now(),seconds:Math.round(audio.duration*100)/100};stop();r.part=i;store();draw();};
  try{await audio.play();}catch{failed();}
 }
 const before=render;render=function(...args){const r=record();if(active()){r.part=Math.max(0,Math.min(Number.isInteger(r.part)?r.part:0,parts().length-1));draw();return;}if(playback)stop();const result=before.apply(this,args);if(r?.required&&!r.finished&&document.querySelector('[data-start-story]')){const b=document.querySelector('[data-start-story]'),start=b.onclick;b.onclick=event=>{start.call(b,event);if(active())play(record().part||0);};}return result;};
 const report=results;results=function(...args){const r=report.apply(this,args),receipt=record();if(receipt)r.wholeStoryRead={...structuredClone(receipt),parts:parts().map((p,i)=>({title:p.title,completedAt:receipt.completed[i]?.at||'',seconds:receipt.completed[i]?.seconds||0}))};return r;};
 const print=prepareFullPrintReport;prepareFullPrintReport=function(r,...args){const host=print.call(this,r,...args),data=r.wholeStoryRead;if(data?.required){const section=document.createElement('section');section.className='pdf-summary';section.innerHTML='<h2>Whole-story read-aloud</h2><p>'+Object.keys(data.completed||{}).length+' of '+data.parts.length+' complete recordings heard before the activities.</p><table><thead><tr><th>Story part</th><th>Completed playback</th><th>Seconds</th></tr></thead><tbody>'+data.parts.map((p,i)=>'<tr><td>'+(i+1)+'. '+escapeHTML(p.title)+'</td><td>'+escapeHTML(p.completedAt||'Not yet heard')+'</td><td>'+p.seconds+'</td></tr>').join('')+'</tbody></table>';host.querySelector('.pdf-summary')?.after(section);}return host;};
 window.appendWholeStoryReadPdf=async function(report,api){const r=report.wholeStoryRead;if(!r?.required)return;api.setContext('Whole-story read-aloud');api.nextPage('Whole-story read-aloud');api.heading('Whole-story read-aloud',19);api.write(Object.keys(r.completed||{}).length+' of '+r.parts.length+' complete recordings heard before the activities.');api.write('Activities unlocked: '+(r.finished?'Yes':'Not yet')+'. Finished parts are retained when the student stops or resumes.');for(const[p,item]of r.parts.entries()){api.heading((p+1)+'. '+item.title,13);api.write('Completed playback: '+(item.completedAt||'Not yet heard'));api.write('Recording length heard: '+item.seconds+' seconds.');}};
 window.addEventListener('resize',()=>requestAnimationFrame(()=>{if(active())fit();}));window.addEventListener('pagehide',()=>{stop();if(state)store();});
 if(state)render();
})();
