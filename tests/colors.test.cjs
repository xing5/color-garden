const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const load=key=>fs.readFileSync(path.join(__dirname,'../src',key+'.js'),'utf8');
const {PaintLab,recipes,palette,paints,rgb,mixList,distance,photoTolerance,photoRecipe,photoSuggestion,themeColors,nameColor}=new Function(
  load('paint')+'\n'+load('pigments')+'\n'+load('photos')+
  '\nreturn {PaintLab,recipes,palette,paints,rgb,mixList,distance,photoTolerance,photoRecipe,photoSuggestion,themeColors,nameColor};'
)();
const scoops=(...ids)=>ids.map(id=>[id,8]);
test('Every classic recipe and all 24 puzzle colors are preserved',()=>{
  const values=new Set();
  let n=0;
  function walk(list,first){
    if(list.length>=2){
      const old=PaintLab.mix(list),now=mixList(scoops(...list));
      assert.equal(now.hex,old.hex,list.join(' '));
      values.add(now.hex);
      n++;
    }
    if(list.length<4)for(let i=first;i<palette.length;i++)walk([...list,palette[i]],i);
  }
  walk([],0);
  assert.equal(n,486);assert.equal(values.size,247);
  const all=Object.values(recipes).flat();
  assert.equal(all.length,24);
  for(const t of all){
    const mix=mixList(scoops(...t.picks));
    assert.equal(mix.hex,t.hex);assert.equal(mix.name.toLowerCase(),t.name);
  }
  assert.notEqual(mixList(scoops('blue','green')).hex,mixList(scoops('blue','blue','green')).hex);
  assert.equal(mixList(scoops('blue','green','green')).hex,mixList(scoops('blue','blue','yellow')).hex);
});
test('A tiny drop has exactly one eighth of a scoop of each paint',()=>{
  for(const color of paints.keys()){
    const original=scoops('blue','yellow','purple');
    const actual=mixList([...original,...Array.from({length:8},()=>[color,1])]);
    assert.equal(actual.hex,mixList([...original,[color,8]]).hex);
  }
  assert.equal(mixList([...scoops('blue','blue','blue'),...Array(3).fill(['white',1])]).hex,'#639bce');
  const big=Array.from({length:160},(_,i)=>[palette[i%8],8]);
  assert.equal(mixList(big).hex,mixList(scoops(...palette)).hex);
});
test('A garden flower keeps its precise proportions, taking up just one scoop',()=>{
  const sky=mixList(scoops('blue','blue','green'));
  paints.set('f0',{...sky,id:'f0'});
  assert.equal(mixList(scoops('f0')).hex,sky.hex);
  const next=mixList(scoops('f0','white'));
  assert.equal(next.hex,mixList(scoops('blue','blue','green','white','white','white')).hex);
  const blend=mixList([['f0',1],['b7',8],['b1',8],['blue',1]]);
  paints.set('f1',{...blend,id:'f1'});
  assert.equal(mixList(scoops('f1','f1')).hex,blend.hex);
  assert.equal(mixList([['f1',1]]).hex,blend.hex);
  assert.equal(mixList(scoops('f1','black')).hex,mixList(scoops('black','f1')).hex);
});
test('Photo hints give a reachable result for ordinary and vivid colors',()=>{
  let maxMoves=0,maxDistance=0,unmatched=0;const misses=[];
  for(let r=0;r<=255;r+=17)for(let g=0;g<=255;g+=17)for(let b=0;b<=255;b+=17){
    const target=PaintLab.hexFor([r,g,b]);
    const list=photoRecipe(target),actual=mixList(list);
    const d=distance(actual.hex,target);
    assert.ok(list.length>0&&list.every(([id,s])=>paints.has(id)&&[8,1].includes(s)));
    maxMoves=Math.max(maxMoves,list.length);maxDistance=Math.max(maxDistance,d);
    if(d>photoTolerance){unmatched++;if(misses.length<8)misses.push({target,d,list})}
  }
  console.log({maxMoves,maxDistance,unmatched,misses});
  assert.equal(unmatched,0);
  for(const target of ['#639bce','#291600','#000080','#ffc0cb','#00ced1','#ff1493','#fefefe','#000002']){
    const original=scoops('red','green');
    const next=photoSuggestion(original,target);
    if(next)assert.ok(distance(mixList([...original,[next.id,next.size]]).hex,target)<distance(mixList(original).hex,target));
  }
});
test('Hints favor familiar scoops and handle very dark photo colors',()=>{
  assert.deepEqual(photoRecipe('#639bce'),[['blue',8],['white',1]]);
  assert.deepEqual(photoRecipe('#5391b3'),scoops('blue','blue','green'));
  let maxMoves=0;
  for(let r=0;r<=10;r++)for(let g=0;g<=10;g++)for(let b=0;b<=10;b++){
    const target=PaintLab.hexFor([r,g,b]);
    const moves=photoRecipe(target);
    assert.ok(distance(mixList(moves).hex,target)<=photoTolerance,target);
    maxMoves=Math.max(moves.length,maxMoves);
  }
  assert.ok(maxMoves<=4);
});
test('Local palette extraction is deterministic, skips transparency and returns distinct colors',()=>{
  const colors=['#e96255','#4a8bc8','#f2cd52','#ffffff','#30393e'];
  const bytes=new Uint8ClampedArray(400*200*4);
  for(let i=0;i<80000;i++)bytes.set([...rgb(colors[Math.floor(i/16000)]),255],i*4);
  assert.deepEqual(themeColors(bytes,400,200).sort(),colors.slice().sort());
  assert.deepEqual(themeColors(bytes,400,200),themeColors(bytes,400,200));
  assert.deepEqual(themeColors(new Uint8ClampedArray(160),10,4),[]);
  assert.deepEqual(themeColors(new Uint8ClampedArray([99,155,206,255]),1,1),['#639bce']);
  assert.equal(nameColor('#000080'),'Midnight blue');
});
