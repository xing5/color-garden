// Amounts use eighths of one scoop. Preserve the old pigment cube for the eight
// originals. A flower stores its proportions, never the weight of the whole bowl.
const {palette, colors, rgbForHex:rgb, hexFor:hex, oklab, luminance} = PaintLab;
const upper = text=>text.charAt(0).toUpperCase()+text.slice(1);
const distance = (x,y)=>PaintLab.distance({hex:x},{hex:y});
const faceInk = color=>luminance(rgb(color))<.245?'#fffceb':'#263e3f';
const bright = [
  ['Cherry','#ff0000'],['Lemon','#ffff00'],['Neon green','#00ff00'],['Aqua','#00ffff'],
  ['Indigo','#0000ff'],['Fuchsia','#ff00ff'],['Snow','#ffffff'],['Ink','#000000']
];
const paints = new Map();
palette.forEach(id=>{
  const c=colors[id];
  paints.set(id,{id,name:upper(c.name),hex:c.hex,parts:[...c.units.map(v=>v/2),0,0,0,0]});
});
function colorful(id,name,color){
  return {id,hex:color,name,parts:[0,0,0,0,0,...rgb(color),1]};
}
bright.forEach(([name,c],i)=>paints.set('b'+i,colorful('b'+i,name,c)));
const namesByHex=new Map(Array.from(paints.values(),p=>[p.hex,p.name]));
for(const row of Object.values(recipes).flat())namesByHex.set(row.hex,upper(row.name));
function nameColor(color){
  if(namesByHex.has(color))return namesByHex.get(color);
  const [r,g,b]=rgb(color),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,m=(hi+lo)/2;
  if(hi<29)return 'Ink';
  if(lo>243)return 'Snow';
  if(d<Math.max(15,.14*m))return m<72?'Charcoal':m<135?'Gray':m<189?'Silver':'Pearl';
  const h=((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360;
  if(h<15||h>=346)return m<83?'Wine red':m>160?(h>4&&h<15?'Coral':'Pink'):d<65?'Rosewood':'Red';
  if(h<43)return m<119?'Brown':d<79?'Sand':m>169?'Peach':'Orange';
  if(h<71)return m<105?'Olive':m>187?'Butter yellow':'Yellow';
  if(h<93)return m<90?'Olive green':'Lime';
  if(h<158)return m>166?'Mint':m<91?'Forest green':'Green';
  if(h<192)return m>194?'Seafoam':hi<177?'Teal':'Turquoise';
  if(h<249)return m<81?'Midnight blue':m>152?'Sky blue':'Blue';
  if(h<288)return m>171?'Lavender':m<90?'Plum':'Purple';
  return m>169?'Pink':m<100?'Berry':h>319?'Hot pink':'Magenta';
}
function paintById(id){
  if(paints.has(id))return paints.get(id);
  if(/^x[0-9a-f]{6}$/.test(id)){
    const c='#'+id.slice(1);
    return colorful(id,nameColor(c),c);
  }
  return undefined;
}
function rainbowColor(fraction){
  const t=Math.max(0,Math.min(1,fraction))*6,i=Math.min(5,Math.floor(t)),x=Math.round((t-i)*255);
  return hex([[255,x,0],[255-x,255,0],[0,255,x],[0,255-x,255],[x,0,255],[255,0,255-x]][i]);
}
function sumsFor(list){
  const sums=Array(9).fill(0);
  for(const [id,units] of list){
    const p=paintById(id);
    for(let i=0;i<9;i++)sums[i]+=p.parts[i]*units;
  }
  return sums;
}
function mixSums(sums){
  const standard=sums.slice(0,5),mass=standard.reduce((a,b)=>a+b,0),vivid=sums[8],total=mass+vivid;
  if(!total)return null;
  const basic=mass?PaintLab.rgbFor(standard):[0,0,0];
  const channels=basic.map((v,i)=>(v*mass+sums[5+i])/total);
  const color=hex(channels);
  const label=namesByHex.get(color)||(vivid?nameColor(color):upper(PaintLab.genericName(standard)));
  return {hex:color,name:label,parts:sums.map(n=>n/total)};
}
function mixList(list){
  const result=mixSums(sumsFor(list));
  if(result&&list.every(a=>a[0]===list[0][0])){
    const paint=paintById(list[0][0]);
    result.name=paint.name;result.hex=paint.hex;
  }
  return result;
}
function groups(list){
  const seen=new Map();
  for(const [id,size] of list){
    const key=id+'-'+size;
    if(!seen.has(key))seen.set(key,{id,size,count:0,paint:paintById(id)});
    seen.get(key).count++;
  }
  return Array.from(seen.values());
}
function spokenRecipe(list){
  return groups(list).map(({paint,size,count})=>{
    const noun=size===1?'drop':'scoop';
    return count+' '+noun+(count===1?'':'s')+' of '+paint.name;
  }).join(' and ');
}
const sameRecipe=(a,b)=>!!a&&!!b&&a.length===b.length&&a.every(([id,size],i)=>id===b[i][0]&&size===b[i][1]);
const validRecipe=list=>Array.isArray(list)&&list.every(v=>Array.isArray(v)&&v.length===2&&typeof v[0]==='string'&&!!paintById(v[0])&&[1,8].includes(v[1]));
const photoTolerance=.063;
function photoSuggestion(list,target){
  // Score one move in the actual bowl, including tiny changes, in OKLab.
  const sums=sumsFor(list),before=list.length?distance(mixSums(sums).hex,target):Infinity;
  const options=[];
  for(const p of paints.values()){
    for(const size of (list.length?[8,1]:[8])){
      const color=mixSums(sums.map((v,i)=>v+p.parts[i]*size)).hex;
      const d=distance(color,target);
      options.push({id:p.id,name:p.name,size,d,rank:d+(palette.includes(p.id)?0:.007)});
    }
  }
  return options.filter(item=>item.d<before-.0003).sort((a,b)=>a.rank-b.rank)[0];
}
