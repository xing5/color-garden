// Optional browser checks. Uses an isolated profile and generated test pictures.
const {test, before, after, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const root = path.resolve(__dirname,'..');
const game = process.env.GAME_URL || pathToFileURL(path.join(root,'index.html')).href;
const recipes = new Function(fs.readFileSync(path.join(root,'src/paint.js'),'utf8')+'\nreturn recipes;')();
let browser, page, touch;
const errors = [];
before(async ()=>{
  browser = await chromium.launch({
    executablePath:process.env.BROWSER_PATH||undefined,
    args:['--mute-audio','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']
  });
});
after(async ()=>{await browser?.close()});
afterEach(async ()=>{
  await page?.close();
  assert.deepEqual(errors.splice(0),[]);
});
async function start(width=390,height=844,init=null,extra={}){
  touch=extra.hasTouch??width<1024;
  page=await browser.newPage({
    viewport:{width,height},isMobile:width<1024,hasTouch:width<1024,
    reducedMotion:'reduce',acceptDownloads:true,...extra
  });
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(/^https?:/.test(r.url())&&r.url()!==game)errors.push('Unexpected request '+r.url());
  });
  await page.addInitScript(()=>{
    window.words=[];
    if(window.speechSynthesis){
      speechSynthesis.speak=u=>window.words.push(u.text);
      speechSynthesis.cancel=()=>{};
    }
  });
  if(init)await page.addInitScript(init);
  await page.goto(game);
  await page.locator('.mix-choice').waitFor();
}
const loc=selector=>page.locator(selector);
const button=(name,x,area='')=>loc(area+' [data-do="'+name+'"]'+(x===undefined?'':'[data-x="'+x+'"]'));
async function tap(name,x,area=''){
  const b=button(name,x,area);
  if(touch)await b.tap();
  else await b.click();
}
const sheetTap=(name,x)=>tap(name,x,'#sheet');
const saved=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('color.garden.v2.'+k)),key);
const title=()=>loc('.mix-title h2').innerText();
const ingredients=()=>loc('#ingredients').getAttribute('aria-label');
const selectedColor=()=>loc('#my-brush i').evaluate(el=>el.style.backgroundColor);
const region=n=>button('fillPart',n,'#canvas-art');
async function add(...ids){for(const id of ids)await tap('add',id)}
async function stir(){
  await tap('mix');
  await loc('.mixer:not(.mixing)').waitFor();
}
async function tapPicture(x,y){
  const r=await loc('#canvas-art svg.artwork').boundingBox();
  const px=r.x+r.width*x/600,py=r.y+r.height*y/480;
  if(touch)await page.touchscreen.tap(px,py);
  else await page.mouse.click(px,py);
}
async function makePhoto(){
  const png=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=600;canvas.height=400;
    const ctx=canvas.getContext('2d');
    ['#639bce','#ff1493','#00ced1'].forEach((c,i)=>{
      ctx.fillStyle=c;ctx.fillRect(200*i,0,200,400);
    });
    return canvas.toDataURL().split(',')[1];
  });
  return {name:'test-stripes.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
}
async function chooseFile(input,action,file){
  const next=page.waitForEvent('filechooser');
  await tap(action);
  const chooser=await next;
  assert.equal(await chooser.element().getAttribute('id'),input);
  await chooser.setFiles(file);
}

