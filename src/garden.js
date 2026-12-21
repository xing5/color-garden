const garden=[];
function loadGarden(){
  const rows=loadData('garden',[]);
  if(!Array.isArray(rows))return;
  for(const row of rows){
    if(!row||typeof row.id!=='string'||!/^f[0-9a-z]+$/.test(row.id)||paints.has(row.id)||!validRecipe(row.recipe)||!row.recipe.length)continue;
    const result=mixList(row.recipe);
    const flower={...result,id:row.id,recipe:row.recipe,kind:garden.length%4};
    paints.set(row.id,flower);garden.push(flower);
  }
}
const findFlower=color=>garden.find(p=>p.hex===color);
function keepFlower(b){
  if(findFlower(b.last.hex))return true;
  const fresh={id:'f'+garden.length.toString(36),hex:b.last.hex,name:b.last.name,kind:garden.length%4,parts:b.last.parts.slice(),recipe:b.list.slice()};
  paints.set(fresh.id,fresh);garden.push(fresh);
  return saveData('garden',garden.map(({id,recipe})=>({id,recipe})));
}
function plant(){
  const b=bowlNow;
  if(!b?.last||!sameRecipe(b.list,b.last.list)||mixTimer)return;
  const existing=findFlower(b.last.hex);
  if(existing){detailFlower(existing.id,'current');return}
  const saved=keepFlower(b),fresh=findFlower(b.last.hex);
  renderMixer();notes('plant');celebrate();
  if(saved)toast(fresh.name+' is growing in your garden!');
  say('You planted '+fresh.name+'!');
  const spot=$('mix-scene');
  const sprout=document.createElement('div');sprout.className='plant-magic';
  sprout.innerHTML=flowerSvg(fresh.hex,fresh.kind);
  spot.append(sprout);
  setTimeout(()=>sprout.remove(),1300);
}
function gardenCard(f,action){
  const body=flowerSvg(f.hex,f.kind)+`<span class="garden-caption"><i style="background:${f.hex}"></i>${f.name}</span>`;
  const prefix=action==='flowerDetail'?'Open ':action==='brush'?'Paint with ':'Add ';
  return btn(action,body,'garden-flower',f.id,prefix+f.name+' flower'+(action==='add'?(bowlNow.size===8?' scoop':' drop'):''));
}
function gardenRows(action){
  return `<div class="flower-grid">${garden.slice().reverse().map(f=>gardenCard(f,action)).join('')}</div>`;
}
function emptyGarden(){
  return svg('0 0 340 215',
    oval(170,192,138,15,'#e7edd1')+cloud(74,50,.7,'#f0f3e7')+cloud(267,83,.62,'#f0f3e7')+
    line('M165 123Q164 59 188 47','#598f53',8)+shape('M165 98Q98 92 97 44Q159 36 165 98','#90bf68')+
    shape('M171 73Q181 12 243 18Q241 68 171 73','#64a568')+
    shape('M106 117H235L220 185Q170 203 121 185Z','#e1875d')+rect(98,107,144,28,11,'#f9ab75')+
    face(170,156,1.6,'#684633',1)+bee(265,117,.9,12)+glint(71,105,1.3)+glint(233,35,.65,'#fff6c0')+tuft(58,191,.92)+tuft(282,196,1.18),'pot');
}
function showGarden(){
  showPage('garden');const n=garden.length;
  field.innerHTML=n?`<section class="garden-page panel">
    <div class="bar"><h2>${n} ${n===1?'flower':'flowers'}</h2>${button('go','bowl','Just mix','btn good','mix')}</div>
    ${gardenRows('flowerDetail')}</section>`:
    `<section class="empty-garden panel">${emptyGarden()}<h2>Let’s grow a flower!</h2><p>Mix a color, then tap <b>Plant it!</b></p>
    ${button('go','mix','Just mix','btn primary big','mix')}</section>`;
  say(n?'Pick a flower to use its color!':'Let’s grow a flower! Mix a color, then tap Plant it.');
}
function flowerPicker(context){
  if(mixTimer)return;
  const studio=context==='studio';
  const name=studio?'Choose a flower':bowlNow.size===1?'Take a tiny drop':'Take a scoop';
  if(!garden.length){
    openSheet('My garden',`<div class="no-flowers">${emptyGarden()}<h3>Your first flower</h3><p>Mix a color and tap <b>Plant it!</b> to keep it here.</p></div>`,'',button(studio?'mixForArt':'close','mix',studio?'Mix a color':'Keep mixing','btn good'));
    say('Your garden is ready. Mix a color and tap Plant it!');return;
  }
  openSheet(name,gardenRows(studio?'brush':'add'),'garden-sheet');
  say(studio?'Which flower color would you like?':name+' from a flower.');
}
function detailFlower(id,origin='garden'){
  const f=paintById(id);if(!f?.recipe)return;
  const using=origin==='current';
  const add=!using||!isPuzzle();
  const actionsHTML=(add?button('scoopFlower','scoop','Take a scoop','btn good',id):'')+button('paintFlower','brush','Paint','btn lilac',id);
  openSheet(f.name,`<div class="flower-preview" style="--c:${f.hex}">${flowerSvg(f.hex,f.kind)}</div>
    <div class="row flower-buttons">${actionsHTML}</div><h3>My recipe</h3>${recipeRows(f.recipe)}
    ${using?'':button('recreate','reset','Try this recipe','btn quiet',id)}`,'flower-detail');
  say(f.name+'! '+spokenRecipe(f.recipe));
}
function scoopFlower(id){
  closeSheet(false);
  if(page==='garden')showMixer('mix',free);
  if(!bowlNow||isPuzzle())return;
  bowlNow.size=8;addPaint(id);
}
function recreate(id){
  closeSheet(false);showMixer('mix',free);replaceBowl(paintById(id).recipe,true);say('Here is your '+paintById(id).name+' recipe. What could you add?');
}
Object.assign(actions,{
  plant,flowers:flowerPicker,scoopFlower,recreate,flowerDetail:id=>detailFlower(id),
  paintFlower:id=>{const color=paintById(id).hex;closeSheet(false);if(isWorkshop())returnToPicture(color);else showGallery(color)}
});
pages.garden=showGarden;

