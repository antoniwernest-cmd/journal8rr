/* Day blanks offer day names. Stable answer IDs preserve existing saved responses. */
(()=>{
 const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 function choices(section,blank){
  if(!days.includes(blank.word))return null;
  const correct=section.cloze.bank.find(w=>w.word===blank.word);
  if(!correct)return null;
  return [correct,...['Monday','Tuesday','Friday','Sunday'].filter(d=>d!==blank.word).slice(0,3).map(word=>({id:'day-'+word,word}))];
 }
 const lookup=clozeChoice;clozeChoice=function(section,id){return lookup(section,id)||section.cloze?.blanks.flatMap(b=>choices(section,b)||[]).find(w=>w.id===id);};
 const dropdown=dropdownSentence;dropdownSentence=function(section,blank,index,answers){
  const html=dropdown(section,blank,index,answers),options=choices(section,blank);if(!options)return html;
  const template=document.createElement('template');template.innerHTML=html;const select=template.content.querySelector('select');
  select.innerHTML='<option value="">Choose</option>'+options.map(w=>'<option value="'+w.id+'" '+(answers[blank.id]===w.id?'selected':'')+'>'+escapeHTML(w.word)+'</option>').join('');
  const earlier=lookup(section,answers[blank.id]);if(earlier&&!options.some(w=>w.id===earlier.id)){const retained=document.createElement('option');retained.value=earlier.id;retained.textContent=earlier.word;retained.hidden=true;retained.disabled=true;retained.setAttribute('selected','');select.append(retained);}
  return template.innerHTML;
 };
 const report=results;results=function(...args){const r=report.apply(this,args);for(const row of r.clozeRows||[]){const section=LEVELS[state.level].sections[row.section-1],blank=section.cloze.blanks[Number(row.item.slice(1))-1],options=blank&&choices(section,blank);if(options)row.options=options.map(w=>w.word);}return r;};
 if(state)render();
})();