test('Repeated scoops, tiny drops, Undo and a reusable garden survive a reload',async ()=>{
  await start();
  assert.equal(await loc('.choice').count(),5);
  await tap('go','mix');
  await tap('flowers');
  await tap('close',undefined,'#sheet .sheet-top');
  assert.ok(await button('mix').isDisabled());
  await add('blue','blue','green');
  const teal=[['blue',8],['blue',8],['green',8]];
  assert.deepEqual((await saved('bowl')).list,teal);
  await stir();
  assert.equal(await title(),'Teal!');
  await tap('zoom','last');
  assert.equal(await loc('.swatch-all').evaluate(el=>el.style.backgroundColor),'rgb(83, 145, 179)');
  await loc('.swatch-all').tap();
  await tap('plant');
  assert.deepEqual(await saved('garden'),[{id:'f0',recipe:teal}]);
  await tap('size',1);
  await add('black');
  await stir();
  await tap('compare');
  assert.deepEqual(await loc('.color-pair div').evaluateAll(nodes=>nodes.map(n=>n.style.backgroundColor)),['rgb(83, 145, 179)','rgb(82, 142, 175)']);
  await sheetTap('close');
  await tap('undo');
  assert.deepEqual((await saved('bowl')).last,teal);
  assert.ok(await button('plant').isVisible());
  await tap('take',0);
  assert.equal((await saved('bowl')).list.length,2);
  await tap('undo');
  await tap('empty');
  assert.equal(await ingredients(),'Empty bowl');
  await tap('undo');
  assert.deepEqual((await saved('bowl')).list,teal);
  await tap('flowers');
  await sheetTap('add','f0');
  assert.deepEqual((await saved('bowl')).list,[...teal,['f0',1]]);
  await tap('size',8);
  await add('red','red','orange','yellow','white','black');
  assert.equal((await saved('bowl')).list.length,10);
  await tap('recipe');
  assert.equal(await loc('.ingredient-row').count(),8);
  await sheetTap('takeGroup','blue-8');
  assert.equal((await saved('bowl')).list.length,9);
  await tap('undo');
  await stir();
  await tap('plant');
  assert.equal((await saved('garden')).length,2);
  await page.reload();
  await tap('go','mix');
  assert.match(await ingredients(),/2 scoops of Blue/);
  assert.match(await ingredients(),/1 drop of Teal/);
  await tap('empty');
  await tap('home');
  await tap('go','garden');
  assert.equal(await loc('.garden-flower').count(),2);
  await tap('flowerDetail','f0');
  await sheetTap('scoopFlower');
  assert.deepEqual((await saved('bowl')).list,[['f0',8]]);
  await add('white');
  await stir();
  await tap('plant');
  assert.equal((await saved('garden')).length,3);
  await tap('home');await tap('go','garden');
  await tap('flowerDetail','f0');await sheetTap('recreate');
  assert.deepEqual((await saved('bowl')).last,teal);
  await tap('undo');
  assert.deepEqual((await saved('bowl')).list,[['f0',8],['white',8]]);
  await tap('extras');
  await loc('#rainbow').press('Home');
  await sheetTap('useHue');
  assert.deepEqual((await saved('bowl')).list.at(-1),['xff0000',8]);
  await tap('extras');await sheetTap('add','b7');
  await stir();await tap('paintCurrent');
  await tap('openPic','butterfly');
  await tapPicture(127,149);
  assert.equal(await region(6).evaluate(el=>getComputedStyle(el).fill),await selectedColor());
});

test('All three adventures support hints, swaps, resuming, bouquets and planting',async ()=>{
  await start(375,667);
  await tap('go','puzzles');
  for(const [key,deck] of Object.entries(recipes)){
    await tap('startPuzzle',key);
    const seen=new Set();
    for(let i=0;i<5;i++){
      const name=(await title()).slice(5,-1);
      const row=deck.find(r=>r.name===name);
      assert.ok(row,'Unknown flower '+name);
      seen.add(row.name);
      if(!i){
        await add(...row.picks.map(()=>'black'));await stir();
        assert.ok(await loc('.feedback').isVisible());
        await tap('undo');
        assert.ok(await button('mix').isDisabled());
        await tap('empty');await tap('hint');await tap('hint');
        assert.equal(await loc('.hint-recipe .portion').count(),row.picks.length);
      }
      await add(...row.picks);
      assert.ok(await button('add','blue').isDisabled());
      await stir();
      assert.ok(await loc('.mixer.won').isVisible());
      assert.equal(await loc('.progress').getAttribute('aria-label'),(i+1)+' of 5 flowers');
      if(i===1){
        await tap('levels');await tap('startPuzzle',key);
        assert.ok(await loc('.mixer.won').isVisible());
      }
      await tap('mix');
    }
    assert.equal(seen.size,5);
    assert.equal(await loc('.five-blooms svg').count(),5);
    await tap('levels');
  }
  assert.equal((await saved('garden')).length,15);
});

