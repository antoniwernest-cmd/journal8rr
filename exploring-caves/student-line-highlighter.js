/* A student reading aid; never changes answers or teacher word marks. */
(()=>{
 const selector='.independent-story,.whole-story-text';
 function key(){const part=document.querySelector('[data-preview-part][aria-pressed="true"]');return part?'read-aloud-'+part.dataset.previewPart:'reading-'+state.p;}
 function nodes(host){const result=[],walk=document.createTreeWalker(host,NodeFilter.SHOW_TEXT);while(walk.nextNode())if(!walk.currentNode.parentElement.closest('.student-line-band'))result.push(walk.currentNode);return result;}
 function offsetAt(host,node,offset){let sum=0;for(const n of nodes(host)){if(n===node)return sum+offset;sum+=n.length;}return 0;}
 function rangeAt(host,offset){for(const n of nodes(host)){if(offset<n.length){const r=document.createRange();r.setStart(n,offset);r.setEnd(n,Math.min(n.length,offset+1));return r;}offset-=n.length;}return null;}
 function apply(){
  for(const host of document.querySelectorAll(selector)){
   host.querySelector('.student-line-band')?.remove();if(!state?.studentLineHighlighter?.enabled)continue;
   const saved=state.studentLineHighlighter.positions?.[key()]??0,range=rangeAt(host,saved),box=range?.getBoundingClientRect();if(!box||box.height<1)continue;
   const root=host.getBoundingClientRect(),band=document.createElement('div');band.className='student-line-band';band.setAttribute('aria-hidden','true');Object.assign(band.style,{top:(box.top-root.top+host.scrollTop-host.clientTop)+'px',height:box.height+'px'});host.prepend(band);
  }
 }
 function mount(){
  if(!state)return;
  for(const host of document.querySelectorAll(selector)){
   const head=host.closest('.reading-card')?.querySelector('.test-card-head')||host.parentElement.querySelector('h2');if(!head||head.querySelector('[data-student-line-toggle]')||head.parentElement.querySelector(':scope>[data-student-line-toggle]'))continue;
   const button=document.createElement('button');button.type='button';button.className='student-line-button';button.dataset.studentLineToggle='';button.textContent='🖍️ Line';button.title='Turn on, then tap the line you are reading.';button.setAttribute('aria-label','Highlight the line I am reading');button.setAttribute('aria-pressed',String(!!state.studentLineHighlighter?.enabled));
   button.onclick=()=>{state.studentLineHighlighter||={enabled:false,positions:{}};state.studentLineHighlighter.enabled=!state.studentLineHighlighter.enabled;state.studentLineHighlighterUsed||=state.studentLineHighlighter.enabled;button.setAttribute('aria-pressed',String(state.studentLineHighlighter.enabled));store();apply();};
   if(head.tagName==='H2'){const bar=document.createElement('div');bar.className='whole-story-reading-head';head.before(bar);bar.append(head,button);}else head.insertBefore(button,head.querySelector('.test-word-count'));
  }
  if(state.stage==='story'&&!document.querySelector('.whole-story-text')){if(view==='sentences'&&typeof fitBeginnerSentenceText==='function')fitBeginnerSentenceText();else if(typeof fitPersistentStory==='function')fitPersistentStory();}
  window.fitStudentQuestionReading?.();window.fitWholeStoryReading?.();
  apply();
 }
 document.addEventListener('click',event=>{
  const host=event.target.closest(selector);if(!host||!state?.studentLineHighlighter?.enabled)return;
  event.preventDefault();event.stopImmediatePropagation();
  const caret=document.caretRangeFromPoint?.(event.clientX,event.clientY);let node=caret?.startContainer,offset=caret?.startOffset||0;if(event.detail===0){const walk=document.createTreeWalker(event.target,NodeFilter.SHOW_TEXT);node=walk.nextNode();offset=0;}
  if(!node||!host.contains(node)||node.nodeType!==Node.TEXT_NODE){let best=null;for(const n of nodes(host)){const r=document.createRange();r.selectNodeContents(n);for(const box of r.getClientRects()){const distance=Math.abs(event.clientY-(box.top+box.height/2));if(box.height&&(!best||distance<best.distance))best={node:n,box,distance};}}if(!best)return;const c=document.caretRangeFromPoint?.(best.box.left+2,best.box.top+best.box.height/2);node=c?.startContainer||best.node;offset=c?.startOffset||0;}
  state.studentLineHighlighter.positions||={};state.studentLineHighlighter.positions[key()]=offsetAt(host,node,offset);store();apply();
 },true);
 const before=render;render=function(...args){const r=before.apply(this,args);mount();requestAnimationFrame(apply);return r;};
 window.mountStudentLineHighlighter=mount;window.refreshStudentLineHighlight=apply;window.addEventListener('resize',()=>requestAnimationFrame(apply));if(state)mount();
})();
