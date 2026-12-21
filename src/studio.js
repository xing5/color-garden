const studio={pic:null,ink:colors.red.hex,chosen:null,history:[],redo:[],saved:{},travel:false};
const validColor=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/.test(c);
for(const pic of pictures){
  const saved=loadData('picture.'+pic.key,[]);
  studio.saved[pic.key]=pic.parts.map((_,i)=>validColor(saved?.[i])?saved[i]:null);
}
function currentPainting(){return studio.saved[studio.pic.key]}
function savePainting(){saveData('picture.'+studio.pic.key,currentPainting())}
function showGallery(ink=null){
  showPage('studio');studio.chosen=validColor(ink)?ink:null;
  const inkLabel=studio.chosen?`<div class="next-ink"><i class="picked-dot" style="background:${ink}"></i>${nameColor(ink)}</div>`:'';
  field.innerHTML=`<section class="gallery"><div class="gallery-heading"><h2>Pick a picture</h2>${inkLabel}</div><div class="picture-grid">
    ${pictures.map(pic=>{
      const a=studio.saved[pic.key],started=a.some(Boolean);
      const ribbon=started?`<span class="saved-mark">${icon(a.every(Boolean)?'star':'brush')}</span>`:'';
      return btn('openPic',`<span class="print">${artSVG(pic,a,false,!started)}</span>${ribbon}<span>${pic.title}</span>`,'picture-card',pic.key,(started?'Continue ':'Color ')+pic.title);
    }).join('')}
  </div></section>`;
  say(studio.chosen?'Where will you paint with '+nameColor(ink)+'?':'Which picture would you like to paint?');
}
function enterPicture(key,fresh=true){
  const pic=pictures.find(p=>p.key===key);
  if(!pic)return;
  if(studio.pic!==pic){studio.history=[];studio.redo=[]}
  studio.pic=pic;
  if(fresh&&studio.chosen)studio.ink=studio.chosen;
  studio.chosen=null;
  showPage('studio',pic.title,'gallery','Pictures');
  field.innerHTML=`<section class="paintroom">
    <div class="canvas-wrap panel">
      <div id="canvas-art">${artSVG(pic,currentPainting(),true)}</div>
    </div>
    <div class="art-tools">
      <div class="paint-selection">
        <span class="my-brush" id="my-brush"></span>
        <div class="art-controls">${circle('artUndo','undo','Undo painting')}${circle('artRedo','redo','Redo painting')}${circle('artClear','reset','Clear picture')}</div>
      </div>
      <div id="studio-tray" class="paint-tray">${paintsHTML('brush',palette,true)}</div>
      <div class="art-actions">${moreChoices('studio')}
        ${button('mixForArt','mix','Mix a color','btn lilac')}
        ${button('finishedArt','check','All done!','btn good')}</div>
    </div>
  </section>`;
  updateStudio();
  say('Tap a part to paint it '+nameColor(studio.ink)+'.');
}
function updateStudio(){
  const current=currentPainting(),swatch=studio.ink;
  $('my-brush').innerHTML=`<i class="picked-dot" style="background:${swatch}"></i><span>${nameColor(swatch)}</span>`;
  $('studio-tray').querySelectorAll('button').forEach(node=>node.setAttribute('aria-pressed',String(paintById(node.dataset.x).hex===swatch)));
  for(const key of ['artUndo','artRedo','artClear']){
    const control=field.querySelector('[data-do="'+key+'"]');
    control.disabled=key==='artClear'?!current.some(Boolean):key==='artRedo'?!studio.redo.length:!studio.history.length;
  }
}
function drawChanges(){
  const parts=currentPainting();
  $('canvas-art').querySelectorAll('[data-do="fillPart"]').forEach((node,i)=>node.setAttribute('fill',parts[i]||artPaper));
  $('canvas-art').querySelectorAll('[data-ink]').forEach(node=>node.setAttribute('color',detailInk(parts[node.dataset.ink]||artPaper)));
  updateStudio();savePainting();
}
function brushSpark(event){
  if(!event?.detail||reduced.matches)return;
  const wrap=$('canvas-art'),rect=wrap.getBoundingClientRect();
  const spark=document.createElement('span');spark.className='brush-spark';
  spark.style.left=(event.clientX-rect.left)+'px';spark.style.top=(event.clientY-rect.top)+'px';
  spark.innerHTML=svg('-42 -42 84 84',glint(-22,-14,1.2,'#fff')+glint(20,5,1.4,'#ffda73')+glint(-10,16,.65,'#fff'));
  wrap.append(spark);setTimeout(()=>spark.remove(),480);
}
function fillPart(index,node,event){
  const idx=Number(index),current=currentPainting(),part=studio.pic.parts[idx];
  if(!part)return;
  const hadAll=current.every(Boolean);
  if(studio.ink!==current[idx]){
    studio.history.push(current.slice());studio.redo.length=0;
    current[idx]=studio.ink;drawChanges();
  }
  brushSpark(event);
  if(!hadAll&&current.every(Boolean)){
    celebrate();notes('finish');say('You painted every part!');
  }else notes('tap',idx%8);
  tell(part.name+' is '+nameColor(studio.ink)+'.',false);
}
function chooseBrush(id){
  const paint=paintById(id);if(!paint)return;
  if(sheet.open)closeSheet();
  studio.ink=paint.hex;updateStudio();notes('tap');say(paint.name);pop($('my-brush').firstElementChild);
}
function artHistory(redo){
  const from=redo?studio.redo:studio.history,other=redo?studio.history:studio.redo;
  if(!from.length)return;
  other.push(currentPainting().slice());studio.saved[studio.pic.key]=from.pop();
  drawChanges();notes(redo?'ding':'clear');
}
function clearPage(){
  if(!currentPainting().some(Boolean))return;
  studio.history.push(currentPainting().slice());studio.redo.length=0;
  studio.saved[studio.pic.key]=studio.pic.parts.map(()=>null);drawChanges();
  notes('clear');tell('A fresh page. Tap Undo to get your picture back.');
}
function mixForArt(){
  if(sheet.open)closeSheet(false);
  showMixer('workshop',workshop);
}
function returnToPicture(ink=null){
  if(!studio.pic){showGallery(ink);return}
  if(validColor(ink))studio.ink=ink;
  enterPicture(studio.pic.key,false);
}
function completedArt(){
  const pic=studio.pic;
  openSheet('My '+pic.title.toLowerCase(),`<div class="on-display">${artSVG(pic,currentPainting())}</div>`,
    'finished',button('close','brush','Keep painting','btn quiet')+button('savePNG','save','Save picture','btn good')+button('gallery','gallery','Pictures','btn quiet'));
  notes('win');say('Look what you painted!');
}
function imageFromSrc(src){
  return new Promise((resolve,reject)=>{
    const pic=new Image();pic.onload=()=>resolve(pic);pic.onerror=()=>reject(new Error('Image not readable'));pic.src=src;
  });
}
async function exportPainting(){
  const pic=studio.pic;
  const markup=artSVG(pic,currentPainting());
  const url=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}));
  const buttonNode=sheet.querySelector('[data-do="savePNG"]');
  if(buttonNode)buttonNode.disabled=true;
  try{
    const image=await imageFromSrc(url);
    const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1440;
    canvas.getContext('2d').drawImage(image,0,0,1800,1440);
    const data=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG unavailable')),'image/png'));
    const download=URL.createObjectURL(data);
    const link=document.createElement('a');link.href=download;link.download='color-garden-'+pic.key+'.png';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(download),30000);
    notes('ding');
    if(buttonNode?.isConnected)buttonNode.innerHTML=labeled('check','PNG ready');
  }catch{
    if(buttonNode?.isConnected)buttonNode.textContent='Try saving again';
    say('Could not save a picture. Your drawing is still here.');
  }finally{
    URL.revokeObjectURL(url);if(buttonNode)buttonNode.disabled=false;
  }
}
Object.assign(actions,{
  openPic:key=>enterPicture(key),gallery:()=>showGallery(),brush:chooseBrush,fillPart,
  artUndo:()=>artHistory(false),artRedo:()=>artHistory(true),artClear:clearPage,mixForArt,
  returnPage:()=>returnToPicture(),finishedArt:completedArt,savePNG:exportPainting
});
pages.studio=()=>showGallery();
