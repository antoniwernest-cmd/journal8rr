/* Fit new illustrated label diagrams to the available shape, keeping every pad separate. */
(()=>{
 let fitting=false;
 function fitIllustratedDiagram(){
  if(fitting||!state||state.stage!=='bike')return;
  const host=document.querySelector('.bike-drawing'),stage=host?.querySelector('.bike-stage');if(!host||!stage)return;
  fitting=true;
  try{
   const css=getComputedStyle(host),W=Math.floor(host.clientWidth-(parseFloat(css.paddingLeft)||0)-(parseFloat(css.paddingRight)||0)-2),H=Math.floor(host.clientHeight-(parseFloat(css.paddingTop)||0)-(parseFloat(css.paddingBottom)||0)-2);
   if(W<200||H<150)return;
   stage.style.width=W+'px';stage.style.height=H+'px';
   const parts=bikeParts(state.level),pads=[...stage.querySelectorAll('.bike-pad')],aspect=1672/941,height=54,wide=W>=800&&H>=228;
   const points=parts.map(p=>({x:(p.point[0]-190)/620,y:(p.point[1]-135)/349})),positions=[];
   let artW,artH,artX,artY;
   if(wide){
    const pw=Math.max(130,...[...document.querySelectorAll('.bike-choice')].map(n=>Math.ceil(n.getBoundingClientRect().width)+12)),gap=14;
    artW=Math.min(W-2*(pw+gap),Math.max(100,(H-8)*aspect));artH=artW/aspect;artX=(W-artW)/2;artY=(H-artH)/2;
    const sorted=points.map((p,i)=>({...p,i})).sort((a,b)=>a.x-b.x),half=Math.ceil(parts.length/2),sides=[sorted.slice(0,half),sorted.slice(half)];
    sides.forEach((items,side)=>{items.sort((a,b)=>a.y-b.y);const space=Math.min(14,Math.max(4,(H-items.length*height)/Math.max(1,items.length-1))),total=items.length*height+(items.length-1)*space,top=(H-total)/2;items.forEach((p,r)=>positions[p.i]={x:side?artX+artW+gap:artX-gap-pw,y:top+r*(height+space),w:pw,h:height});});
   }else{
    const columns=Math.ceil(parts.length/2),gap=8,cellW=(W-gap*(columns-1))/columns,rows=Math.ceil(parts.length/columns),reserve=rows*height+(rows-1)*gap+12;
    artW=Math.min(W-8,Math.max(50,(H-reserve)*aspect));artH=artW/aspect;artX=(W-artW)/2;artY=0;
    parts.forEach((p,i)=>{const width=Math.min(cellW,170);positions[i]={x:(i%columns)*(cellW+gap)+(cellW-width)/2,y:artH+12+Math.floor(i/columns)*(height+gap),w:width,h:height};});
   }
   const radius=H<270?9:12,callouts=parts.map((part,i)=>{const p=positions[i],x=artX+artW*points[i].x,y=artY+artH*points[i].y,pad=pads[i];if(pad){pad.style.setProperty('left',p.x+'px');pad.style.setProperty('top',p.y+'px');pad.style.setProperty('width',p.w+'px');pad.style.setProperty('height',p.h+'px');pad.style.setProperty('min-height','54px','important');pad.style.setProperty('font-size','16px','important');}const startX=wide?(p.x<artX?p.x+p.w:p.x):p.x+p.w/2,startY=wide?p.y+p.h/2:p.y;return '<path d="M'+startX+' '+startY+' L'+x+' '+y+'" stroke="#6b806c" stroke-width="1.3" stroke-dasharray="4 4" fill="none"/><g data-bike-target="b'+i+'"><circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="#285944" stroke="white" stroke-width="1.5"/><text x="'+x+'" y="'+(y+(radius<10?3.5:4.5))+'" font-family="Arial" font-size="'+(radius<10?11:14)+'" font-weight="bold" text-anchor="middle" fill="white">'+(i+1)+'</text></g>';}).join('');
   stage.querySelector('svg').outerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Numbered story diagram"><image class="diagram-illustration" x="'+artX+'" y="'+artY+'" width="'+artW+'" height="'+artH+'" href="assets/illustrations/diagram.png"/>'+callouts+'</svg>';
  }finally{fitting=false;}
 }
 const before=enhanceDragLayout;enhanceDragLayout=function(...args){const result=before.apply(this,args);fitIllustratedDiagram();return result;};
 window.addEventListener('resize',()=>requestAnimationFrame(fitIllustratedDiagram));
 fitIllustratedDiagram();
})();
