// Mobile browsers can move a click to a nearby, larger SVG shape. Keep the
// actual touch point for art and photo picking, but still wait for a click
// so scrolling and cancelled gestures never put paint on the page.
let touched=null;
document.addEventListener('pointerdown',event=>{
  touched=null;
  if(!event.isPrimary||!['touch','pen'].includes(event.pointerType))return;
  const {clientX,clientY}=event;
  const point=document.elementFromPoint(clientX,clientY)?.closest('[data-do="fillPart"],[data-do="spot"]');
  if(point)touched={point,clientX,clientY};
},{passive:true});
document.addEventListener('pointercancel',()=>{touched=null});
function actOnPress(event){
  let target=event.target.closest('[data-do]');
  if(event.detail&&touched?.point.isConnected&&target?.dataset.do===touched.point.dataset.do){
    target=touched.point;
    event={clientX:touched.clientX,clientY:touched.clientY,detail:event.detail};
  }
  touched=null;
  if(!target||target.disabled||target.getAttribute('aria-disabled')==='true')return;
  const action=actions[target.dataset.do];
  if(typeof action!=='function')return;
  if(sheet.open&&!sheet.contains(target))return;
  wakeAudio();
  action(target.dataset.x||'',target,event);
}
document.addEventListener('click',actOnPress);
document.addEventListener('keydown',event=>{
  if(event.repeat&&['Enter',' '].includes(event.key))return;
  if(event.target.matches('svg [role="button"]')&&(event.key==='Enter'||event.key===' ')){
    event.preventDefault();actOnPress(event);
  }
});
sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const box=sheet.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeSheet();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelSpeech();pauseCamera();if(audio)audio.suspend().catch(()=>{})}
  else if(sound&&audio)audio.resume().catch(()=>{});
});
window.addEventListener('pagehide',()=>{cancelSpeech();stopCamera()});
compactRecipe.addEventListener('change',()=>{if(bowlNow)recipeStrip()});
$('backdrop').innerHTML=backdrop();
loadGarden();restoreBowl();home();
