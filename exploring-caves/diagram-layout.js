/* Keep object coordinates and answer keys unchanged while enlarging the live diagram. */
(()=>{
 let fitting=false;
 function fit(){
  if(fitting||!state||state.stage!=='bike')return;
  const host=document.querySelector('.bike-drawing'),stage=host?.querySelector('.bike-stage');if(!stage)return;
  fitting=true;
  try{
   const css=getComputedStyle(host),W=Math.floor(host.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-2),H=Math.floor(host.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-2);
   if(W<200||H<150)return;
   stage.style.width=W+'px';stage.style.height=H+'px';
   const parts=bikeParts(state.level),pads=[...stage.querySelectorAll('.bike-pad')],aspect=1672/941,padH=46,gap=12;
   const points=parts.map((p,i)=>({i,x:(p.point[0]-190)/620,y:(p.point[1]-135)/349}));
   const positions=[],sides=W/H>2.1;
   let artW,artH,artX,artY;
   if(sides){
    const padW=Math.min(174,Math.max(120,W*.105));
    artW=Math.min(W-2*(padW+gap),(H-6)*aspect);artH=artW/aspect;artX=(W-artW)/2;artY=(H-artH)/2;
    const sorted=[...points].sort((a,b)=>a.x-b.x),half=Math.ceil(parts.length/2);
    for(const [side,items]of [sorted.slice(0,half),sorted.slice(half)].entries()){
     items.sort((a,b)=>a.y-b.y);let previous=-padH-gap;
     items.forEach((p,k)=>{const preferred=artY+p.y*artH-padH/2,remaining=(items.length-1-k)*(padH+gap),y=Math.max(previous+padH+gap,Math.min(H-padH-remaining,preferred));positions[p.i]={x:side?artX+artW+gap:artX-gap-padW,y,w:padW,h:padH,side};previous=y;});
    }
   }else{
    const rows=[...points].sort((a,b)=>a.y-b.y),half=Math.ceil(parts.length/2),groups=[rows.slice(0,half),rows.slice(half)],reserve=2*(padH+gap);
    artW=Math.min(W-8,(H-reserve)*aspect);artH=artW/aspect;artX=(W-artW)/2;artY=(H-artH)/2;
    groups.forEach((items,side)=>{items.sort((a,b)=>a.x-b.x);const cell=W/items.length;items.forEach((p,k)=>{const w=Math.min(160,cell-10);positions[p.i]={x:k*cell+(cell-w)/2,y:side?artY+artH+gap:artY-gap-padH,w,h:padH,side};});});
   }
   const radius=H<300?10:13,defs='<defs><marker id="diagram-point-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L7 3.5 L0 7 Z" fill="#175366"/></marker></defs>';
   const paths=[],targets=[];
   for(const point of points){const i=point.i,p=positions[i],pad=pads[i],x=artX+point.x*artW,y=artY+point.y*artH;
    Object.assign(pad.style,{left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px'});pad.style.setProperty('min-height',padH+'px','important');pad.dataset.diagramTarget='b'+i;
    const startX=sides?(p.side?p.x:p.x+p.w):p.x+p.w/2,startY=sides?p.y+p.h/2:(p.side?p.y:p.y+p.h),distance=Math.hypot(x-startX,y-startY),endX=x-(x-startX)/distance*(radius+2),endY=y-(y-startY)/distance*(radius+2),d='M'+startX+' '+startY+' L'+endX+' '+endY;
    paths.push('<path d="'+d+'" stroke="white" stroke-width="5" fill="none"/><path data-diagram-pointer="b'+i+'" d="'+d+'" stroke="#175366" stroke-width="2.1" fill="none" marker-end="url(#diagram-point-arrow)"/>');
    targets.push('<g data-bike-target="b'+i+'"><circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="#285944" stroke="white" stroke-width="2"/><text x="'+x+'" y="'+(y+4.5)+'" font-family="Andika,Arial,sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="white">'+(i+1)+'</text></g>');
   }
   stage.querySelector('svg').outerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Large story diagram with numbered pointers from every answer pad">'+defs+'<image class="diagram-illustration" x="'+artX+'" y="'+artY+'" width="'+artW+'" height="'+artH+'" href="assets/illustrations/diagram.png"/>'+paths.join('')+targets.join('')+'</svg>';
  }finally{fitting=false;}
 }
 const beforeEnhance=enhanceDragLayout;enhanceDragLayout=function(...args){const result=beforeEnhance.apply(this,args);fit();return result;};
 const beforeRender=render;render=function(...args){const result=beforeRender.apply(this,args);fit();return result;};
 window.addEventListener('resize',()=>requestAnimationFrame(fit));
 if(state?.stage==='bike')render();
})();
