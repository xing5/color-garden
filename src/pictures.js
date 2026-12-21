// Each region is a closed, named shape. Large sections double as tap targets.
// Details (expressions and texture) have no hit area and never block a tap.
const pictures=[];
const artPaper='#fffefa',artInk='#304648';
const artColors={sky:'#bce8f5',navy:'#536199',sun:'#ffcf57',gold:'#ffb342',coral:'#f47964',mint:'#88d6b7',grass:'#9ed36f',leaf:'#58a976',cream:'#fff0bb',wood:'#d48c61',purple:'#a58be2',blue:'#65ace4',pink:'#f79ab4',teal:'#45b6bc'};
const {sky,navy,sun:yellow,gold,coral,mint,grass,leaf,cream,wood,purple,blue,pink,teal}=artColors;
function picture(key,title,draw){
  const parts=[],details=[];
  const path=(d,attr='')=>shape(d,'inherit',attr);
  const ellipse=(x,y,w,h)=>oval(x,y,w,h,'inherit');
  const circle=(x,y,r)=>dot(x,y,r,'inherit');
  const box=(x,y,w,h,r)=>rect(x,y,w,h,r,'inherit');
  const add=(name,color,markup)=>parts.push({name,color,markup});
  const detail=(markup,onPart='')=>{
    const region=parts.findIndex(p=>p.name===onPart);
    if(onPart&&region<0)throw new Error('Missing part '+onPart);
    details.push({markup:region<0?markup:markup.replaceAll(artInk,'currentColor'),region});
  };
  const sparkle=(x,y,s)=>group(x,y,s,path('M0-30 9-9 31-6 15 10 20 32 0 21-20 32-15 10-31-6-9-9Z'));
  const puff=(x,y,s=1)=>group(x,y,s,path('M-54 19C-84 19-88-20-60-25Q-45-59-15-40C4-82 61-61 58-23C92-25 93 19 56 19Z'));
  const happy=(x,y,s=1,m=0,onPart=parts.at(-1).name)=>detail(face(x,y,s,artInk,m),onPart);
  const flecks=(x,y,r)=>detail(oval(x-r*.3,y-r*.34,r*.23,r*.15,'#ffffffa8','transform="rotate(-30 '+x+' '+y+')"'));
  function daisy(x,y,s=1,color=yellow,label='Daisy'){
    add(label+' petals',color,group(x,y,s,path('M-16-23C-31-56 26-59 17-23C45-51 63-3 28-3C69 11 34 49 15 22C26 64-29 57-16 23C-49 50-66 3-30-4C-67-10-41-52-16-23Z')));
    add(label+' center',cream,circle(x,y,20*s));
  }
  draw({add,detail,path,ellipse,circle,box,sparkle,puff,happy,flecks,daisy});
  pictures.push({key,title,parts,details});
}
picture('butterfly','Butterfly',({add,detail,path,circle,ellipse,happy,daisy,flecks})=>{
  add('Sky','#cceef5',boxBg());
  add('Grass',grass,path('M-8 394Q108 342 305 398T608 385V490H-8Z'));
  add('Left lower wing',pink,path('M296 248C189 180 65 268 116 362C168 446 280 367 296 292Z'));
  add('Right lower wing',pink,path('M304 248C411 180 535 268 484 362C432 446 320 367 304 292Z'));
  add('Left upper wing',purple,path('M283 226C235 60 62 10 44 128C28 250 155 298 279 259Z'));
  add('Right upper wing',purple,path('M317 226C365 60 538 10 556 128C572 250 445 298 321 259Z'));
  add('Left big spot',yellow,ellipse(127,149,43,47));add('Right big spot',yellow,ellipse(473,149,43,47));
  add('Left little spot',cream,circle(201,218,26));add('Right little spot',cream,circle(399,218,26));
  add('Left lower spot',mint,ellipse(184,324,36,29));add('Right lower spot',mint,ellipse(416,324,36,29));
  add('Body',gold,ellipse(300,270,34,104));
  add('Head',yellow,circle(300,158,51));
  add('Left feeler',coral,circle(245,60,20));add('Right feeler',coral,circle(355,60,20));
  detail(line('M281 111Q271 78 253 74M319 111Q329 78 347 74M269 238Q300 250 331 238M267 277Q300 289 333 277M271 316Q300 330 329 316',artInk,6));
  happy(300,156,1.65,1,'Head');
  daisy(66,403,.95,coral,'Left flower');daisy(536,403,.95,yellow,'Right flower');
  detail(line('M66 450V480M536 450V480M255 458l-6-18m6 18 11-12m71 3-5-16m5 16 7-8',artInk,6));
  flecks(127,149,43);flecks(473,149,43);
});
function boxBg(){return '<rect x="-5" y="-5" width="610" height="490" stroke="none"/>'}
picture('dino','Little dinosaur',({add,detail,path,ellipse,circle,puff,happy,flecks})=>{
  add('Sky','#c1ecf5',boxBg());add('Sun',yellow,circle(503,78,45));
  add('Cloud','#fff9e7',puff(310,88,.89));
  add('Far mountain','#a5c3df',path('M170 365 385 142Q396 132 407 146L610 354V427H167Z'));
  add('Mountain snow','#fffbf3',path('M338 190 385 142Q396 132 407 146L454 194Q431 217 403 193Q372 213 338 190Z'));
  add('Field','#aed778',path('M-9 373Q136 328 328 375T610 361V490H-9Z'));
  add('Far feet',leaf,path('M117 312H361L355 412Q350 429 333 429H285Q270 429 272 407L278 360H211L196 418Q190 430 177 430H123Q108 427 113 402Z'));
  add('Back spikes',gold,path('M196 251Q212 164 242 206Q253 142 290 189Q320 151 336 214Q373 184 377 247L266 292Z'));
  add('Dinosaur',mint,path('M95 175C30 162 28 94 86 89C84 24 197 24 209 81Q221 111 202 149L194 225C247 168 329 190 367 235C407 282 418 321 526 255Q558 236 555 268Q529 384 381 368L380 420Q379 442 361 442H325Q306 440 309 424L313 383Q241 389 210 366L207 424Q204 442 188 442H149Q130 440 137 420L141 353Q93 315 100 248Z'));
  add('Tummy','#f7df85',path('M96 175Q118 186 145 177C127 257 148 310 210 366L207 378Q156 382 139 354Q90 310 100 248Z'));
  add('Big spot',leaf,circle(263,246,27));add('Little spot',leaf,circle(328,283,21));
  add('Egg',cream,path('M463 399Q460 358 504 344Q542 344 558 393C572 475 455 464 463 399Z'));
  add('Egg spots',coral,circle(498,393,17)+circle(531,421,13));
  detail(dot(85,114,5,artInk)+oval(153,92,8,11,artInk)+dot(155,88,2.6,'#fff')+
    oval(165,127,15,8,'#f38f81')+line('M91 138Q109 155 134 130M164 441v-12M183 441v-12M335 441v-12M355 441v-12',artInk,6),'Dinosaur');
  detail(line('M38 395l-5-24M38 395l13-14',artInk,6),'Field');
  flecks(503,78,45);
});
picture('rocket','Moon rocket',({add,detail,path,ellipse,circle,sparkle,happy,flecks})=>{
  add('Space',navy,boxBg());
  add('Moon',cream,circle(505,102,64));add('Moon craters','#ebc885',circle(480,83,15)+circle(525,121,19));
  add('Star at top',yellow,sparkle(104,89,1.07));add('Star on the left',gold,sparkle(71,284,.87));
  add('Star on the right',yellow,sparkle(504,336,1.15));
  function rocket(name,color,markup){add(name,color,group(292,225,1,markup,20))}
  rocket('Fire',gold,path('M-53 107Q-66 165 0 238Q66 165 53 107Z'));
  rocket('Inner flame',yellow,path('M-25 108Q-33 156 0 195Q33 156 25 108Z'));
  rocket('Left fin',coral,path('M-54 7Q-156 49-123 157Q-91 122-37 102Z'));
  rocket('Right fin',coral,path('M54 7Q156 49 123 157Q91 122 37 102Z'));
  rocket('Rocket',artPaper,path('M0-208Q-129-121-60 95H60Q129-121 0-208Z'));
  rocket('Rocket nose','#fe765c',path('M0-208Q-42-179-63-126Q0-104 63-126Q42-179 0-208Z'));
  rocket('Exhaust',teal,path('M-59 95H59L51 126H-51Z'));
  rocket('Window frame',gold,circle(0,-37,57));rocket('Window','#82d9ec',circle(0,-37,41));
  detail(group(292,225,1,face(0,-34,1.35,artInk,1),20),'Window');
  detail(group(292,225,1,line('M-69 66H69',artInk,6),20),'Rocket');
  add('Planet',purple,circle(128,394,51));
  add('Planet ring',pink,group(128,394,1,path('M-49-14C-101-12-114 18 0 18C114 18 101-12 49-14L51-4C82-1 63 4 0 4C-63 4-82-1-51-4Z'),-18));
  detail(group(202,121,1,glint(0,0,.81,'#ffda79'))+glint(480,205,.9,'#ffda79')+
    dot(565,239,5,'#ffda79')+dot(429,394,6,'#ffda79')+dot(65,186,5,'#ffda79')+dot(176,37,6,'#ffda79'));
  flecks(128,394,48);
});
picture('whale','Happy whale',({add,detail,path,ellipse,circle,puff,happy,flecks})=>{
  add('Sky','#d1f3f6',boxBg());add('Sun',yellow,circle(497,85,48));add('Cloud','#fff8ed',puff(102,80,.8));
  add('Ocean',blue,path('M-8 246Q69 204 147 246T306 246T465 246T623 246V490H-8Z'));
  add('Water spout',teal,path('M203 185C204 116 142 135 157 85C179 46 214 87 218 122C231 37 295 38 294 81Q294 106 267 110Q235 116 229 184Z'));
  add('Water droplets',teal,ellipse(147,136,11,17)+ellipse(307,124,14,20));
  add('Whale','#8391df',path('M67 276C69 123 265 102 348 210C383 260 411 276 461 234Q411 216 408 150Q484 147 504 195Q529 145 581 150Q584 218 520 248C511 356 400 403 270 397C164 404 64 366 67 276Z'));
  add('Whale tummy','#f6e0ec',path('M79 323Q257 368 455 315Q395 399 270 397Q116 402 79 323Z'));
  add('Fin','#6180c9',path('M290 274Q288 346 389 337Q367 276 290 274Z'));
  detail(oval(162,245,10,13,artInk)+dot(164,241,3,'#fff')+oval(168,275,20,10,'#f9939a')+line('M79 275Q105 305 136 274',artInk,5),'Whale');
  detail(line('M213 344l11 51M262 346l11 50M313 342l11 50',artInk,5),'Whale tummy');
  add('Near waves','#5bc6cf',path('M-5 393Q30 433 85 393Q142 446 209 393Q266 446 334 393Q397 446 462 393Q524 446 610 393V490H-5Z'));
  add('Fish tail',gold,path('M88 412 39 382 39 443Z'));
  add('Fish','#fe9073',ellipse(117,412,45,27));detail(dot(138,407,4,artInk),'Fish');
  add('Bubbles','#e9fffb',circle(525,353,21)+circle(569,304,14));
  flecks(525,353,21);flecks(569,304,14);
});
picture('house','Rainbow house',({add,detail,path,ellipse,circle,box,puff,happy})=>{
  add('Sky',sky,boxBg());
  for(const [i,color] of [coral,yellow,mint,purple].entries()){
    const rad=183-29*i,x=282-rad,z=282+rad;
    add(['Red arc','Golden arc','Green arc','Purple arc'][i],color,path(`M${x} 215A${rad} ${rad} 0 0 1 ${z} 215H${z-29}A${rad-29} ${rad-29} 0 0 0 ${x+29} 215Z`));
  }
  add('Cloud','#fffdf3',puff(116,193,1.08));
  add('Lawn',grass,path('M-10 312Q232 248 610 304V490H-10Z'));
  add('Tree trunk',wood,box(479,245,32,135,9));add('Tree top',leaf,path('M459 276C384 260 409 183 441 172C444 89 554 77 553 176C617 224 557 307 515 268Q497 286 459 276Z'));
  add('Fruit',coral,circle(450,216,15)+circle(512,168,16)+circle(532,237,15));
  add('Cottage',cream,box(133,254,259,146,4));add('Chimney',wood,box(324,147,43,87,2));
  add('Roof',coral,path('M93 260 250 129Q262 120 274 129L431 260Q443 275 423 275H103Q82 275 93 260Z'));
  add('Attic window',blue,circle(262,214,32));
  add('Door',teal,path('M221 399V341A41 41 0 1 1 303 341V399Z'));
  add('Front path',wood,path('M221 400H303L366 486H144Z'));
  add('Left window','#a0e1ed',box(155,303,46,57,6));add('Right window','#a0e1ed',box(324,303,46,57,6));
  detail(line('M155 331h46m-23-28v57M324 331h46m-23-28v57',artInk,4.5)+dot(284,361,5,artInk));
  happy(262,211,1,0,'Attic window');
  add('Bush',mint,path('M-10 350Q16 298 57 321Q103 281 114 344Q153 317 161 375Q157 404 124 408H-10Z'));
  add('Stone path',cream,ellipse(263,450,42,15)+ellipse(262,414,27,9));
});
picture('train','Choo choo train',({add,detail,path,ellipse,circle,box,puff,happy,flecks})=>{
  add('Sky','#bde6f1',boxBg());add('Sun',yellow,circle(90,77,46));happy(90,78,1.3,0);
  add('Cloud',artPaper,puff(270,81,1));
  add('Hills','#a2d391',path('M-8 292Q120 141 226 248T453 241T617 256V485H-8Z'));
  add('Grass',grass,path('M-8 360Q84 321 285 353T610 339V488H-8Z'));
  add('Smoke',artPaper,circle(453,106,23)+circle(409,62,30));
  add('Carriage',purple,box(27,199,177,164,17));
  add('Carriage roof',pink,box(16,177,199,34,13));
  add('Big window',sky,box(48,231,135,77,12));
  add('Cabin',coral,box(234,132,140,223,9));
  add('Engine roof',gold,box(216,121,174,35,12));
  add('Window','#aceafb',box(259,176,90,78,12));
  add('Bear ears',wood,circle(278,201,15)+circle(327,201,15));
  add('Bear',cream,ellipse(302,225,33,28));happy(302,225,1,1);
  add('Chimney',navy,path('M453 244 437 160H519L503 244Z'));
  add('Chimney top',coral,box(427,150,102,32,10));
  add('Engine',teal,box(374,240,168,116,21));
  add('Light',yellow,ellipse(544,294,23,32));
  add('Bumper',coral,path('M509 364H553L582 410H499Z'));
  add('Base',gold,box(25,342,522,39,8));add('Rails',wood,box(-10,415,620,24,4));
  for(const [i,x] of [68,162,300,412,492].entries()){
    const r=i===2?57:36,y=415-r;
    add('Wheel '+(i+1),navy,circle(x,y,r));add('Hub '+(i+1),i===2?coral:cream,circle(x,y,r*.53));
  }
  detail(line('M114 233v73M405 262v54M425 262v54M445 262v54',artInk,5));
  flecks(544,294,22);
});
picture('balloon','Up in the sky',({add,detail,path,ellipse,circle,box,puff,happy})=>{
  add('Sky','#c2f0f4',boxBg());
  add('Morning sun',gold,circle(82,83,46));happy(82,83,1.23,2);
  add('Right cloud',artPaper,puff(507,165,.97));add('Left cloud',artPaper,puff(95,289,1.1));
  add('Far hills',mint,path('M-10 434Q144 303 313 420T620 358V490H-10Z'));
  add('Near hills',leaf,path('M-10 470Q148 391 278 454Q434 368 610 421V489H-10Z'));
  add('Balloon',coral,path('M253 308C235 259 135 235 135 133C135-28 465-28 465 133C465 235 365 259 347 308Z'));
  add('Wide stripe',yellow,path('M255 308C243 237 198 222 198 133Q198 15 300 14Q402 15 402 133C402 222 357 237 345 308Z'));
  add('Center stripe',pink,path('M281 308C280 247 265 225 265 133Q265 14 300 14Q335 14 335 133C335 225 320 247 319 308Z'));
  add('Balloon band',gold,box(242,293,116,34,13));
  add('Basket',wood,path('M231 379H369L356 446H244Z'));add('Basket rim',cream,box(222,362,156,31,9));
  detail(line('M255 327 247 362M345 327 353 362M279 395V443M321 395V443M242 418H358',artInk,5));
  happy(300,156,3.4,1,'Center stripe');
  add('Bird',purple,ellipse(493,298,40,29));add('Bird wing',pink,ellipse(517,307,24,15));
  add('Beak',gold,path('M456 282 419 302 457 316Z'));detail(dot(476,291,4,artInk),'Bird');
});
picture('cake','Berry cake',({add,detail,path,ellipse,circle,box,sparkle,happy})=>{
  add('Backdrop','#f7e1f5',boxBg());
  add('Table',sky,box(-8,337,620,160,1));
  add('Plate',mint,ellipse(300,408,223,49));add('Plate center',cream,ellipse(300,401,183,30));
  add('Cupcake cup',teal,path('M136 247H464L426 406Q300 444 174 406Z'));
  add('Left stripe',sky,path('M172 269H213L238 420L198 412Z'));add('Right stripe',sky,path('M428 269H387L362 420L402 412Z'));
  add('Cake',wood,ellipse(300,241,166,61));
  add('Bottom frosting',pink,path('M151 207C88 139 249 123 295 127C528 118 501 267 406 233C373 287 303 257 285 231C233 302 121 286 151 207Z'));
  add('Top frosting',artPaper,path('M165 167C148 103 248 117 274 59C398 123 455 75 432 172Q344 219 276 167Q210 213 165 167Z'));
  add('Cherry',coral,circle(302,66,40));
  add('Cherry leaf',leaf,path('M327 38Q337 3 393 20Q381 62 327 38Z'));
  add('Sprinkles',yellow,box(189,137,33,15,7)+box(247,195,34,15,7)+box(341,134,33,15,7)+box(385,194,29,15,7));
  add('Left star',gold,sparkle(72,154,1.05));add('Right star',gold,sparkle(521,235,.98));
  happy(300,343,2.6,1,'Cupcake cup');
  detail(line('M281 52Q285 45 292 45','#fff9ed',7)+glint(140,58,1.3,'#ffb82e')+glint(489,85,1.7,'#fff9d5'));
});
// Give small shapes extra touch room on a phone without changing the drawing.
const smallPart=/feeler|flower center|spot|^Hub |Bear ears|craters|droplets|Bubbles|Beak|Bird wing|Planet ring|Sprinkles|Fish tail|^Fruit/;
const detailInk=fill=>luminance(rgb(fill))<.215?'#fffdf2':artInk;
function artSVG(pic,paints=[],active=false,example=false){
  const fillAt=i=>example?pic.parts[i].color:paints[i]||artPaper;
  const body=pic.parts.map((p,i)=>{
    const fill=fillAt(i);
    const attrs=active?`role="button" tabindex="0" data-do="fillPart" data-x="${i}" aria-label="Paint ${p.name}"`:'';
    const halo=active&&smallPart.test(p.name)?`<g class="tap-help" aria-hidden="true" fill="transparent" stroke="transparent" stroke-width="21">${p.markup}</g>`:'';
    return `<g fill="${fill}" ${attrs}>${p.markup}${halo}</g>`;
  }).join('');
  const details=pic.details.map(({markup,region})=>region<0?markup:
    `<g data-ink="${region}" color="${detailInk(fillAt(region))}">${markup}</g>`).join('');
  return `<svg class="artwork" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" width="600" height="480" ${active?'role="group" aria-label="'+pic.title+' coloring page"':'aria-hidden="true"'} style="overflow:hidden">
    <g stroke="${artInk}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${body}</g><g pointer-events="none">${details}</g></svg>`;
}
