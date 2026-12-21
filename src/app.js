const $=id=>document.getElementById(id);
const field=$('main'),sheet=$('sheet');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(action,body,cls='btn',data='',label='',attrs='')=>`<button type="button" class="${cls}" data-do="${action}"${data!==''?' data-x="'+escapeText(data)+'"':''}${label?' aria-label="'+escapeText(label)+'"':''} ${attrs}>${body}</button>`;
const labeled=(ic,label)=>icon(ic)+`<span>${label}</span>`;
const button=(doIt,ic,label,cls='btn',x='',aria='',attrs='')=>btn(doIt,labeled(ic,label),cls,x,aria,attrs);
const circle=(action,ic,aria,x='',cls='icon-btn')=>btn(action,icon(ic),cls,x,aria);
const actions={};
const pages={};
const gameNames={mix:'Just mix',garden:'My garden',studio:'Painting studio',photo:'Photo match',puzzles:'Grow flowers'};
let page='home',prevFocus=null,swatchPage=0;
let saveOK=true,toastTimer=0,partyTimer=0;
function loadData(key,fallback){
  try{const value=localStorage.getItem('color.garden.v2.'+key);return value==null?fallback:JSON.parse(value)}
  catch{return fallback}
}
function saveData(key,value){
  try{localStorage.setItem('color.garden.v2.'+key,JSON.stringify(value));return true}
  catch{saveOK=false;toast('Only saved for this visit. Ask a grown-up for help.',4500);return false}
}
let sound=loadData('sound',true)!==false,audio=null;
function wakeAudio(){
  if(!sound||document.hidden)return;
  try{
    const ctx=window.AudioContext||window.webkitAudioContext;
    if(!audio&&ctx)audio=new ctx();
    if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function cancelSpeech(){
  try{window.speechSynthesis?.cancel()}catch{}
}
function say(message){
  if(!sound||document.hidden||!message||!window.speechSynthesis)return;
  try{
    cancelSpeech();
    const u=new SpeechSynthesisUtterance(message);
    u.lang='en-US';u.rate=.92;u.pitch=1.09;u.volume=.85;
    const voices=speechSynthesis.getVoices().filter(v=>v.localService&&/^en/i.test(v.lang));
    const v=voices.find(v=>/zira|samantha|jenny/i.test(v.name))||voices[0];
    if(v)u.voice=v;
    speechSynthesis.speak(u);
  }catch{}
}
function tell(message,aloud=true){$('live').textContent=message;if(aloud)say(message)}
function notes(kind='tap',offset=0){
  if(!sound||document.hidden||!audio||audio.state!=='running')return;
  const tones={tap:[425],drop:[730,960],clear:[418,310],mix:[294,392,494,588],ding:[523,660],win:[523,659,784,1047],plant:[440,659,880,988],finish:[523,659,784,659,784,1047]};
  try{
    (tones[kind]||tones.tap).forEach((f,i)=>{
      const o=audio.createOscillator(),amp=audio.createGain(),at=audio.currentTime+i*(kind==='drop'?.065:.11);
      o.type='sine';o.frequency.value=f*Math.pow(2,offset/12);
      amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(.049,at+.018);amp.gain.exponentialRampToValueAtTime(.0001,at+.30);
      o.connect(amp);amp.connect(audio.destination);o.start(at);o.stop(at+.31);
      o.onended=()=>{o.disconnect();amp.disconnect()};
    });
  }catch{}
}
function pop(el,bigger=false){
  if(!el||!el.animate||reduced.matches)return;
  el.getAnimations().filter(a=>a.id==='tap').forEach(a=>a.cancel());
  el.animate([{transform:'scale(1)'},{transform:'rotate(-5deg) scale(1.05,.91)'},{transform:'translateY(-6px) rotate(4deg) scale('+(bigger?1.09:1.03)+')'},{transform:'scale(1)'}],{duration:bigger?530:320,easing:'ease-out',id:'tap'});
}
function celebrate(){
  if(reduced.matches)return;
  clearTimeout(partyTimer);
  const colors=['#f99878','#81bb7a','#ffcc49','#b896db','#69b3de','#ff91b6'];
  $('party').innerHTML=Array.from({length:32},(_,i)=>`<i style="--x:${(37*i+5)%100}%;--delay:${(i%7)*.07}s;--c:${colors[i%colors.length]};--dir:${i%2===0?1:-1};--r:${i%3*5}px"></i>`).join('');
  partyTimer=setTimeout(()=>$('party').replaceChildren(),2100);
}
function toast(text,ms=2200){
  clearTimeout(toastTimer);
  const el=$('toast');el.textContent=text;el.hidden=false;$('live').textContent=text;
  toastTimer=setTimeout(()=>el.hidden=true,ms);
}
function topBar(mode,title,back='home',backLabel='Home'){
  const left=mode==='home'?`<h1 class="brand">${logoMark()}<span>color <b>garden</b></span></h1>`:
    button(back,back==='home'?'home':'left',backLabel,'btn quiet nav-back','',backLabel)+`<h1 class="page-name">${title}</h1>`;
  $('header').innerHTML=left+`<div class="tools">${btn('sound',icon(sound?'sound':'mute')+`<span class="sound-text">Sound ${sound?'on':'off'}</span>`,'btn quiet sound','',sound?'Turn sound off':'Turn sound on','aria-pressed="'+sound+'"')}${circle('guide','help','Grown-up guide')}</div>`;
  $('header').className=mode==='home'?'home-top':'play-top';
  document.title=(title?title+' · ':'')+'Color Garden';
}
function showPage(mode,title=gameNames[mode],back='home',backLabel='Home'){
  if(sheet.open)closeSheet(false);
  stopCamera();
  if(mode!=='photo')forgetPhoto();
  stopMix();
  cancelSpeech();
  $('party').replaceChildren();$('toast').hidden=true;
  page=mode;document.body.dataset.page=page;
  topBar(mode,title,back,backLabel);
  window.scrollTo(0,0);
}
function openSheet(title,body,kind='',foot=''){
  if(!sheet.open)prevFocus=document.activeElement;
  sheet.className=kind;
  sheet.innerHTML=`<div class="sheet-top"><h2 id="sheet-title">${escapeText(title)}</h2>${circle('close','close','Close')}</div><div class="sheet-body">${body}</div>${foot?'<div class="sheet-bottom">'+foot+'</div>':''}`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  sheet.querySelector('.sheet-body').scrollTop=0;
  sheet.querySelector('.sheet-top button')?.focus({preventScroll:true});
}
function closeSheet(restore=true){
  if(sheet.open)sheet.close();
  sheet.replaceChildren();
  if(restore&&prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
  prevFocus=null;
}
function home(){
  showPage('home','');
  field.innerHTML=`<div class="play-choices" aria-label="Pick a place to play">
    ${['mix','garden','studio','photo','puzzles'].map(mode=>btn('go',homePicture(mode)+`<span class="choice-name"><span>${gameNames[mode]}</span><span class="arrow-dot">${icon(mode==='mix'?'play':'right')}</span></span>`,'choice '+mode+'-choice',mode,gameNames[mode])).join('')}
  </div>`;
}
function guide(){
  cancelSpeech();
  openSheet('For grown-ups',`<div class="guide-copy">
    <h3>Just mix</h3><p>Tap once for each scoop, even if the color is the same. Eight tiny drops equal one scoop. Tap <b>Mix it!</b> and keep adding paint. The last color stays visible. Tap a recipe piece to take it out, or use Undo. Tap a color friend to see a full swatch.</p>
    <h3>My garden</h3><p>Use <b>Plant it!</b> to keep a color. Each flower remembers its recipe. Use one scoop of a flower as a new ingredient, or try its whole recipe again.</p>
    <h3>Painting studio</h3><p>Pick a picture and tap shapes to fill them. Garden flowers and freshly mixed colors work as paints. Each picture saves as you go. Use the picture button to see the finished art and save a PNG.</p>
    <h3>Photo match</h3><p>Choose a picture or take one with a grown-up. Pick a suggested color or tap any spot. Aim for a close match. Light, fabric and screens can look different. Try <b>More colors</b> for brighter hues.</p>
    <h3>Grow flowers</h3><p>Three adventures use two, three or four scoops. A second hint shows one possible recipe. Other matching recipes count too.</p>
    <h3>On this device</h3><p>Photos stay in memory for the challenge and are discarded when you leave Photo match. Color Garden doesn’t upload them. Your camera app may keep its own copy. Saved colors, drawings and sound settings stay in this browser. Clearing site data removes them.</p>
    <p>Sound uses the device’s available voices. Mixing is a playful approximation of paint. Real pigments can behave differently.</p>
    ${saveOK?'':'<p><b>Saving is unavailable.</b> Keep this tab open to keep your creations.</p>'}</div>`,'guide',button('close','check','Back to play','btn primary'));
}
function toggleSound(){
  sound=!sound;saveData('sound',sound);
  const b=document.querySelector('[data-do="sound"]');
  b.innerHTML=icon(sound?'sound':'mute')+`<span class="sound-text">Sound ${sound?'on':'off'}</span>`;
  b.setAttribute('aria-pressed',String(sound));b.setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');
  if(!sound){cancelSpeech();if(audio)audio.suspend().catch(()=>{})}
  else {wakeAudio();notes('ding');say('Sound on!')}
}
Object.assign(actions,{go:mode=>pages[mode](),home,close:()=>closeSheet(),guide,sound:toggleSound});
pages.home=home;
