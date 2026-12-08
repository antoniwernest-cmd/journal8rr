/* Download a searchable PDF directly, including every administered assessment item. */
let assessmentPdfRuntime=null;
function loadPdfScript(src){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>reject(Error('Could not load the offline PDF resources.'));document.head.append(script);});}
async function ensurePdfRuntime(){if(!assessmentPdfRuntime)assessmentPdfRuntime=Promise.all([loadPdfScript('../assets/pdf/pdf-lib.min.js'),loadPdfScript('../assets/pdf/andika-pdf-fonts.js'),loadPdfScript('report-picture-art.js?v=8d9c15e97fba')]).catch(e=>{assessmentPdfRuntime=null;throw e;});await assessmentPdfRuntime;}
function pdfFontAdapter(){return {create(bytes){const source=Object.values(window.ANDIKA_PDF_FONTS).find(f=>f.length===bytes.length);if(!source)throw Error('Unknown PDF font.');const m=source.metrics;const glyphForCodePoint=cp=>{const data=m.cmap[cp];if(!data)throw Error('Unsupported character in the assessment PDF: '+cp);return {id:data[0],advanceWidth:data[1],codePoints:[cp]};};return {...m,characterSet:Object.keys(m.cmap).map(Number),glyphForCodePoint,layout:text=>({glyphs:Array.from(text,c=>glyphForCodePoint(c.codePointAt(0)))})};}};}
function pdfBytes(base64){return Uint8Array.from(atob(base64),c=>c.charCodeAt(0));}
async function pdfImage(src){const image=new Image();image.src=src;await image.decode();return image;}
async function pdfPictureData(row,id){
 const element=new DOMParser().parseFromString(pictureSVG(row.picture,row.picture.index,'Assessment picture','download-'+id),'image/svg+xml').documentElement;
 element.setAttribute('xmlns','http://www.w3.org/2000/svg');element.setAttribute('width','240');element.setAttribute('height','200');element.querySelector('image').setAttribute('href',window.PDF_PICTURE_ART[row.picture.atlas]);
 const image=await pdfImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(element))),canvas=document.createElement('canvas');canvas.width=240;canvas.height=200;const ctx=canvas.getContext('2d');ctx.fillStyle='#fffefa';ctx.fillRect(0,0,240,200);ctx.drawImage(image,0,0,240,200);return canvas.toDataURL('image/jpeg',.9);
}
async function createAssessmentPdf(report){
 if(typeof withTeacherReadingReport==='function')report=withTeacherReadingReport(report);
 await ensurePdfRuntime();const {PDFDocument,rgb}=window.PDFLib,doc=await PDFDocument.create();doc.registerFontkit(pdfFontAdapter());
 const regular=await doc.embedFont(pdfBytes(window.ANDIKA_PDF_FONTS.regular.bytes),{subset:false}),bold=await doc.embedFont(pdfBytes(window.ANDIKA_PDF_FONTS.bold.bytes),{subset:false});
 doc.setTitle(report.activity+' - '+report.level+' - '+report.student_id);doc.setAuthor('Adventure Reading');doc.setSubject('Complete story, every question, correct answers and student answers');
 const ink=rgb(.10,.25,.21),line=rgb(.70,.79,.71),pale=rgb(.93,.96,.90),margin=34,width=792,height=612,usable=width-margin*2,bottom=34,imageCache=new Map();let page,y,context='',questionNumber=0;
 /* visiblePdfContents */
 const tocEntries=[],tocSeen=new Set(),tocPages=[],tocPerPage=44;
 const tocAdd=(label,at=doc.getPageCount())=>{if(!label||/ADVENTURE READING|Table of contents| - continued$/.test(label)||tocSeen.has(label))return;tocSeen.add(label);tocEntries.push({label,page:at});};
 const tocGroupCount=Array.from({length:storyCount(report.level)},(_,p)=>(report.pdfGroups?.[p]||reportQuestionGroups(report,p)).length).reduce((a,b)=>a+b,0);
 const tocReserveCount=Math.ceil((tocGroupCount+storyCount(report.level)+16)/tocPerPage);
 
 function nextPage(label=context){page=doc.addPage([width,height]);tocAdd(label);y=height-margin;if(label){page.drawText(label,{x:margin,y:y-12,size:10,font:bold,color:ink});y-=29;}return page;}
 function wrap(text,font,size,w){const lines=[];for(const paragraph of String(text??'').split('\n')){let current='';for(const word of paragraph.split(/\s+/).filter(Boolean)){if(font.widthOfTextAtSize(word,size)>w){if(current){lines.push(current);current='';}let part='';for(const c of word){if(font.widthOfTextAtSize(part+c,size)>w){lines.push(part);part=c;}else part+=c;}current=part;}else if(current&&font.widthOfTextAtSize(current+' '+word,size)>w){lines.push(current);current=word;}else current=current?current+' '+word:word;}lines.push(current);}return lines;}
 function write(text,{font=regular,size=11,w=usable,gap=5}={}){const lines=wrap(text,font,size,w),leading=size*1.37;for(const value of lines){if(y-leading<bottom)nextPage();page.drawText(value,{x:margin,y:y-size,font,size,color:ink});y-=leading;}y-=gap;}
 function heading(text,size=16){if(y-36<bottom)nextPage();write(text,{font:bold,size,gap:10});}
 async function embedPicture(src,key,max=900){if(imageCache.has(key))return imageCache.get(key);const image=await pdfImage(src),canvas=document.createElement('canvas'),scale=Math.min(1,max/image.naturalWidth);canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#fffefa';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);const embedded=await doc.embedJpg(canvas.toDataURL('image/jpeg',.9));imageCache.set(key,embedded);return embedded;}
 const cols=[usable*.58,usable*.21,usable*.21],starts=[margin,margin+cols[0],margin+cols[0]+cols[1]],pad=6;
 function tableHeader(){const h=24;page.drawRectangle({x:margin,y:y-h,width:usable,height:h,color:pale,borderWidth:.6,borderColor:line});['Question and choices','Student’s answer','Correct answer'].forEach((s,i)=>page.drawText(s,{x:starts[i]+pad,y:y-15,font:bold,size:9.2,color:ink}));y-=h;}
 async function table(title,rows){if(!rows.length)return;heading(title,12);tocAdd(context+' / '+title);tableHeader();for(const row of rows){questionNumber++;let image=null;if(row.picture){const key=row.section+'-'+row.item;image=await doc.embedJpg(await pdfPictureData(row,key));}
  const textWidth=cols[0]-pad*2-(image?65:0),label='Question '+questionNumber+' ('+row.item+')',prompt=wrap(row.prompt,bold,9.8,textWidth),choices=wrap(row.listening?'Audio button: '+row.audioWord:'Choices: '+row.options.map((s,i)=>String.fromCharCode(65+i)+') '+s).join(' ; '),regular,8.8,textWidth),response=wrap((report.teacherMaster?'________________':row.response||'No response')+(report.teacherMaster?'':'\nMark: '+row.mark+' / 1'),regular,9.5,cols[1]-pad*2),correct=wrap(row.correct,bold,9.5,cols[2]-pad*2);
  const leftH=11+prompt.length*13+5+choices.length*11.7,rowH=Math.max(leftH,image?51:0,response.length*13,correct.length*13)+pad*2;
  if(rowH>height-margin-bottom-80)throw Error('A PDF question is too long for one page.');if(y-rowH<bottom){nextPage(context+' - continued');heading(title+' - continued',12);tableHeader();}
  for(let i=0;i<3;i++)page.drawRectangle({x:starts[i],y:y-rowH,width:cols[i],height:rowH,borderWidth:.6,borderColor:line});let tx=starts[0]+pad;if(image){page.drawImage(image,{x:tx,y:y-pad-50,width:60,height:50});tx+=65;}
  let ty=y-pad-8;page.drawText(label,{x:tx,y:ty,font:regular,size:8,color:ink});ty-=14;for(const s of prompt){page.drawText(s,{x:tx,y:ty,font:bold,size:9.8,color:ink});ty-=13;}ty-=3;for(const s of choices){page.drawText(s,{x:tx,y:ty,font:regular,size:8.8,color:ink});ty-=11.7;}
  for(const[lines,i,font]of [[response,1,regular],[correct,2,bold]]){let ay=y-pad-10;for(const s of lines){page.drawText(s,{x:starts[i]+pad,y:ay,font,size:9.5,color:ink});ay-=13;}}y-=rowH;
 }y-=12;}
 nextPage('ADVENTURE READING - DETAILED ASSESSMENT');heading(report.activity,24);heading('Reading level '+report.level,18);write('Student: '+report.student_id.replace(/-/g,' '));write(report.captureSnapshot?'Progress snapshot captured: '+new Intl.DateTimeFormat('en-CA',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Toronto'}).format(new Date(report.captured_at)):'Completed: '+reportDate(report.submitted_at));if(report.captureSnapshot)write('Student status: '+(report.captureProgress.finished?'Assessment completed':'Still working')+'. '+(report.captureProgress.stage==='bike'?'Final diagram':'Reading page '+report.captureProgress.page)+'. '+report.captureProgress.savedSections+' sections saved. This is a snapshot of answers and word marks at capture time. Unfinished items remain labelled No response; their marks do not mean the assessment is finished.');const total=report.total+report.clozeTotal+report.bikeTotal;write('Score: '+(report.score+report.clozeScore+report.bikeScore)+' / '+total);write('Story: '+(report.storyBook?report.storyBook.sections.flatMap(section=>section.text).join(' ').trim().split(/\s+/).length:wholeStoryWordCount(report.level))+' words across '+storyCount(report.level)+' reading pages.');write('This PDF contains the complete story, every question, every choice, the student’s answer, the correct answer and marks. Word-building and spelling answers include the parts or letters placed.');
 for(let n=0;n<tocReserveCount;n++)tocPages.push(doc.addPage([width,height]));
 await loadReportArt();
 for(let p=0;p<storyCount(report.level);p++){
  context='Reading page '+(p+1)+' - '+sectionTitle(report.level,p);nextPage(context);
  if(p===0&&report.characters?.length){const characterRows=Math.ceil(report.characters.length/3);if(y-characterRows*92-40<bottom)nextPage(context);heading('1. Meet the characters',13);for(let i=0;i<report.characters.length;i++){const person=report.characters[i],portrait=await doc.embedJpg(await pdfPictureData(person,'person-'+i)),x=margin+(i%3)*usable/3,top=y-Math.floor(i/3)*92;page.drawImage(portrait,{x,y:top-74,width:78,height:65});page.drawText(person.name,{x:x+84,y:top-27,size:13,font:bold,color:ink});page.drawText('Name heard: '+person.plays+' full plays',{x:x+84,y:top-43,size:8,font:regular,color:ink});page.drawText(report.characterListeningRequired?'One full name listen required':'Optional name audio',{x:x+84,y:top-56,size:8,font:regular,color:ink});}y-=characterRows*92;}
  heading('Complete story text',13);const art=await embedPicture(window.CAMP_REPORT_ART[storyArtPage(report.level,p)+1],'story-'+storyArtPage(report.level,p));const artWidth=155,artHeight=artWidth*art.height/art.width,artBottom=y-artHeight;page.drawImage(art,{x:width-margin-artWidth,y:artBottom,width:artWidth,height:artHeight});
  for(const paragraph of (report.storyBook||LEVELS[report.level]).sections[p].text)write(paragraph,{size:11.4,w:y>artBottom?usable-artWidth-18:usable,gap:7});if(y>artBottom-12)y=artBottom-12;
  for(const item of (report.pdfGroups?.[p]||reportQuestionGroups(report,p).map(([group,rows])=>({label:reportSectionLabel(group,p),rows}))))await table(item.label,item.rows);
 }
 context='Final diagram assessment';nextPage(context);const svg=bikeDiagramSVG(report.level,report.bikeRows),diagram=await embedPicture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),'diagram',1200),dw=610,dh=dw*diagram.height/diagram.width;if(y-dh<bottom)nextPage(context);page.drawImage(diagram,{x:(width-dw)/2,y:y-dh,width:dw,height:dh});y-=dh+10;await table('Diagram labels',report.bikeRows);
 const readingPdfApi={doc,rgb,regular,bold,ink,margin,width,height,usable,bottom,nextPage,heading,write,wrap,getY:()=>y,setY:value=>y=value,setContext:value=>context=value};
 if(typeof appendWholeStoryReadPdf==='function')await appendWholeStoryReadPdf(report,readingPdfApi);
 if(typeof appendProgressSnapshotPdf==='function')await appendProgressSnapshotPdf(report,readingPdfApi);
 if(typeof appendReviewedContentPdf==='function')await appendReviewedContentPdf(report,readingPdfApi);
 if(typeof appendTeacherReadingPdf==='function')await appendTeacherReadingPdf(report,readingPdfApi);

 /* trimUnusedContents */
 const neededTocPages=Math.max(1,Math.ceil(tocEntries.length/tocPerPage)),unusedTocPages=tocPages.length-neededTocPages;
 if(unusedTocPages>0){for(let n=0;n<unusedTocPages;n++)doc.removePage(1+neededTocPages);doc.pageCache.invalidate();tocPages.splice(neededTocPages);tocEntries.forEach(entry=>entry.page-=unusedTocPages);}
 if(tocEntries.length>tocPages.length*tocPerPage)throw Error('The PDF contents needs another page.');
 tocPages.forEach((sheet,n)=>{
  sheet.drawText(n?'Table of contents - continued':'Table of contents',{x:margin,y:height-margin-20,size:20,font:bold,color:ink});
  sheet.drawText('Select an entry to open its story text, questions or assessment record.',{x:margin,y:height-margin-41,size:10,font:regular,color:ink});
  const items=tocEntries.slice(n*tocPerPage,(n+1)*tocPerPage),columnWidth=(usable-24)/2;
  items.forEach((entry,i)=>{const column=Math.floor(i/22),row=i%22,x=margin+column*(columnWidth+24),top=height-margin-68-row*22,labelLines=wrap(entry.label.replace(/^Reading page (\d+) - .*? \/ /,'Page $1 / '),regular,9.1,columnWidth-38).slice(0,2);
   labelLines.forEach((value,j)=>sheet.drawText(value,{x,y:top-j*10.2,size:9.1,font:regular,color:ink}));
   const number=String(entry.page);sheet.drawText(number,{x:x+columnWidth-bold.widthOfTextAtSize(number,10),y:top,size:10,font:bold,color:ink});
   const link=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,top-12,x+columnWidth,top+11],Border:[0,0,0],Dest:[doc.getPage(entry.page-1).ref,'Fit']}));sheet.node.addAnnot(link);
  });
 });
  if(questionNumber!==total)throw Error('A question is missing from the PDF download.');const pages=doc.getPages();pages.forEach((p,i)=>{const footer='Adventure Reading | Page '+(i+1)+' of '+pages.length;p.drawText(footer,{x:(width-regular.widthOfTextAtSize(footer,8))/2,y:16,size:8,font:regular,color:ink});});
 return {bytes:await doc.save(),questions:questionNumber,pages:pages.length};
}
async function downloadAssessmentPdf(report){if(!teacherReport.unlocked)return;const result=await createAssessmentPdf(report);downloadFile(result.bytes,'application/pdf','assessment.pdf',report);return result;}