// The original 24 flower puzzles use the original scoop rules.
const adventures=['explorer','wizard','master'],played={},bags={};
let challenge=null;
const goal=()=>challenge.deck[challenge.round];
const scoopLimit=()=>levels[challenge.level].scoops;
function shuffle(items){
  const next=items.slice();
  for(let i=next.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[next[i],next[j]]=[next[j],next[i]]}
  return next;
}
function newGame(key){
  const deck=[];
  while(deck.length<5){
    if(!bags[key]?.length)bags[key]=shuffle(recipes[key]);
    let idx=bags[key].findIndex(c=>!deck.includes(c));
    if(idx===-1){bags[key].push(...shuffle(recipes[key].filter(c=>!deck.includes(c))));continue}
    deck.push(bags[key].splice(idx,1)[0]);
  }
  return {level:key,deck,round:0,grown:[],bowl:freshBowl(),complete:false};
}
function chooseLevel(){
  showPage('puzzles');
  field.innerHTML=`<div class="levels"><h2>Choose an adventure</h2><div class="level-grid">
    ${adventures.map(k=>btn('startPuzzle',adventureArt(k)+`<span>${upper(k)}</span><small>${levels[k].scoops} scoops</small><span class="example-dots">${Array.from({length:levels[k].scoops},(_,i)=>dot(i,0,1,'')).map((_,i)=>'<i style="background:'+['#ea7664','#f5c549','#639fd8','#9c7aca'][i]+'"></i>').join('')}</span>`+(played[k]?.grown.length&&!played[k].complete?`<span class="resume">${played[k].grown.length} / 5</span>`:''),'level-card '+k,k,levels[k].name+', '+levels[k].scoops+' scoops')).join('')}
    </div></div>`;
  say('Grow five flowers. Pick an adventure!');
}
function launchPuzzle(key,restart=false){
  if(!adventures.includes(key))return;
  if(restart||!played[key]||played[key].complete)played[key]=newGame(key);
  challenge=played[key];showMixer('puzzles',challenge.bowl);
}
function puzzleHeader(b){
  const count=challenge.grown.length;
  const progress=Array.from({length:5},(_,i)=>svg('-26 -26 52 52',bloom(challenge.grown[i]?.hex||'#dbe4cc'),'progress-bloom')).join('');
  const text=b.won?'You grew '+goal().name+'!':'Make '+goal().name+'!';
  return `<div class="quest-info"><span>${scoopLimit()} scoops</span><div class="progress" aria-label="${count} of 5 flowers">${progress}</div></div>
  <div class="mix-title"><h2>${text}</h2>${circle('hear','sound','Hear the challenge','','listen')}</div>
  ${b.hint===2&&!b.won?`<div class="hint-recipe">${goal().picks.map(k=>chip(k,8)).join('+')}</div>`:
    b.message&&!b.won?`<p class="feedback">${escapeText(b.message)}</p>`:''}`;
}
function puzzleHint(){
  const b=bowlNow;if(!b||b.won||mixTimer)return;
  b.hint=Math.min(2,b.hint+1);
  b.message=b.hint===1?goal().hint:'One recipe is '+spokenRecipe(goal().picks.map(id=>[id,8]));
  renderMixer();tell(b.message);
}
function judgePuzzle(b){
  const c=goal();
  if(distance(c.hex,b.last.hex)<=.017){
    b.won=true;challenge.grown.push(c);keepFlower(b);celebrate();notes('win');
    return 'You grew '+c.name+'! '+(challenge.grown.length===5?'Tap My bouquet.':'Tap Next flower.');
  }
  notes('tap');b.message='You made '+b.last.name+'. Tap a scoop to swap it!';return b.message;
}
function nextPuzzle(){
  if(challenge.grown.length===5){showBouquet();return}
  challenge.round++;challenge.bowl=freshBowl();showMixer('puzzles',challenge.bowl);
}
function showBouquet(){
  challenge.complete=true;
  showPage('puzzles','My bouquet','levels','Levels');
  field.innerHTML=`<section class="bouquet panel"><h2>Look what you grew!</h2><div class="five-blooms">
  ${challenge.grown.map((p,i)=>flowerSvg(p.hex,i)).join('')}</div>
  <div class="row">${button('again','reset','Play again','btn primary',challenge.level)}${button('go','garden','My garden','btn quiet','garden')}</div></section>`;
  celebrate();notes('finish');say('Five flowers. You made every one!');
}
Object.assign(actions,{levels:chooseLevel,startPuzzle:key=>launchPuzzle(key),again:key=>launchPuzzle(key,true)});
pages.puzzles=chooseLevel;
