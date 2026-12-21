// The list is the source of truth. An ingredient stays a distinct tap, even
// when every scoop has the same color. Drawing a result never empties the list.
function freshBowl(){return {list:[],size:8,last:null,before:null,history:[],message:'',hint:0,won:false}}
let free=freshBowl(),workshop=freshBowl(),bowlNow=null,modeNow='',mixTimer=0,extraFor='';
function storedResult(list){
  if(!list?.length||!validRecipe(list))return null;
  return {...mixList(list),list:list.slice()};
}
function restoreBowl(){
  const data=loadData('bowl',null);
  if(!data||!validRecipe(data.list))return;
  free.list=data.list;
  free.last=storedResult(data.last);free.before=storedResult(data.before);
  free.size=data.size===1?1:8;
}
function storeBowl(){
  if(bowlNow!==free)return;
  saveData('bowl',{list:free.list,last:free.last?.list,before:free.before?.list,size:free.size});
}
const isPuzzle=()=>modeNow==='puzzles';
const isPhoto=()=>modeNow==='photo';
const isWorkshop=()=>modeNow==='workshop';
function stopMix(){
  clearTimeout(mixTimer);mixTimer=0;
  bowlNow=null;modeNow='';
}
function clearMessage(){
  if(bowlNow)bowlNow.message='';
}
function paintButton(id,action='add',label='',present=false){
  const p=paintById(id);
  return btn(action,`<span class="paint-orb">${palSvg(p.hex)}<span class="badge" hidden></span></span><span class="paint-name">${p.name}</span>`,'paint',p.id,label||'Add '+p.name+' paint',present?'aria-pressed="false"':'');
}
function paintsHTML(action='add',ids=palette,present=false){
  return ids.map(id=>paintButton(id,action,action==='brush'?'Paint with '+paintById(id).name:'',present)).join('');
}
function rainbowIcon(){
  return svg('0 0 60 50',[['#f57564',25],['#ffbb44',19],['#6bb576',13],['#6b93d5',7]].map(([c,r])=>line(`M${30-r} 35a${r} ${r} 0 0 1 ${2*r} 0`,c,6)).join('')+
    oval(10,37,9,6,'#fff','stroke="#abccc6" stroke-width="1.8"')+oval(50,37,9,6,'#fff','stroke="#abccc6" stroke-width="1.8"'),'ico');
}
function moreChoices(context='bowl'){
  return `<div class="sources">${button('flowers','garden','My garden','btn',context,'Choose a color from my garden')}${btn('extras',rainbowIcon()+'More colors','btn',context)}</div>`;
}
function morePaints(context){
  if(mixTimer)return;
  extraFor=context;
  const action=context==='studio'?'brush':'add';
  const verb=context==='studio'?'Use this paint':bowlNow.size===1?'Add a drop':'Add a scoop';
  openSheet('More colors',`<div class="paint-tray extras">${paintsHTML(action,bright.map((_,i)=>'b'+i))}</div>
    <div class="spectrum"><h3>Rainbow paint</h3><input type="range" min="0" max="1530" value="750" aria-label="Pick a rainbow paint" id="rainbow">
    ${btn('useHue','<span class="hue-chip"></span>'+verb,'btn quiet','',verb)}</div>`,'extras-sheet');
  const rainbow=$('rainbow');
  const update=()=>{
    const c=rainbowColor(rainbow.valueAsNumber/1530);
    rainbow.style.setProperty('--hue',c);
    sheet.querySelector('.hue-chip').style.background=c;
    rainbow.setAttribute('aria-valuetext',nameColor(c));
  };
  rainbow.addEventListener('input',update);update();
  say('Pick a bright paint, or find a color on the rainbow.');
}
function useHue(){
  const id='x'+rainbowColor($('rainbow').valueAsNumber/1530).slice(1);
  if(extraFor==='studio')chooseBrush(id);else addPaint(id);
}
function showMixer(kind,model){
  const lesson=kind==='puzzles',photo=kind==='photo',art=kind==='workshop';
  const title=art?'Mix a paint':gameNames[kind];
  showPage(art?'studio':kind,title,lesson?'levels':art?'returnPage':photo?'photoPalette':'home',lesson?'Levels':art?'Picture':photo?'Photo':'Home');
  modeNow=kind;bowlNow=model;
  field.innerHTML=`<div class="mixer ${kind}" id="mixer">
    <section class="panel mix-board">
      <div class="mix-heading" id="mix-heading"></div>
      <div id="mix-scene" class="mix-scene"></div>
      <div class="recipe-bar">
        <div class="ingredient-track" id="ingredients" aria-label="Paint recipe" role="group"></div>
        ${btn('mix',labeled('mix','Mix it!'),'btn primary big','','Mix it!','id="mix-button"')}
      </div>
    </section>
    <div class="mix-tools">
      ${lesson?button('hint','hint','Hint','btn quiet'):`<div class="measure" role="group" aria-label="How much paint to add">
        ${button('size','scoop','Scoop','size-btn','8','Use scoops')}${button('size','drop','Drop','size-btn','1','Use tiny drops')}
      </div>`}
      <div class="mix-edits">${button('undo','undo','Undo','btn quiet','','Undo last change','id="undo"')}${button('empty','bowl','New','btn quiet','','Empty the bowl','id="empty"')}</div>
    </div>
    <div class="paint-tray" id="paints" role="group" aria-label="Choose paints">${paintsHTML()}</div>
    ${lesson?'':moreChoices()}
    ${photo?`<div class="photo-toys">${button('photoPalette','image','Pick another color','btn ghost')}</div>`:''}
    ${isWorkshop()?`<div class="studio-info">${button('returnPage','left','Back to my picture','btn ghost')}</div>`:''}
  </div>`;
  renderMixer();
  say(model.last?model.last.name+'. You can add more paint.':mixPrompt());
}
function mixPrompt(){
  if(!bowlNow)return '';
  if(isPuzzle())return 'Let’s make '+goal().name+'! Pick '+scoopLimit()+' scoops and tap Mix it.';
  if(isPhoto())return 'Can you make this '+photoTarget().name+'? Choose paints, then tap Mix it.';
  return 'Pick your paints! Tap the same color again for more. Then tap Mix it!';
}
function chip(id,size,count=1){
  const p=paintById(id);
  return `<span class="portion ${size===1?'tiny':''}" style="--c:${p.hex};--i:${faceInk(p.hex)}">
    ${size===1?icon('drop'):id.startsWith('f')?icon('leaf'):icon('scoop')}
    ${count>1?'<b>×'+count+'</b>':''}</span>`;
}
function recipeText(list){
  if(!list?.length)return '';
  return groups(list).map(({paint,count,size})=>count+' '+paint.name+(size===1?' '+(count===1?'drop':'drops'):'')).join(' + ');
}
function recipeRows(list,editable=false){
  return groups(list).map(({paint,size,count,id})=>`<div class="ingredient-row">${chip(id,size)}<span>${count} ${paint.name} ${size===1?'drop':'scoop'}${count===1?'':'s'}</span>
    ${editable?circle('takeGroup','close','Remove one '+paint.name,id+'-'+size):''}</div>`).join('');
}
const compactRecipe=window.matchMedia('(max-width:560px), (max-width:760px) and (max-height:550px)');
function recipeStrip(){
  const b=bowlNow,list=b.list;
  const max=isPuzzle()?scoopLimit():Math.max(2,list.length);
  const threshold=compactRecipe.matches?4:6;
  const packed=list.length>threshold;
  const all=packed?groups(list):list.map(([id,size],index)=>({id,size,count:1,index,paint:paintById(id)}));
  const abbreviated=all.length>threshold;
  const shown=abbreviated?all.slice(0,threshold-2).concat(all.at(-1)):all;
  let bits=shown.map(({id,size,count,index,paint})=>{
    const target=packed?id+'-'+size:String(index);
    return btn(packed?'takeGroup':'take',chip(id,size,count),'ingredient',target,'Remove one '+paint.name+(size===1?' drop':' scoop'),b.won||mixTimer?'disabled':'');
  });
  if(abbreviated)bits.splice(-1,0,btn('recipe',icon('more'),'ingredient show-all','','View the entire recipe',mixTimer?'disabled':''));
  if(!packed)for(let i=list.length;i<max;i++)bits.push('<span class="unknown" aria-hidden="true">?</span>');
  const track=$('ingredients');
  track.classList.toggle('packed',packed);track.classList.toggle('many',bits.length>3);
  track.innerHTML=bits.join('<span class="separator" aria-hidden="true">+</span>');
  track.setAttribute('aria-label',list.length?'Your recipe. '+spokenRecipe(list):'Empty bowl');
  if(packed&&!abbreviated)track.innerHTML+=circle('recipe','recipe','View all ingredients','','recipe-open');
}
function renderMixer(){
  const b=bowlNow;
  if(!b)return;
  const lesson=isPuzzle(),full=lesson&&b.list.length>=scoopLimit(),locked=b.won||!!mixTimer;
  const clean=b.last&&sameRecipe(b.list,b.last.list);
  $('mixer').classList.toggle('mixing',!!mixTimer);
  $('mixer').classList.toggle('won',!!b.won);
  $('mix-heading').innerHTML=mixHead(b,clean);
  $('mix-scene').innerHTML=scene(b,clean);
  const action=$('mix-button');
  const label=mixTimer?'Mixing…':b.won?(challenge.grown.length===5?'My bouquet':'Next flower'):'Mix it!';
  action.innerHTML=labeled(b.won?'right':'mix',label);
  action.setAttribute('aria-label',label);
  action.disabled=!!mixTimer||(!b.won&&(lesson?!full:!b.list.length));
  $('empty').disabled=locked||!b.list.length;
  $('undo').disabled=locked||(!b.history.length&&!b.list.length);
  document.querySelectorAll('#mixer [data-do="hint"],.sources button').forEach(button=>button.disabled=locked);
  document.querySelectorAll('.size-btn').forEach(button=>{
    button.setAttribute('aria-pressed',String(b.size===Number(button.dataset.x)));button.disabled=locked;
  });
  recipeStrip();
  const totals=groups(b.list);
  $('paints').querySelectorAll('button').forEach(button=>{
    const id=button.dataset.x;
    const quantities=totals.filter(item=>item.id===id);
    const badge=button.querySelector('.badge');
    badge.hidden=!quantities.length;
    badge.innerHTML=quantities.map(p=>p.count+(p.size===1?icon('drop'):'')).join(' + ');
    button.disabled=locked||full;
    button.classList.toggle('suggest',b.suggest===id||!!(lesson&&!b.won&&b.hint===2&&goal().picks.includes(id)));
    button.setAttribute('aria-label','Add '+id+(b.size===1?' drop':' scoop'));
  });
}
function mixHead(b,clean){
  if(isPuzzle())return puzzleHeader(b);
  if(isPhoto())return photoHeader(b,clean);
  const name=mixTimer?'Swish, swish!':clean?b.last.name+'!':b.list.length?'Ready to mix?':'Pick your paints!';
  return `<div class="mix-title"><h2>${name}</h2>${circle('hear','sound','Hear how to play','','listen')}</div>`;
}
function stageColor(p,what='',kind='last',flowerPic=false){
  return btn('zoom',(flowerPic?flowerSvg(p.hex,0,'target-plant'):paintPerson(p.hex,kind==='last'?1:0))+
    (what?`<span class="stage-caption">${what}</span>`:'')+`<span class="enlarge">${icon('expand')}</span>`,'target',kind,'See '+p.name+' up close');
}
function saveButton(b){
  const planted=findFlower(b.last.hex);
  return button('plant',planted?'garden':'leaf',planted?'Planted!':'Plant it!','btn '+(planted?'quiet':'good'),'',
    planted?'See my planted flower':'Plant this color in my garden');
}
function scene(b,clean){
  const working=!!mixTimer;
  const waiting=`<div class="waiting">${waitingBowl(b.list)}</div>`;
  const last=b.last,showLast=last&&!working;
  if(isPuzzle()||isPhoto()){
    if(b.won)return `<div class="win-spot">${landscape()}${stageColor(last,'','last',true)}
       <div class="winnings">${saveButton(b)}</div></div>`;
    const requested=isPhoto()?photoTarget():goal();
    const close=isPhoto()&&clean&&distance(last.hex,requested.hex)<=photoTolerance;
    return `<div class="match-stage">
      ${stageColor(requested,isPuzzle()?'Make this':'Photo','goal',isPuzzle())}
      <span class="vs">${icon(close?'check':'right')}</span>
      ${showLast?stageColor(last,clean?'My mix':'Last mix'):waiting}
      </div>`;
  }
  const comparison=showLast&&(clean?b.before:b.last);
  let aside='';
  if(!working&&clean){
    aside=saveButton(b)+button('paintCurrent','brush',isWorkshop()?'Use paint':'Paint','btn quiet');
  }
  return `${landscape()}<div class="solo-stage ${clean?'made':''}">
    <div class="side left-side">${comparison&&clean?btn('compare',palSvg(comparison.hex)+'<span>Before</span>','before-btn','','Compare this color with the last one'):''}</div>
    <div class="spot">${showLast?stageColor(last,clean?'':'Last mix'):waiting}</div>
    <div class="side right-side">${aside}</div>
  </div>`;
}
function zoom(which){
  if(!bowlNow||mixTimer)return;
  const color=which==='goal'?(isPhoto()?photoTarget():goal()):bowlNow.last;
  if(!color)return;
  say(color.name);notes();
  openSheet(color.name,btn('close','','swatch-all','','Back to mixing',`style="background:${color.hex}"`),'plain-sheet');
}
function compare(){
  const b=bowlNow;
  if(!b?.last||!b.before)return;
  openSheet('See the change',`<div class="color-pair">${[b.before,b.last].map((v,i)=>`<div style="background:${v.hex};color:${faceInk(v.hex)}">${i?'Now':'Before'}</div>`).join('')}</div>`,'compare-sheet');
}
function remember(b,op){
  b.history.push({...op,last:b.last,before:b.before,hint:b.hint});
}
function changed(){
  const b=bowlNow;b.message='';b.suggest=null;
  if(!b.list.length){b.last=null;b.before=null}
  if(!isPuzzle())b.hint=0;
  storeBowl();renderMixer();
}
function addPaint(id){
  const b=bowlNow;
  if(!b||mixTimer||b.won||!paintById(id)||(isPuzzle()&&(!palette.includes(id)||b.list.length>=scoopLimit())))return;
  if(sheet.open)closeSheet();
  const size=b.size;
  remember(b,{action:'add'});b.list.push([id,size]);changed();
  const p=paintById(id);
  const count=b.list.reduce((n,[key,s])=>n+(key===id&&s===size?1:0),0);
  notes(size===1?'drop':'tap',Math.min(9,count-1));
  const lastEl=$('ingredients').querySelectorAll('.ingredient:not(.show-all)');
  const piece=lastEl[Array.from(lastEl).findIndex(el=>el.dataset.x===id+'-'+size)]||lastEl[lastEl.length-1];
  pop(piece);
  if(palette.includes(id))pop($('paints').querySelector('[data-x="'+id+'"] .paint-sprite'));
  tell(count+' '+p.name+' '+(size===1?'drop':'scoop')+(count===1?'':'s')+(isPuzzle()&&b.list.length===scoopLimit()?'. Tap Mix it!':''));
}
function takeOut(index){
  const b=bowlNow;
  if(!b||b.won||mixTimer||!b.list[index])return;
  const paint=b.list[index];
  remember(b,{action:'remove',index,paint});b.list.splice(index,1);changed();notes('clear');tell('One '+paintById(paint[0]).name+' '+(paint[1]===1?'drop':'scoop')+' out.');
}
function takeGroup(x){
  const [id,size]=x.split('-');
  let i=bowlNow.list.length-1;
  while(i>=0&&(bowlNow.list[i][0]!==id||bowlNow.list[i][1]!==Number(size)))i--;
  if(sheet.open)closeSheet();takeOut(i);
}
function undo(){
  const b=bowlNow;
  if(!b||b.won||mixTimer)return;
  const op=b.history.pop();
  if(op){
    if(op.action==='add')b.list.pop();
    if(op.action==='remove')b.list.splice(op.index,0,op.paint);
    if(op.action==='swap'){b.list=op.list;b.size=op.size}
    b.last=op.last;b.before=op.before;b.hint=op.hint;
  }else if(b.list.length){
    b.list.pop();if(b.before&&sameRecipe(b.list,b.before.list)){b.last=b.before;b.before=null}
  }
  changed();notes('clear');tell('Undone!');
}
function replaceBowl(list,baked=false){
  const b=bowlNow;if(!b||b.won||mixTimer)return;
  remember(b,{action:'swap',list:b.list,size:b.size});
  b.list=list.slice();b.last=baked?storedResult(list):null;b.before=null;b.hint=0;b.size=8;changed();
}
function mixAction(){
  const b=bowlNow;
  if(!b||mixTimer||!b.list.length)return;
  if(b.won){nextPuzzle();return}
  if(isPuzzle()&&b.list.length!==scoopLimit())return;
  cancelSpeech();notes('mix');
  const written=storedResult(b.list);
  mixTimer=setTimeout(()=>{
    mixTimer=0;
    if(bowlNow!==b)return;
    const repeat=sameRecipe(b.last?.list,b.list);
    if(!repeat){b.before=b.last;b.last=written}
    b.message='';b.suggest=null;
    let message='You made '+written.name+'!';
    if(isPuzzle())message=judgePuzzle(b);
    else if(isPhoto())message=judgePhoto(b,!repeat);
    else{
      notes('ding');
      if(b.before&&b.last.name===b.before.name){
        const delta=luminance(rgb(b.last.hex))-luminance(rgb(b.before.hex));
        if(Math.abs(delta)>.001)message+=' A little '+(delta>0?'lighter!':'darker!');
      }
    }
    renderMixer();storeBowl();
    pop($('mix-scene').querySelector('.target:last-child svg, .spot svg, .target-plant'),true);
    tell(message);
  },reduced.matches?55:640);
  renderMixer();
}
function hear(){
  const b=bowlNow;if(!b)return;
  if(b.won)say('You grew a '+goal().name+' flower!');
  else if(b.message)say(b.message);
  else if(b.last&&sameRecipe(b.list,b.last.list))say(b.last.name+'! '+spokenRecipe(b.list)+'.');
  else say(mixPrompt());
}
function showRecipe(){
  const b=bowlNow;
  openSheet('My recipe',recipeRows(b.list,!b.won));
  say(spokenRecipe(b.list));
}
function measurePaint(val){
  if(!bowlNow||isPuzzle()||mixTimer)return;
  bowlNow.size=Number(val)===1?1:8;
  renderMixer();storeBowl();notes(bowlNow.size===1?'drop':'tap');tell(bowlNow.size===1?'Tiny drops!':'Big scoops!');
}
function paintCurrent(){
  if(!bowlNow?.last)return;
  const c=bowlNow.last.hex;
  if(isWorkshop())returnToPicture(c);
  else showGallery(c);
}
Object.assign(actions,{
  add:addPaint,mix:mixAction,empty:()=>{replaceBowl([]);notes('clear');tell('A fresh bowl!')},
  size:measurePaint,undo,take:x=>takeOut(Number(x)),takeGroup,recipe:showRecipe,extras:morePaints,useHue,compare,zoom,hear,paintCurrent,
  hint:()=>isPuzzle()?puzzleHint():photoHint()
});
pages.mix=()=>showMixer('mix',free);
