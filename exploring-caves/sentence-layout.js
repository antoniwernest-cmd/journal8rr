/* Presentation only: preserve the same answer keys, events, locks and autosave. */
(()=>{
 const measure=document.createElement('canvas').getContext('2d');
 function compactSelect(select){
  const option=select.selectedOptions[0];
  if(option?.value==='')option.textContent='Choose';
  const style=getComputedStyle(select);
  measure.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  const width=Math.ceil(measure.measureText(option?.textContent||'Choose').width)+40;
  select.style.setProperty('--sentence-select-width',width+'px');
 }
 function prepare(){
  const card=document.querySelector('.language-card'),grid=card?.querySelector('.language-fields');
  if(!card?.getClientRects().length||!grid)return null;
  const bank=card.querySelector('.sentence-word-bank'),head=card.querySelector('.test-card-head');
  if(bank&&head&&bank.parentElement!==head)head.append(bank);
  grid.style.setProperty('grid-template-columns','minmax(0,1fr)','important');
  card.querySelectorAll('.sentence-part-tools').forEach(n=>n.remove());
  for(const row of grid.children){row.hidden=false;row.style.removeProperty('font-size');row.style.removeProperty('letter-spacing');row.removeAttribute('data-sentence-font-fit');for(const s of row.querySelectorAll('select')){s.style.removeProperty('font-size');s.removeAttribute('data-sentence-font-fit');compactSelect(s);}}
  return {card,grid,rows:[...grid.children]};
 }
 const priorCore=fitCoreControls;
 fitCoreControls=function(...args){if(view!=='sentences')return priorCore.apply(this,args);prepare();};
 function fitSentenceStory(minimum=16){
  const story=document.querySelector('.independent-story'),read=story?.closest('.reading-card');if(!read)return;
  const over=()=>story.scrollHeight>story.clientHeight+2||read.scrollHeight>read.clientHeight+2;
  if(over())read.querySelector('.inline-story-picture')?.remove();
  let font=parseFloat(getComputedStyle(story).fontSize);
  while(over()&&font>minimum){font=Math.max(minimum,font-.5);story.style.setProperty('font-size',font+'px','important');}
 }
 function fitSentenceLines(){
  const shell=document.querySelector('.test-shell'),active=state&&!state.done&&state.stage==='story'&&view==='sentences';
  shell?.classList.toggle('sentence-lines-mode',!!active);if(!active)return;
  const setup=prepare();if(!setup)return;
  const {card,grid,rows}=setup,ws=card.closest('.test-workspace');
  if(innerHeight<=540){
   shell.classList.add('large-art-mode');const tools=document.querySelector('.test-tools');shell.style.setProperty('--sentence-tool-columns',tools.children.length<=11?tools.children.length:Math.ceil(tools.children.length/2));
   delete ws.dataset.sentenceLayout;delete card.dataset.sentenceFallback;card.dataset.sentenceRows=String(rows.length);
   ws.dataset.layout='beside';shell.dataset.layout='beside';ws.style.setProperty('grid-template-columns','minmax(0,.46fr) minmax(0,.54fr)','important');
   grid.style.setProperty('grid-template-columns','minmax(0,1fr)','important');rows.forEach(r=>r.style.removeProperty('grid-column'));
   function applyShort(font){for(const row of rows){row.style.setProperty('font-size',font+'px','important');for(const s of row.querySelectorAll('select')){s.style.setProperty('font-size',font+'px','important');compactSelect(s);}}}
   let font=Math.min(24,24*activityTextSize/100);applyShort(font);
   const over=()=>rows.some(r=>r.scrollWidth>r.clientWidth+1)||grid.scrollHeight>grid.clientHeight+2||card.scrollHeight>card.clientHeight+2;
   while(over()&&font>11.5){font-=.25;applyShort(font);}
   for(const row of rows){const excess=row.scrollWidth-row.clientWidth;if(excess>1){const span=row.lastElementChild,copy=span.cloneNode(true);copy.querySelectorAll('select').forEach(n=>n.remove());span.style.setProperty('letter-spacing',Math.max(-.35,-(excess+2)/Math.max(1,copy.textContent.length))+'px','important');}}
   grid.dataset.sentenceFont=String(font);fitSentenceStory(['E','F','G','H'].includes(state.level)?13:12.5);const story=document.querySelector('.independent-story');if(story.scrollHeight>story.clientHeight+2)story.classList.add('compact-story-lines');return;
  }
  delete card.dataset.sentenceFallback;rows.forEach(row=>row.style.removeProperty('grid-column'));
  card.dataset.sentenceRows=String(rows.length);
  const tools=document.querySelector('.test-tools');shell.style.setProperty('--sentence-tool-columns',tools.children.length<=11?tools.children.length:9);
  ws.dataset.layout='beside';shell.dataset.layout='beside';delete ws.dataset.sentenceLayout;
  ws.style.gridTemplateColumns='minmax(0,.43fr) minmax(0,.57fr)';
  const base=Math.min(28,26*(activityTextSize/100));
  function apply(font){for(const row of rows){row.style.setProperty('font-size',font+'px','important');for(const s of row.querySelectorAll('select')){s.style.setProperty('font-size',font+'px','important');compactSelect(s);}}if(card.dataset.sentenceFallback)for(const row of rows)row.style.gridColumn=row.lastElementChild.getBoundingClientRect().width+30>grid.clientWidth/2?'1 / -1':'auto';}
  const fitsWidth=()=>rows.every(row=>row.scrollWidth<=row.clientWidth+1);
  apply(16);
  fitSentenceStory();
  if(!fitsWidth()){
   ws.dataset.sentenceLayout='wide';
   const desired=rows.length*56+(rows.length-1)*8+100;
   ws.style.setProperty('--sentence-answer-height',Math.min(desired,ws.clientHeight-160)+'px');
  }
  fitSentenceStory();
  if(ws.dataset.sentenceLayout==='wide'){
   const story=document.querySelector('.independent-story'),read=story?.closest('.reading-card');
   for(let attempt=0;attempt<5;attempt++){
    const overflow=Math.max(0,story.scrollHeight-story.clientHeight,read.scrollHeight-read.clientHeight);
    if(overflow<=2)break;
    const height=parseFloat(ws.style.getPropertyValue('--sentence-answer-height'))-overflow-5;
    ws.style.setProperty('--sentence-answer-height',height+'px');
    fitSentenceStory();
   }
  }
  apply(base);
  let font=base;
  while(font>12&&(!fitsWidth()||grid.scrollHeight>grid.clientHeight+2||card.scrollHeight>card.clientHeight+2)){font-=.5;apply(font);}
  if(ws.dataset.sentenceLayout==='wide'&&(!fitsWidth()||grid.scrollHeight>grid.clientHeight+2||card.scrollHeight>card.clientHeight+2)){
   card.dataset.sentenceFallback='true';grid.style.setProperty('grid-template-columns','repeat(2,minmax(0,1fr))','important');
   ws.style.setProperty('--sentence-answer-height',Math.max(160,ws.clientHeight-120)+'px');
   fitSentenceStory(14.5);
   const story=document.querySelector('.independent-story'),read=story.closest('.reading-card');
   for(let i=0;i<5;i++){const extra=Math.max(0,story.scrollHeight-story.clientHeight,read.scrollHeight-read.clientHeight);if(extra<=2)break;ws.style.setProperty('--sentence-answer-height',(parseFloat(ws.style.getPropertyValue('--sentence-answer-height'))-extra-4)+'px');fitSentenceStory(14.5);}
   font=base;apply(font);const minimum=state.level==='P'&&innerWidth<900?10:12;while(font>minimum&&(!fitsWidth()||grid.scrollHeight>grid.clientHeight+2||card.scrollHeight>card.clientHeight+2)){font-=.5;apply(font);}
   if(state.level==='P'&&innerWidth<900&&!fitsWidth())for(const row of rows){const extra=row.scrollWidth-row.clientWidth;if(extra<=1)continue;const text=row.lastElementChild.cloneNode(true);text.querySelectorAll('select').forEach(n=>n.remove());row.style.setProperty('letter-spacing',Math.max(-.5,-(extra+3)/Math.max(1,text.textContent.length))+'px','important');}
  }
  grid.dataset.sentenceFont=String(font);
 }
 fitBeginnerSentenceText=fitSentenceLines;
 function simplifyReview(){
  if(view!=='review'||!document.querySelector('.review-card'))return;
  for(const row of document.querySelectorAll('.review-item')){
   const heading=row.querySelector('.review-question-title'),stem=row.querySelector('.review-stem');
   if(!heading||!stem)continue;
   const audio=heading.querySelector('[data-question-audio]');if(audio)stem.prepend(audio);
   heading.remove();
  }
  fitExtraActivity(document.querySelector('.review-card'));
 }
 const beforeRender=render;
 render=function(...args){const value=beforeRender.apply(this,args);fitSentenceLines();simplifyReview();return value;};
 window.addEventListener('resize',()=>{if(view==='sentences')requestAnimationFrame(fitSentenceLines);});
 document.fonts.ready.then(()=>{if(view==='sentences')fitSentenceLines();});
 if(state)render();
})();