test('Paint with a flower, mix a brush, undo and export the colored picture',async ()=>{
  await start(820,1180);
  await tap('go','mix');
  await add('blue','blue','green');await stir();await tap('plant');
  await tap('home');await tap('go','garden');
  await tap('flowerDetail','f0');
  await sheetTap('paintFlower');
  assert.equal(await loc('.picture-card').count(),8);
  await tap('openPic','butterfly');
  assert.equal(await selectedColor(),'rgb(83, 145, 179)');
  await tapPicture(127,149);
  assert.equal(await region(6).getAttribute('fill'),'#5391b3');
  await tap('brush','purple');await tapPicture(473,149);
  assert.equal(await region(7).getAttribute('fill'),'#936dbd');
  await tap('artUndo');assert.equal(await region(7).getAttribute('fill'),'#fffefa');
  await tap('artRedo');assert.equal(await region(7).getAttribute('fill'),'#936dbd');
  await tap('artClear');assert.equal(await region(6).getAttribute('fill'),'#fffefa');
  await tap('artUndo');assert.equal(await region(6).getAttribute('fill'),'#5391b3');
  await tap('mixForArt');await add('red','yellow');await stir();await tap('paintCurrent');
  assert.equal(await selectedColor(),'rgb(238, 152, 78)');
  await tapPicture(300,156);
  assert.equal(await region(13).getAttribute('fill'),'#ee984e');
  await tap('flowers');await sheetTap('brush','f0');
  await tapPicture(201,218);
  assert.equal(await region(8).getAttribute('fill'),'#5391b3');
  await tap('extras');await sheetTap('brush','b7');
  await tapPicture(300,156);
  assert.equal(await loc('[data-ink="13"]').getAttribute('color'),'#fffdf2');
  await tap('finishedArt');
  const event=page.waitForEvent('download');
  await sheetTap('savePNG');
  const download=await event;
  assert.equal(download.suggestedFilename(),'color-garden-butterfly.png');
  const file=fs.readFileSync(await download.path());
  assert.equal(file.readUInt32BE(16),1800);assert.equal(file.readUInt32BE(20),1440);
  const pixel=await page.evaluate(async data=>{
    const img=new Image();img.src='data:image/png;base64,'+data;
    await img.decode();
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.drawImage(img,127*3,149*3,1,1,0,0,1,1);
    return Array.from(ctx.getImageData(0,0,1,1).data);
  },file.toString('base64'));
  assert.deepEqual(pixel,[83,145,179,255]);
  await sheetTap('gallery');
  await page.reload();await tap('go','studio');await tap('openPic','butterfly');
  assert.equal(await region(6).getAttribute('fill'),'#5391b3');
  assert.equal(await region(13).getAttribute('fill'),'#000000');
  await tap('gallery');await tap('home');await tap('go','mix');
  assert.deepEqual((await saved('bowl')).list,[['blue',8],['blue',8],['green',8]]);
});

