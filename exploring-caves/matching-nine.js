/* One full-page matching grid, with nine whole words and nine visible picture pads. */
(()=>{
 const pictureLayouts=new Map();
 const lower=level=>['E','F','G','H','I'].includes(level),previous=pictureTask;
 pictureTask=function(level=state.level,p=state.p){
  const task=previous(level,p);if(!lower(level)||task.words.length>=9)return task;
  const closed=state?.level===level&&(state.done||state.sectionLocks?.[p]?.pictures||state.locked?.some(l=>l.kind==='story'&&l.section===p+1));
  if(closed&&!['Teacher-copy','Teacher-Audit'].includes(state.sid))return task;
  const config=window.READING_CONFIG,words=[...task.words],start=(p*4)%config.objects.length;
  for(let i=0;words.length<9&&i<config.objects.length;i++){const word=config.objects[(start+i)%config.objects.length];if(!words.includes(word))words.push(word);}
  const next={...task,version:9,split:false,words,indices:words.map(w=>config.objects.indexOf(w)),order:[2,0,4,6,1,7,3,8,5]};delete next.parts;
  if(state?.level===level){state.pictureTasks||={};state.pictureTasks[p]=structuredClone(next);}return next;
 };
 const markup=pictureMarkup;pictureMarkup=function(...args){const html=markup.apply(this,args);return lower(state.level)?html.replace('whole-word-picture-card','whole-word-picture-card nine-picture-card').replaceAll('<span>Drop word</span>','<span>Drop</span>'):html;};
 const fit=fitPictureActivityRows;fitPictureActivityRows=function(config){
  if(!config.card?.classList.contains('nine-picture-card'))return fit(config);
  config.card.querySelectorAll('.activity-item-pager').forEach(n=>n.remove());config.rows.forEach(n=>n.hidden=false);
  const count=config.rows.length,key=[state.startT,state.level,state.p,innerWidth,innerHeight,activityTextSize,count].join('|'),stable=document.querySelector('.test-shell')?.classList.contains('large-art-mode'),saved=stable?pictureLayouts.get(key):null,bank=config.card.querySelector('.picture-word-bank');
  if(saved&&bank)bank.style.setProperty('min-height',saved.bankHeight+'px','important');
  const gap=6,pad=Math.max(...config.rows.map(n=>n.querySelector('.picture-pad').getBoundingClientRect().height)),width=config.grid.clientWidth,height=config.grid.clientHeight;
  let best={columns:1,side:0};
  for(const columns of(count===9?[3,5,9]:[2,4])){const rows=Math.ceil(count/columns),cellWidth=(width-gap*(columns-1))/columns,cellHeight=(height-gap*(rows-1))/rows,side=Math.min(cellWidth-8,cellHeight-pad-8);if(cellWidth>=88&&side>best.side)best={columns,side};}
  if(stable&&!saved)pictureLayouts.set(key,{columns:best.columns,bankHeight:bank?.getBoundingClientRect().height||36});
  const columns=saved?.columns||best.columns,rows=Math.ceil(count/columns),last=count%columns||columns,gcd=(a,b)=>b?gcd(b,a%b):a,tracks=columns*last/gcd(columns,last);
  config.grid.style.setProperty('grid-template-columns','repeat('+tracks+',minmax(0,1fr))','important');config.grid.style.setProperty('grid-template-rows','repeat('+rows+',minmax(0,1fr))','important');
  config.rows.forEach((n,i)=>{const row=Math.floor(i/columns),cells=row===rows-1?last:columns;n.style.gridColumn='span '+tracks/cells;n.style.gridRow=String(row+1);});
  config.grid.dataset.pictureColumns=String(columns);config.grid.dataset.visibleStart='0';config.grid.dataset.visibleEnd=String(count);
 };
 const place=placePictureWord;placePictureWord=function(key,word,source){
  if(!lower(state.level))return place(key,word,source);
  if(syncLatest()||!state||state.done||taskLock('pictures'))return;const task=pictureTask(),index=Number(key.slice(1));if(!/^v\d+$/.test(key)||index>=task.words.length||!task.words.includes(word))return;
  const a=state.answers[state.p]||={},old=a[key],existing=source||task.words.map((_,i)=>'v'+i).find(k=>a[k]===word);
  if(existing&&existing!==key){if(old)a[existing]=old;else delete a[existing];noteAnswerEdit(existing,a[existing]);}
  a[key]=word;noteAnswerEdit(key,word);pictureSelection=null;navpush('picture_answer_changed',key);render();const pad=document.querySelector('[data-picture-pad="'+key+'"]');pad?.focus({preventScroll:true});pad?.classList.add('picture-drop-ready');setTimeout(()=>pad?.classList.remove('picture-drop-ready'),650);
 };
 const complete=groupComplete;groupComplete=function(group,section,answers={}){if(group!=='pictures'||!lower(state.level))return complete(group,section,answers);const task=pictureTask();return task.legacySplit?task.words.every((_,i)=>picturePartResponse(task.legacySplit,answers,i).complete):task.words.every((_,i)=>task.words.includes(answers['v'+i]));};
 const renderBefore=render;render=function(...args){const value=renderBefore.apply(this,args);if(view==='matching'&&state?.stage==='story'){document.querySelector('.test-shell')?.classList.add('large-art-mode');const card=document.querySelector('.nine-picture-card'),grid=card?.querySelector('.picture-pairs');if(grid)fitPictureActivityRows({card,grid,rows:[...grid.children]});}return value;};
 window.addEventListener('resize',()=>requestAnimationFrame(()=>{if(view!=='matching')return;const card=document.querySelector('.nine-picture-card'),grid=card?.querySelector('.picture-pairs');if(grid)fitPictureActivityRows({card,grid,rows:[...grid.children]});}));
 if(state)render();
})();
