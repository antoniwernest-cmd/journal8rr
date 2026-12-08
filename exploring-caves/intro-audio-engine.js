/* One complete recording counts once; ordinary redraws must not cancel it. */
let introAudioRenderHold=null;
function releaseIntroRecording(active){
 if(!active)return;clearInterval(active.watch);clearTimeout(active.startTimer);
 const audio=active.audio;audio.onended=audio.onerror=audio.onpause=audio.ontimeupdate=audio.onplaying=null;
 try{audio.pause();}catch{}audio.remove();
}
function stopIntroAudio(){
 const active=introPlayback;if(active&&introAudioRenderHold===active)return;
 introPlayback=null;releaseIntroRecording(active);updateIntroAudioButtons();
 if(active){const status=document.querySelector('[data-intro-status]');if(status)status.textContent='Listening stopped. Tap the picture to hear the full recording again.';}
}
function updateIntroAudioButtons(){
 document.querySelectorAll('[data-intro-audio]').forEach(button=>{const playing=introPlayback?.group===button.dataset.introAudio&&introPlayback?.index===Number(button.dataset.audioIndex);button.disabled=!!introPlayback;button.classList.toggle('is-playing',playing);button.setAttribute('aria-busy',String(playing));});
 if(typeof updateSentencePlaybackFocus==='function')updateSentencePlaybackFocus();
}
async function hearIntroAudio(group,i){
 if(!state||state.done||view!==group||group==='readSentences'||introPlayback)return;
 if(syncLatest())return;const task=extraTasksAt()[group],item=task?.items[i];if(!item?.audio)return;
 stopNarration();if(taskLock(group)&&!groupComplete(group,LEVELS[state.level].sections[state.p],state.answers[state.p]||{}))reopenIncompleteSection(group);
 const audio=document.createElement('audio'),scope=state.startT+'|'+state.p,active={audio,group,index:i,scope,lastTime:0,lastProgress:performance.now(),started:false};
 audio.id='introAudioPlayer';audio.hidden=true;audio.preload='auto';audio.setAttribute('playsinline','');introPlayback=active;
 const current=()=>introPlayback===active&&state&&!state.done&&state.startT+'|'+state.p===scope&&view===group;
 const message=text=>{const node=document.querySelector('[data-intro-status]');if(node)node.textContent=text;};
 const failed=()=>{if(introPlayback!==active)return;introPlayback=null;releaseIntroRecording(active);updateIntroAudioButtons();message('The recording stopped. Tap its picture to listen again. Your finished listens are saved.');};
 const finish=event=>{
  if(!current())return;
  const ended=audio.ended||(event?.type==='ended'&&event.isTrusted),duration=audio.duration,time=audio.currentTime;
  let fullRange=false;try{fullRange=Number.isFinite(duration)&&duration>0&&time>=duration-.02&&audio.played.length>0&&audio.played.start(0)<=.1&&audio.played.end(audio.played.length-1)>=duration-.02;}catch{}
  if(!ended&&!fullRange)return;
  introPlayback=null;releaseIntroRecording(active);if(syncLatest())return;
  if(!taskLock(group))recordIntroEvent(group,i,'listen');render();
  document.querySelector('[data-intro-audio="'+group+'"][data-audio-index="'+i+'"]')?.focus({preventScroll:true});
 };
 audio.onended=finish;audio.ontimeupdate=()=>finish();audio.onerror=failed;
 audio.onpause=()=>{if(introPlayback!==active)return;finish();if(introPlayback===active)failed();};
 audio.onplaying=()=>{if(!current())return;active.started=true;active.lastProgress=performance.now();clearTimeout(active.startTimer);message(group==='listenSentences'?'Listening to sentence '+(i+1)+' of '+task.items.length+'…':'Listening…');};
 active.watch=setInterval(()=>{if(!current()){if(introPlayback===active)stopIntroAudio();return;}finish();if(introPlayback!==active)return;const time=audio.currentTime;if(time>active.lastTime+.01){active.lastTime=time;active.lastProgress=performance.now();}else if(active.started&&performance.now()-active.lastProgress>10000)failed();},200);
 active.startTimer=setTimeout(()=>{if(current()&&!active.started)failed();},10000);
 audio.src=caveMediaURL(item.audio);document.body.append(audio);if(!taskLock(group))recordIntroEvent(group,i,'tap');updateIntroAudioButtons();message(group==='characters'?'Playing '+item.name+'…':'Starting sentence '+(i+1)+'…');
 try{await audio.play();}catch{failed();}
}
const renderBeforeIntroAudioLifecycle=render;
render=function(){
 const active=introPlayback,previousHold=introAudioRenderHold;
 const samePage=active&&state&&!state.done&&state.stage==='story'&&state.startT+'|'+state.p===active.scope&&view===active.group;
 introAudioRenderHold=samePage?active:null;
 try{return renderBeforeIntroAudioLifecycle();}
 finally{introAudioRenderHold=previousHold;if(introPlayback){if(state&&!state.done&&state.stage==='story'&&state.startT+'|'+state.p===introPlayback.scope&&view===introPlayback.group)updateIntroAudioButtons();else stopIntroAudio();}}
};