test('Painting by mouse leaves no focus box and Tab highlights the next shape',async ()=>{
  await start(1280,820);
  await tap('go','studio');await tap('openPic','butterfly');
  await tapPicture(127,149);
  assert.equal(await region(6).getAttribute('fill'),'#e96255');
  assert.equal(await region(6).evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  await page.mouse.move(10,10);
  assert.equal(await region(6).evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  await page.keyboard.press('Tab');
  assert.ok(await region(7).evaluate(el=>el.matches(':focus-visible')));
  assert.equal(await region(7).evaluate(el=>getComputedStyle(el).stroke),'rgb(189, 74, 238)');
  await page.keyboard.press('Enter');
  assert.equal(await region(7).getAttribute('fill'),'#e96255');
});

test('Every region in all eight pictures is reachable by touch',async ()=>{
  await start();
  await tap('go','studio');
  const ids=await loc('.picture-card').evaluateAll(buttons=>buttons.map(b=>b.dataset.x));
  for(const id of ids){
    await tap('openPic',id);
    const points=await loc('#canvas-art svg').evaluate(svg=>{
      // Find a point away from the edge of each region, including concave shapes.
      const box=svg.getBoundingClientRect();
      const map=new Map();
      for(let y=4;y<box.height-2;y+=4)for(let x=4;x<box.width-2;x+=4){
        const el=document.elementFromPoint(box.x+x,box.y+y)?.closest('[data-do=fillPart]');
        if(!el)continue;
        const idx=el.dataset.x;
        if(!map.has(idx))map.set(idx,[]);
        map.get(idx).push([box.x+x,box.y+y]);
      }
      return [...svg.querySelectorAll('[data-do="fillPart"]')].map(el=>{
        const candidates=map.get(el.dataset.x)||[];
        return candidates.find(([x,y])=>[[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dy])=>
          document.elementFromPoint(x+dx,y+dy)?.closest('[data-do=fillPart]')===el));
      });
    });
    assert.ok(points.length>10);
    for(const [idx,point] of points.entries()){
      assert.ok(point,id+' has an unreachable part '+idx);
      await page.touchscreen.tap(...point);
      assert.equal(await region(idx).getAttribute('fill'),'#e96255',id+' part '+idx);
      assert.equal(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'none',id+' tap '+idx);
    }
    assert.ok((await saved('picture.'+id)).every(Boolean));
    await tap('gallery');
  }
  assert.equal(await loc('.saved-mark').count(),8);
});

test('A generated photo supports palettes, exact spots, matches and per-color bowls',async ()=>{
  await start(390,844);
  await tap('go','photo');
  const file=await makePhoto();
  await chooseFile('photo-file','upload',file);
  await loc('.photo-hit').waitFor();
  assert.equal(await loc('#photo-file').inputValue(),'');
  const colors=await loc('.theme-paints .paint').evaluateAll(btns=>btns.map(b=>b.dataset.x));
  assert.deepEqual(colors.sort(),['#639bce','#ff1493','#00ced1'].sort());
  await tap('pickColor','#639bce');
  await tap('hint');await sheetTap('suggested','blue-8');
  await tap('hint');await sheetTap('suggested','white-1');
  await tap('hint');await sheetTap('stirHint');
  await loc('.mixer:not(.mixing)').waitFor();
  assert.equal(await title(),'A match!');
  await tap('empty');
  await add('blue','blue','blue');
  await tap('size',1);await add('white','white','white');await stir();
  assert.equal(await title(),'A match!');
  assert.equal(await loc('.feedback').innerText(),'Right on the dot!');
  await tap('hint');
  assert.deepEqual(await loc('.color-pair div').evaluateAll(els=>els.map(el=>el.style.backgroundColor)),['rgb(99, 155, 206)','rgb(99, 155, 206)']);
  await sheetTap('close');
  await tap('photoPalette',undefined,'#header');
  const box=await loc('.photo-hit canvas').boundingBox();
  await page.touchscreen.tap(box.x+box.width*.5,box.y+box.height*.5);
  await tap('zoom','goal');
  assert.equal(await loc('.swatch-all').evaluate(el=>el.style.backgroundColor),'rgb(255, 20, 147)');
  await loc('.swatch-all').tap();
  assert.equal(await ingredients(),'Empty bowl');
  await tap('hint');await sheetTap('suggested');await stir();
  await tap('photoPalette',undefined,'#header');
  assert.ok(await loc('.photo-pin').isVisible());
  await tap('pickColor','#639bce');
  assert.equal(await title(),'A match!');
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[]);
  await tap('plant');
  assert.deepEqual(Object.keys(await page.evaluate(()=>({...localStorage}))),['color.garden.v2.garden']);
  assert.deepEqual((await saved('garden'))[0].recipe,[['blue',8],['blue',8],['blue',8],['white',1],['white',1],['white',1]]);
  await tap('photoPalette',undefined,'#header');await tap('home');
  await tap('go','photo');assert.equal(await loc('.photo-hit').count(),0);
  await tap('examplePhoto');await loc('.photo-hit').waitFor();
  assert.equal(await loc('.theme-paints button').count(),6);
  await tap('photoHome');
  await chooseFile('photo-file','upload',{name:'broken.jpg',mimeType:'image/jpeg',buffer:Buffer.from('test')});
  await loc('#photo-notice').filter({hasText:/try a JPG/i}).waitFor();
  await chooseFile('photo-file','upload',file);await loc('.photo-hit').waitFor();
});

