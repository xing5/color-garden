// An illustrative toy-paint model, not a prediction for specific real pigments.
// Secondary paints contain equal parts of their two base pigments. This lets
// equivalent recipes work while keeping equal-size scoops meaningful.
const PaintLab = (() => {
  'use strict';
  const palette = ['red', 'yellow', 'blue', 'orange', 'green', 'purple', 'white', 'black'];
  const pigmentUnits = {
    red: [2,0,0,0,0], yellow: [0,2,0,0,0], blue: [0,0,2,0,0],
    orange: [1,1,0,0,0], green: [0,1,1,0,0], purple: [1,0,1,0,0],
    white: [0,0,0,2,0], black: [0,0,0,0,2]
  };
  const anchors = {
    white: [255,253,242], black: [48,57,62],
    red: [233,98,85], yellow: [242,205,82], blue: [74,139,200],
    orange: [238,152,78], green: [118,168,95], purple: [147,109,189],
    brown: [138,107,78]
  };
  const registeredNames = new Map();
  const clamp = (n, min=0, max=1) => Math.min(max, Math.max(min, n));
  const lerp = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
  const gcd = (a,b) => b ? gcd(b,a%b) : a;
  const keyForUnits = units => {
    const divisor = units.reduce((a,b)=>gcd(a,b),0) || 1;
    return units.map(n=>n/divisor).join(':');
  };
  function unitsFor(picks) {
    if (!Array.isArray(picks) || !picks.length) throw new TypeError('Choose at least one paint.');
    const units=[0,0,0,0,0];
    picks.forEach(id=>{
      if (!Object.hasOwn(pigmentUnits,id)) throw new TypeError(`Unknown paint: ${String(id)}`);
      pigmentUnits[id].forEach((amount,i)=>units[i]+=amount);
    });
    return units;
  }
  // Trilinear interpolation in a calibrated RYB pigment cube. RGB values are
  // display anchors only; mixing amounts are accumulated in pigment space.
  function pigmentRgb(r,y,b) {
    const greatest=Math.max(r,y,b);
    if (!greatest) return [...anchors.white];
    r/=greatest; y/=greatest; b/=greatest;
    const noBlue=lerp(lerp(anchors.white,anchors.red,r),lerp(anchors.yellow,anchors.orange,r),y);
    const withBlue=lerp(lerp(anchors.blue,anchors.purple,r),lerp(anchors.green,anchors.brown,r),y);
    return lerp(noBlue,withBlue,b);
  }
  function rgbFor(units) {
    const [r,y,b,w,k]=units, pigment=r+y+b;
    if (!pigment) return lerp(anchors.white,anchors.black,k/(w+k));
    let rgb=pigmentRgb(r,y,b);
    // White makes a tint; black makes a shade. Their strengths are deliberately
    // gentle and predictable for the game, rather than pigment-specific claims.
    const tint=1-Math.pow(1-w/(pigment+w),1.25);
    rgb=lerp(rgb,anchors.white,tint);
    const shade=1-Math.pow(1-k/(pigment+w+k),.85);
    return lerp(rgb,anchors.black,shade);
  }
  const hexFor = rgb => '#'+rgb.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
  const rgbForHex = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  function linearChannel(v) { v/=255; return v<=.04045 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); }
  function luminance(rgb) { const [r,g,b]=rgb.map(linearChannel); return .2126*r+.7152*g+.0722*b; }
  function oklab(rgb) {
    const [r,g,b]=rgb.map(linearChannel);
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
    const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
    const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*m-.0040720468*s,
      1.9779984951*l-2.428592205*m+.4505937099*s,
      .0259040371*l+.7827717662*m-.808675766*s];
  }
  function distance(a,b) {
    const aa=oklab(rgbForHex(a.hex)), bb=oklab(rgbForHex(b.hex));
    return Math.hypot(...aa.map((v,i)=>v-bb[i]));
  }
  function genericName(units) {
    let [r,y,b,w,k]=units;
    const pigment=r+y+b, total=pigment+w+k;
    if (!pigment) {
      if (!k) return 'white';
      if (!w) return 'black';
      return k/total<.4?'light gray':k/total>.6?'dark gray':'gray';
    }
    const smallest=Math.min(r,y,b), greatest=Math.max(r,y,b);
    let family;
    if (smallest/greatest>=.5) family='brown';
    else {
      r-=smallest; y-=smallest; b-=smallest;
      if (!y&&!b) family='red';
      else if (!r&&!b) family='yellow';
      else if (!r&&!y) family='blue';
      else if (!b) family=r/y>1.3?'red-orange':y/r>1.3?'golden orange':'orange';
      else if (!r) family=y/b>1.3?'yellow-green':b/y>1.3?'teal':'green';
      else family=r/b>1.3?'berry purple':b/r>1.3?'blue violet':'purple';
      if (smallest && family!=='brown') family='muted '+family;
    }
    if (k/total>=.19) return 'deep '+family;
    if (w/total>=.18) {
      const tints={red:'pink',yellow:'butter yellow',blue:'sky blue',orange:'peach',green:'mint',purple:'lavender',brown:'sand'};
      return tints[family] || 'soft '+family;
    }
    return family;
  }
  function swatch(units,key,name) {
    const rgb=rgbFor(units);
    return {
      key, name, hex:hexFor(rgb),
      // ink is for headings on light paper; face is for eyes on the paint blob.
      ink:hexFor(lerp(rgb,[36,57,49],.65)),
      face:luminance(rgb)<.24?'#fff9e8':'#344f40',
      units:[...units]
    };
  }
  function mix(picks) {
    const units=unitsFor(picks), key=keyForUnits(units);
    return swatch(units,key,registeredNames.get(key)||genericName(units));
  }
  function registerRecipe(name,picks) {
    if (typeof name!=='string' || !name.trim()) throw new TypeError('A color needs a name.');
    const units=unitsFor(picks),key=keyForUnits(units);
    registeredNames.set(key,name.trim());
    return swatch(units,key,name.trim());
  }
  function matches(actual,target) {
    if (!actual || !target) return false;
    if (actual.key===target.key) return true;
    // A very small visual tolerance avoids requiring an invisible distinction
    // between nearly identical shades. It is not a real-paint accuracy claim.
    return distance(actual,target)<=.017;
  }
  const colors={};
  palette.forEach(id=>{
    registeredNames.set(keyForUnits(pigmentUnits[id]),id);
    colors[id]=mix([id]);
  });
  return {palette:[...palette],colors,mix,matches,registerRecipe,distance,oklab,rgbForHex,hexFor,rgbFor,luminance,genericName};
})();

 const levels = {
  explorer:{name:'Color explorer',scoops:2,description:'8 paints · New color combinations'},
  wizard:{name:'Color wizard',scoops:3,description:'8 paints · Ratios, tints, and secret recipes'},
  master:{name:'Mix master',scoops:4,description:'8 paints · Tricky ratios, tints, and darker shades'}
 };
 const recipeData = {
  explorer:[
   ['teal',['blue','green'],'Bring blue and green together.'],
   ['lime',['yellow','green'],'Give green a sunny yellow glow.'],
   ['red-orange',['red','orange'],'Make orange lean toward red.'],
   ['violet',['blue','purple'],'Give purple a little more blue.'],
   ['peach',['orange','white'],'Soften a warm orange with white.'],
   ['lavender',['purple','white'],'Make purple lighter with white.']
  ],
  wizard:[
   ['ocean teal',['blue','blue','yellow'],'Make green with more blue than yellow.'],
   ['leaf green',['yellow','yellow','blue'],'Make green with more yellow than blue.'],
   ['sunset orange',['red','red','yellow'],'Make orange with more red than yellow.'],
   ['golden orange',['red','yellow','yellow'],'Make orange with more yellow than red.'],
   ['berry purple',['red','red','blue'],'Make purple with more red than blue.'],
   ['blue violet',['red','blue','blue'],'Make purple with more blue than red.'],
   ['warm peach',['red','yellow','white'],'Start with orange, then soften it with white.'],
   ['mint',['yellow','blue','white'],'Start with green, then soften it with white.'],
   ['lilac',['red','blue','white'],'Start with purple, then soften it with white.']
  ],
  master:[
   ['coral',['red','red','yellow','white'],'Make a red-rich orange, then soften it with white.'],
   ['apricot',['red','yellow','yellow','white'],'Make a yellow-rich orange, then soften it with white.'],
   ['pistachio',['yellow','yellow','blue','white'],'Make a yellow-rich green, then soften it with white.'],
   ['seafoam',['yellow','blue','blue','white'],'Make a blue-rich green, then soften it with white.'],
   ['orchid',['red','red','blue','white'],'Make a red-rich purple, then soften it with white.'],
   ['periwinkle',['red','blue','blue','white'],'Make a blue-rich purple, then soften it with white.'],
   ['midnight blue',['blue','blue','blue','black'],'Darken lots of blue with just a little black.'],
   ['forest green',['green','green','green','black'],'Darken lots of green with just a little black.'],
   ['cinnamon',['orange','orange','orange','black'],'Darken lots of orange with just a little black.']
  ]
 };
 const recipes = Object.fromEntries(Object.entries(recipeData).map(([level,rows])=>[level,rows.map(([name,picks,hint])=>({...PaintLab.registerRecipe(name,picks),picks,hint,level}))]));
