const photo={canvas:null,colors:[],selected:'',bowls:new Map(),stream:null,epoch:0,screen:'',spot:null,wait:0};
const photoTarget=()=>({hex:photo.selected,name:nameColor(photo.selected)});
function stopStream(stream){
  if(stream)stream.getTracks().forEach(track=>track.stop());
}
function stopCamera(){
  photo.epoch++;
  clearTimeout(photo.wait);photo.wait=0;
  stopStream(photo.stream);photo.stream=null;
  const video=$('live-camera');if(video)video.srcObject=null;
}
function forgetPhoto(){
  if(photo.canvas){photo.canvas.width=1;photo.canvas.height=1}
  photo.canvas=null;photo.colors=[];photo.selected='';photo.spot=null;photo.bowls.clear();photo.screen='';
  $('photo-file').value='';$('camera-file').value='';
}
function pauseCamera(){
  if(photo.screen==='camera'&&page==='photo')showPhoto('Camera paused. Tap Take a photo to try again.');
}
function showPhoto(notice=''){
  showPage('photo');forgetPhoto();photo.screen='start';
  const startMessage=notice||'Try a T-shirt, a leaf or a favorite toy.';
  field.innerHTML=`<section class="photo-start panel"><div class="camera-hero">${homePicture('photo')}</div>
    <h2>Find a color!</h2><p id="photo-notice" role="status">${escapeText(startMessage)}</p>
    <div class="row photo-sources">${button('camera','camera','Take a photo','btn blue big')}${button('upload','image','Choose a photo','btn quiet big')}</div>
    ${btn('examplePhoto',`<span class="sample-print">${artSVG(pictures[2],[],false,true)}</span>Try a picture ${icon('right')}`,'sample-link')}
    <p class="photo-privacy">With a grown-up · Photos stay on this device</p></section>`;
  if(!notice)say('Find a color! Take a photo with a grown-up, or try the rocket.');
}
async function beginCamera(){
  const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(mobile||!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){
    $('camera-file').click();
    $('photo-notice').textContent='If your camera is unavailable, choose a picture instead.';return;
  }
  showPage('photo','Take a photo','photoHome','Back');
  photo.screen='camera';
  field.innerHTML=`<section class="camera-panel panel"><div class="viewfinder">
    <video autoplay playsinline muted id="live-camera"></video><span id="camera-wait">Waiting for your camera…</span></div>
    <div class="row">${button('capture','camera','Snap!','btn primary big','','Take picture','disabled id="snap"')}${button('photoHome','left','Go back','btn quiet')}</div></section>`;
  const mark=photo.epoch;
  photo.wait=setTimeout(()=>{
    if(mark===photo.epoch)$('camera-wait').textContent='Ask a grown-up about the camera, or go back to choose a picture.';
  },9000);
  let live;
  try{
    live=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1440}},audio:false});
    if(mark!==photo.epoch){stopStream(live);return}
    photo.stream=live;
    clearTimeout(photo.wait);
    // Permission is up to the grown-up. Once granted, don't keep a stalled
    // camera running if the device fails to send its first frame.
    photo.wait=setTimeout(()=>{
      if(mark===photo.epoch)showPhoto('No camera picture yet. Choose a photo or try again.');
    },8000);
    const track=live.getVideoTracks()[0];
    const lost=()=>{if(mark===photo.epoch)showPhoto('The camera stopped. Choose a photo or try again.')};
    if(!track||track.readyState!=='live'){lost();return}
    track.addEventListener('ended',lost,{once:true});
    const v=$('live-camera');
    v.srcObject=live;await v.play();
    if(mark!==photo.epoch)return;
    clearTimeout(photo.wait);photo.wait=0;
    if(track.readyState!=='live'||!v.videoWidth||!v.videoHeight){lost();return}
    $('camera-wait').hidden=true;$('snap').disabled=false;
  }catch(error){
    stopStream(live);
    if(mark===photo.epoch)showPhoto(error.name==='NotAllowedError'?'Camera permission is off. You can still choose a photo.':'Camera unavailable. Try choosing a photo.');
  }
}
function capture(){
  const v=$('live-camera');if(!v?.videoWidth)return;
  prepareImage(v,v.videoWidth,v.videoHeight);
}
function prepareImage(source,width,height){
  if(!width||!height){showPhoto('We couldn’t read that picture. Try a different one.');return}
  try{
    const canvas=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(width,height));
    canvas.width=Math.max(1,Math.round(scale*width));canvas.height=Math.max(1,Math.round(scale*height));
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';ctx.drawImage(source,0,0,canvas.width,canvas.height);
    const colors=themeColors(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
    if(!colors.length){showPhoto('That picture looks empty. Try another.');return}
    stopCamera();forgetPhoto();
    photo.canvas=canvas;photo.colors=colors;
    photoPalette();
  }catch{showPhoto('We couldn’t open that picture. Try a JPG or PNG.')}
}
async function processImage(file,sample=false){
  if(!file||page!=='photo')return;
  if(!sample&&!(/^(image\/(png|jpeg|jpg|avif|gif|bmp|webp|heic|heif|pjpeg|tiff)|)$/i.test(file.type))){showPhoto('Please try a JPG, PNG or another photo.');return}
  const epoch=++photo.epoch;
  if($('photo-notice'))$('photo-notice').textContent='Finding colors…';
  const url=URL.createObjectURL(file);
  try{
    const source=await imageFromSrc(url);
    if(epoch===photo.epoch&&page==='photo')prepareImage(source,source.naturalWidth,source.naturalHeight);
  }catch{
    if(epoch===photo.epoch)showPhoto('Couldn’t read that photo. Please try a JPG or PNG.');
  }finally{URL.revokeObjectURL(url)}
}
function photoPalette(){
  if(!photo.canvas){showPhoto();return}
  showPage('photo','Photo match');photo.screen='palette';
  const c=photo.canvas;
  const choices=photo.colors;
  field.innerHTML=`<section class="photo-picker panel">
    <div class="photo-preview"><div class="photo-frame" style="--ratio:${c.width/c.height}">
      ${btn('spot','','photo-hit','','Pick a color from the picture')+ (photo.spot?`<i class="photo-pin" style="--px:${100*photo.spot.x}%;--py:${100*photo.spot.y}%;--c:${photo.spot.c}"></i>`:'')}</div></div>
    <div class="color-menu">
      <h2>Pick a color</h2><p>Or tap a spot in the picture.</p>
      <div class="theme-paints">${choices.map(c=>btn('pickColor',`<span class="paint-orb">${palSvg(c)}</span><span class="paint-name">${nameColor(c)}</span>`,'paint',c,'Match '+nameColor(c),'aria-pressed="'+String(c===photo.selected)+'"')).join('')}</div>
      ${button('photoHome','camera','New photo','btn quiet')}
    </div></section>`;
  const wrapper=field.querySelector('.photo-hit');c.setAttribute('aria-hidden','true');wrapper.append(c);
  say('Pick a color, or tap any spot in the picture!');
}
function atSpot(_,node,event){
  const box=photo.canvas.getBoundingClientRect();
  const x=event.detail?Math.max(0,Math.min(1,(event.clientX-box.left)/box.width)):.5;
  const y=event.detail?Math.max(0,Math.min(1,(event.clientY-box.top)/box.height)):.5;
  const c=readPixel(photo.canvas,x,y);
  if(!c){toast('Try a spot with a color.');return}
  photo.spot={x,y,c};startColor(c);
}
function startColor(c){
  if(!validColor(c)||!photo.canvas)return;
  photo.selected=c;photo.screen='mixer';
  if(!photo.bowls.has(c))photo.bowls.set(c,freshBowl());
  showMixer('photo',photo.bowls.get(c));
}
function photoHeader(b,clean){
  const matched=clean&&distance(photo.selected,b.last.hex)<=photoTolerance;
  const title=matched?'A match!':'Make '+nameColor(photo.selected).toLowerCase()+'!';
  return `<div class="photo-goal">
    ${button('hint','hint','Hint','btn quiet small','','Photo mixing hint')}
    <div class="mix-title"><h2>${title}</h2>${circle('hear','sound','Hear the challenge','','listen')}</div>
    ${clean?saveButton(b):'<span class="placeholder"></span>'}
    </div>${b.message?`<p class="feedback">${escapeText(b.message)}</p>`:''}`;
}
function judgePhoto(b,changed){
  const d=distance(photo.selected,b.last.hex);
  let message='';
  if(d<=photoTolerance){
    message=d<.008?'Right on the dot!':'Look how close you got!';
    if(changed)celebrate();notes('win');
  }else{
    const old=b.before&&distance(photo.selected,b.before.hex);
    const diff=oklab(rgb(photo.selected))[0]-oklab(rgb(b.last.hex))[0];
    const clue=Math.abs(diff)>.07?(diff>0?'Try a lighter shade.':'Try a darker shade.'):'Try one little drop.';
    message=(old&&d<old-.005?'Closer! ':'')+clue;
    notes('ding');
  }
  b.message=message;return 'You made '+b.last.name+'. '+message;
}
function photoHint(){
  if(!isPhoto()||mixTimer)return;
  const b=bowlNow;
  if(b.last&&sameRecipe(b.list,b.last.list)&&distance(photo.selected,b.last.hex)<=photoTolerance){
    openSheet('Look at your match!',`<div class="color-pair"><div style="background:${photo.selected};color:${faceInk(photo.selected)}">Photo</div><div style="background:${b.last.hex};color:${faceInk(b.last.hex)}">My mix</div></div>`,'compare-sheet');
    say('Look at your match!');return;
  }
  const recipe=photoRecipe(photo.selected);
  const following=sameRecipe(b.list,recipe.slice(0,b.list.length))&&recipe.length>b.list.length;
  const ready=!following&&b.list.length&&distance(mixList(b.list).hex,photo.selected)<=photoTolerance;
  const move=recipe[b.list.length];
  const next=ready?null:following?{id:move[0],size:move[1],name:paintById(move[0]).name}:photoSuggestion(b.list,photo.selected);
  const tip=ready?'Ready! Tap Mix it!':next?'Try '+(next.size===1?'a drop':'a scoop')+' of '+next.name+'.':'Try this recipe in a fresh bowl.';
  const tryIt=ready?button('stirHint','mix','Mix it!','btn primary big'):
    next?btn('suggested',chip(next.id,next.size)+tip,'btn quiet suggested',next.id+'-'+next.size):'';
  const usesExtra=recipe.some(([id])=>!palette.includes(id));
  openSheet('A little hint',`<div class="photo-hint">${tryIt}<h3>A recipe for a fresh bowl</h3>
    ${usesExtra?'<p>Find the bright paints in More colors.</p>':''}${recipeRows(recipe)}
    </div>`,'hint-sheet',button('close','left','Keep mixing','btn good'));
  say(next||ready?tip:tip+' '+spokenRecipe(recipe));
}
function suggested(value){
  const [id,size]=value.split('-');closeSheet();
  bowlNow.size=Number(size);addPaint(id);
}
for(const id of ['photo-file','camera-file']){
  $(id).addEventListener('change',event=>{
    const input=event.currentTarget,file=input.files?.[0];input.value='';
    if(file)processImage(file);
  });
}
Object.assign(actions,{
  camera:beginCamera,upload:()=>$('photo-file').click(),capture,
  examplePhoto:()=>processImage(new Blob([artSVG(pictures[2],[],false,true)],{type:'image/svg+xml'}),true),
  photoPalette,photoHome:()=>showPhoto(),spot:atSpot,pickColor:startColor,suggested,
  stirHint:()=>{closeSheet();mixAction()}
});
pages.photo=()=>showPhoto();