test('Mobile camera button requests the device camera and accepts a local image',async ()=>{
  await start(390,844,null,{userAgent:'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/135 Mobile Safari/537.36'});
  await tap('go','photo');
  assert.equal(await loc('#camera-file').getAttribute('capture'),'environment');
  await chooseFile('camera-file','camera',await makePhoto());
  await loc('.photo-hit').waitFor();
  assert.equal(await loc('.theme-paints .paint').count(),3);
  assert.equal(await loc('#camera-file').inputValue(),'');
});

test('A simulated camera releases the stream after capture and cancellation',async ()=>{
  await start(1200,800);
  await tap('go','photo');await tap('camera');
  await loc('#snap:enabled,#photo-notice').first().waitFor({timeout:12000});
  assert.equal(await loc('#photo-notice').count(),0,await loc('#photo-notice').allTextContents().then(a=>a.join(' ')));
  const track=()=>loc('#live-camera').evaluateHandle(video=>video.srcObject.getVideoTracks()[0]);
  const first=await track();
  assert.equal(await first.evaluate(t=>t.readyState),'live');
  await tap('capture');await loc('.photo-hit').waitFor();
  assert.equal(await first.evaluate(t=>t.readyState),'ended');
  assert.ok(await loc('.theme-paints .paint').count()>0);
  await tap('photoHome');await tap('camera');await loc('#snap:enabled').waitFor();
  const next=await track();
  await tap('photoHome',undefined,'#header');
  assert.equal(await next.evaluate(t=>t.readyState),'ended');
  await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('No','NotAllowedError')}});
  await tap('camera');
  await loc('#photo-notice').filter({hasText:/permission/i}).waitFor();
  assert.ok(await button('upload').isVisible());
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),[]);
});

test('A stalled camera and a late permission response both release their tracks',async ()=>{
  await start(1200,800,()=>{
    window.fakeCamera=document.createElement('canvas');
    navigator.mediaDevices.getUserMedia=async()=>{
      const stream=window.fakeCamera.captureStream(0);
      window.testTrack=stream.getVideoTracks()[0];
      if(window.delayPermission)await new Promise(resolve=>window.finishPermission=resolve);
      return stream;
    };
    HTMLVideoElement.prototype.play=()=>new Promise(()=>{});
  });
  await page.clock.install();
  await tap('go','photo');await tap('camera');
  await page.waitForFunction(()=>document.getElementById('live-camera')?.srcObject);
  await page.clock.fastForward(8100);
  assert.match(await loc('#photo-notice').innerText(),/No camera picture/);
  assert.equal(await page.evaluate(()=>window.testTrack.readyState),'ended');
  await page.evaluate(()=>window.delayPermission=true);
  await tap('camera');await tap('photoHome',undefined,'#header');
  await page.evaluate(()=>window.finishPermission());
  await page.waitForFunction(()=>window.testTrack.readyState==='ended');
  assert.ok(await button('upload').isVisible());
});

test('Disabled storage, mute, keyboard input and navigating away mid-mix are safe',async ()=>{
  await start(1280,800,()=>{
    Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}});
  },{reducedMotion:'no-preference'});
  await tap('sound');await tap('go','mix');
  await button('add','red').press('Enter');await button('add','yellow').press('Space');
  assert.match(await ingredients(),/1 scoop of Red and 1 scoop of Yellow/);
  await tap('mix');await tap('home');
  await tap('go','mix');await page.waitForTimeout(710);
  assert.equal(await title(),'Ready to mix?');
  await stir();assert.equal(await title(),'Orange!');await tap('plant');
  await tap('home');await tap('go','garden');
  assert.equal(await loc('.garden-flower').count(),1);
  await tap('guide');assert.match(await loc('#sheet').innerText(),/Saving is unavailable/);
  await page.keyboard.press('Escape');
  assert.ok(await loc('#sheet').isHidden());
  assert.deepEqual(await page.evaluate(()=>window.words),[]);
});
