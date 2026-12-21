// Reduce the picture to a small weighted histogram, cluster in perceptual
// space, then choose real representative samples. Never store the image.
function themeColors(pixels,width,height,limit=6){
  const bins=new Map();
  const step=Math.max(1,Math.floor(Math.sqrt(width*height/43000)));
  for(let y=Math.floor(step/2);y<height;y+=step)for(let x=Math.floor(step/2);x<width;x+=step){
    const i=(y*width+x)*4;
    if(pixels[i+3]<90)continue;
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
    const k=((r>>3)<<10)+((g>>3)<<5)+(b>>3);
    const bin=bins.get(k)||{n:0,r:0,g:0,b:0,sample:[r,g,b]};
    bin.n++;bin.r+=r;bin.g+=g;bin.b+=b;bins.set(k,bin);
  }
  if(!bins.size)return [];
  const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
  const points=[...bins.values()].map(b=>({n:b.n,lab:oklab([b.r/b.n,b.g/b.n,b.b/b.n]),sample:b.sample})).sort((a,b)=>b.n-a.n);
  const total=points.reduce((n,p)=>n+p.n,0);
  const centers=[points[0].lab];
  const maxBuckets=Math.min(limit+3,points.length);
  while(centers.length<maxBuckets){
    let best=null,bestScore=0;
    for(const p of points){
      let nearest=Infinity;
      for(const c of centers)nearest=Math.min(nearest,sq(p.lab,c));
      if(nearest<.046**2)continue;
      const score=nearest*Math.pow(p.n,.48);
      if(score>bestScore){bestScore=score;best=p}
    }
    if(!best)break;
    centers.push(best.lab);
  }
  let batches;
  for(let iteration=0;iteration<9;iteration++){
    batches=centers.map(()=>({n:0,lab:[0,0,0],members:[]}));
    for(const p of points){
      let j=0,d=Infinity;
      for(let i=0;i<centers.length;i++){
        const dist=sq(centers[i],p.lab);
        if(dist<d){j=i;d=dist}
      }
      const g=batches[j];g.n+=p.n;g.members.push(p);
      for(let k=0;k<3;k++)g.lab[k]+=p.lab[k]*p.n;
    }
    let moved=0;
    batches.forEach((g,i)=>{
      if(!g.n)return;
      g.lab=g.lab.map(v=>v/g.n);
      moved+=sq(centers[i],g.lab);centers[i]=g.lab;
    });
    if(moved<.0000003)break;
  }
  const choices=[];
  for(const batch of batches.filter(g=>g.n>total*.008).sort((a,b)=>b.n-a.n)){
    let rep=null,metric=Infinity;
    for(const p of batch.members){
      const cost=sq(batch.lab,p.lab)+.00017/(1+p.n);
      if(cost<metric){rep=p;metric=cost}
    }
    if(!rep||choices.some(other=>sq(other.lab,rep.lab)<.073**2))continue;
    choices.push(rep);
    if(choices.length===limit)break;
  }
  return (choices.length?choices:[points[0]]).map(c=>hex(c.sample));
}
function readPixel(canvas,x,y){
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const px=Math.max(0,Math.min(canvas.width-1,Math.floor(x*canvas.width)));
  const py=Math.max(0,Math.min(canvas.height-1,Math.floor(y*canvas.height)));
  const w=Math.min(canvas.width,5),h=Math.min(canvas.height,5);
  const block=ctx.getImageData(Math.min(canvas.width-w,Math.max(0,px-2)),Math.min(canvas.height-h,Math.max(0,py-2)),w,h).data;
  const samples=[];
  for(let i=0;i<block.length;i+=4)if(block[i+3]>85)samples.push([block[i],block[i+1],block[i+2]]);
  if(!samples.length)return null;
  const center=ctx.getImageData(px,py,1,1).data;
  if(center[3]>85&&samples.some(c=>Math.hypot(c[0]-center[0],c[1]-center[1],c[2]-center[2])>80))return hex(Array.from(center.slice(0,3)));
  return hex([0,1,2].map(i=>samples.map(c=>c[i]).sort((a,b)=>a-b)[Math.floor(samples.length/2)]));
}
// Build a small catalog once, on the first hint. Favor the original paint
// friends for familiar colors. One scoop plus a drop often suffices.
let quickRecipes;
function familiarRecipes(){
  if(quickRecipes)return quickRecipes;
  const unique=new Map();
  function remember(list,extra=0){
    const c=mixList(list).hex;
    const cost=list.length+.55*groups(list).length+extra;
    if(unique.has(c)&&unique.get(c).cost<=cost)return;
    unique.set(c,{list,lab:oklab(rgb(c)),cost});
  }
  const moves=[8,1].flatMap(size=>palette.map(id=>[id,size]));
  function add(list,first){
    if(list.length)remember(list);
    if(list.length===4)return;
    for(let i=first;i<(list.length?moves.length:palette.length);i++)add([...list,moves[i]],i);
  }
  add([],0);
  // Small changes near black can be quite far apart perceptually. A drop
  // of a softer paint in Ink gives a dark shade with only a few taps.
  for(let n=1;n<=6;n++){
    const ink=Array.from({length:n},()=>['b7',8]);
    for(const color of [...palette,...bright.slice(0,7).map((_,i)=>'b'+i)])remember([...ink,[color,1]],1.5);
  }
  quickRecipes=Array.from(unique.values());
  return quickRecipes;
}
// Use two adjacent full-strength paints plus Snow and Ink to reach vivid
// colors beyond the original pigment range.
function photoRecipe(target){
  const [r,g,b]=rgb(target);
  const lab=oklab([r,g,b]);
  const order=[0,1,2].sort((i,j)=>[r,g,b][j]-[r,g,b][i]);
  const hi=[r,g,b][order[0]],mid=[r,g,b][order[1]],lo=[r,g,b][order[2]];
  const first=['b0','b2','b4'][order[0]],second=['b3','b5','b1'][order[2]];
  const channels=[first,second,'b6','b7'],amounts=[hi-mid,mid-lo,lo,255-hi];
  let best=null;
  for(const row of familiarRecipes()){
    const a=row.lab;
    const d2=(a[0]-lab[0])**2+(a[1]-lab[1])**2+(a[2]-lab[2])**2;
    if(d2>photoTolerance**2)continue;
    const d=Math.sqrt(d2),score=d*80+row.cost;
    if(!best||score<best.score)best={list:row.list,d,score};
  }
  // The last, exact denominator is a fallback for unusual near-black pixels.
  for(let attempt=1;attempt<=65;attempt++){
    if(attempt===65&&best)break;
    const n=attempt===65?255:attempt;
    const raw=amounts.map(v=>v*n/255);
    const counts=raw.map(Math.floor),remainders=raw.map((v,i)=>({i,r:v-counts[i]})).sort((a,b)=>b.r-a.r);
    const carry=n-counts.reduce((a,b)=>a+b,0);
    for(let i=0;i<carry;i++)counts[remainders[i].i]++;
    const list=[];
    counts.forEach((a,i)=>{
      for(let x=0;x<Math.floor(a/8);x++)list.push([channels[i],8]);
      for(let x=0;x<a%8;x++)list.push([channels[i],1]);
    });
    const candidate=mixList(list),d=distance(target,candidate.hex);
    const score=d*80+list.length+groups(list).length*.55+1.5;
    if(d<=photoTolerance&&(!best||score<best.score))best={list,d,score};
  }
  if(best.list.every(([,s])=>s===1))best.list=best.list.map(([id])=>[id,8]);
  return best.list;
}
