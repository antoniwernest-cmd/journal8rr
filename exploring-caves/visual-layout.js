/* Run after both student and audit toolbars have their final dimensions. */
function fitVisualActivities(){
 const ws=document.querySelector('.test-workspace');if(!ws||!state||state.stage!=='story')return;
 const lower=['E','F','G','H','I'].includes(state.level),read=ws.querySelector('.reading-card');
 if(lower&&['story','sentences','matching'].includes(view)&&ws.dataset.layout!=='beside'){
  const image=ws.querySelector('.question-illustration'),pairs=ws.querySelector('.picture-pairs');
  if((image?.getClientRects().length&&image.clientHeight<150)||(pairs?.getClientRects().length&&pairs.clientHeight<240)){
   if(!ws.querySelector('.comprehension-card')){const card=document.createElement('section');card.className='test-card comprehension-card';card.innerHTML='<h2>'+extraSectionNumber('questions')+'. Questions</h2><p>Use the story beside you.</p>';card.append(read.querySelector('.tick-questions'),read.querySelector('.section-save'));ws.append(card);}
   ws.dataset.layout='beside';document.querySelector('.test-shell').dataset.layout='beside';ws.style.gridTemplateColumns='minmax(0,.45fr) minmax(0,.55fr)';fitPersistentStory();
  }
 }
 const card=ws.querySelector('.comprehension-card');
 if(lower&&view==='story'&&card?.getClientRects().length){card.classList.add('illustrated-questions');fitCoreQuestions();}
 if(view==='matching')fitPhonicsPictures();
 if(view==='spelling')fitSpellingCard();
 const extra=ws.querySelector('[data-extra-card]');if(extra?.matches('.picture-descriptions'))fitExtraActivity(extra);
}

/* Use spare sentence-panel space for larger reading and dropdowns, without
   hiding another item or adding a set. Run after the final toolbar fitting. */
function fitBeginnerSentenceText(){
 if(!state||state.stage!=='story'||!['E','F','G','H','I'].includes(state.level)||view!=='sentences')return;
 const workspace=document.querySelector('.test-workspace'),card=workspace?.querySelector('.language-card'),grid=card?.querySelector('.language-fields');
 if(workspace?.dataset.layout!=='beside'||!card?.getClientRects().length||!grid)return;
 const rows=[...grid.children].filter(n=>n.getClientRects().length);if(!rows.length)return;
 const text=rows.flatMap(row=>[row,...row.querySelectorAll('select')]);
 text.forEach(n=>{if(n.dataset.sentenceFontFit){n.style.removeProperty('font-size');delete n.dataset.sentenceFontFit;}});
 grid.dataset.readingScale='1.00';
 const bases=text.map(n=>parseFloat(getComputedStyle(n).fontSize));
 const over=n=>n&&n.getClientRects().length&&(n.scrollHeight>n.clientHeight+2||n.scrollWidth>n.clientWidth+2);
 const crowded=()=>[card,grid,grid.parentElement,...rows,...rows.map(n=>n.lastElementChild)].some(over);
 if(crowded())return;
 const apply=scale=>text.forEach((n,i)=>{n.style.setProperty('font-size',(bases[i]*scale).toFixed(2)+'px','important');n.dataset.sentenceFontFit='true';});
 let accepted=1,maximum=Math.min(1.6,34*(activityTextSize/100)/Math.max(...bases));
 for(let scale=1.05;scale<=maximum+.001;scale+=.05){apply(scale);if(crowded()){apply(accepted);break;}accepted=scale;}
 grid.dataset.readingScale=accepted.toFixed(2);
}
