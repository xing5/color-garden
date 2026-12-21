// Pocket-sized picture book. All drawings are local, scalable and tap friendly.
const paths={
  home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  undo:'M9 4 3 10l6 6M4 10h10a7 7 0 0 1 0 14h-1',
  redo:'M15 4l6 6-6 6M20 10H10a7 7 0 0 0 0 14h1',
  play:'M8 4l11 8-11 8z',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7 7-7-7 7-7',
  close:'M6 6l12 12M18 6 6 18',check:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',
  help:'M7 8a5 5 0 1 1 8 4c-2 1-3 2-3 4m0 4v.25',
  sound:'M11 4 6 9H3v6h3l5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  mute:'M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6',
  speak:'M7 5 7 19M3 9v6m8-13v20m4-15v10m4-7v4',
  bowl:'M2 11h20c-1 7-5 10-10 10S3 18 2 11Zm11 0 5-9M7 3v5M4.5 5.5h5',
  mix:'M3 13h18l-3 8H6ZM12 12l6-10M6 3v6M3 6h6',
  scoop:'M11 11 19 3q3-2 2 2l-6.5 9M3 13q2-8 10-3M2 13h14q-2 9-7 9t-7-9Z',
  drop:'M12 2C10 7 5 10 5 15a7 7 0 0 0 14 0c0-5-5-8-7-13ZM9 15q0 2 2 3',
  leaf:'M12 22V12M12 16C4 16 2 10 2 6q10 0 10 10ZM12 12Q12 2 22 2q0 10-10 10Z',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  info:'M12 11v7M12 6v.15M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z',
  brush:'M9 13 19 3q4-2 2 2L13 15M9 13c-6 0-3 6-7 7 6 3 11 0 11-5ZM9 13l4 2',
  image:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 16l6-6 6 6 3-3 3 3M16 8h.2',
  camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  gallery:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  save:'M12 3v13M6 10l6 6 6-6M3 16v3q0 2 2 2h14q2 0 2-2v-3',
  hint:'M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0q-2 1-2 2h-4q0-1-2-2Z',
  star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  reset:'M4 5v6h6M5 10a8 8 0 1 1 1 8',
  recipe:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
  swap:'M3 8h16l-4-4m6 12H5l4 4',heart:'M12 21C7 17 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-5 9-10 13Z',
  empty:'M4 7h16M6 7l1 14h10l1-14M9 6V3h6v3M10 11v6m4-6v6',more:'M5 12h.1m6.9 0h.1m6.9 0h.1'
};
const svg=(vb,body,cls='',fit='xMidYMid meet')=>`<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
function icon(id){
  if(id==='garden')return svg('-26 -26 52 52',bloom('#ac85d1',0,0,1,0),'ico');
  return svg('0 0 24 24',`<path d="${paths[id]||paths.star}" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${id==='more'?4:2.35}"/>`,'ico');
}
const group=(x,y,s,body,deg=0,cls='')=>`<g class="${cls}" transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">${body}</g>`;
const oval=(x,y,rx,ry,fill,attr='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attr}/>`;
const dot=(x,y,r,fill)=>oval(x,y,r,r,fill);
const rect=(x,y,w,h,rx,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const shape=(d,color,attr='')=>`<path d="${d}" fill="${color}" ${attr}/>`;
const line=(d,c,w=3)=>shape(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const glint=(x,y,s,fill='#ffc340')=>group(x,y,s,shape('M0-12C1-4 4-1 11 0 4 1 1 4 0 12-1 4-4 1-11 0-4-1-1-4 0-12',fill),0,'glint');
const cloud=(x,y,s,c='#fffff5')=>group(x,y,s,shape('M-32 12C-48 12-48-8-32-8Q-29-28-10-19C1-43 35-26 29-8 48-11 51 12 32 12Z',c));
const tuft=(x,y,s=1,c='#8db858')=>group(x,y,s,shape('M-10 0-17-17-5-7-3-25 3-8 14-20 9-2Z',c));
function face(x=0,y=0,s=1,c='#34423c',mood=0,blush=true){
  const eyes=mood===2?line('M-16-1Q-12-7-8-1M8-1Q12-7 16-1',c,2.8):oval(-12,-2,2.45,3.55,c)+oval(12,-2,2.45,3.55,c);
  const mouth=mood===1?shape('M-7 4Q0 5 7 4C7 15-7 15-7 4',c)+shape('M-4 10Q0 7 4 10Q0 14-4 10','#fc988b'):line('M-5 5Q0 11 5 5',c,2.5);
  return group(x,y,s,`<g class="twinkle-eyes">${eyes}</g>`+mouth+(blush?oval(-19,5,5,2.6,'#ff9d86','opacity=".65"')+oval(19,5,5,2.6,'#ff9d86','opacity=".65"'):''));
}
function bloom(c,x=0,y=0,s=1,style=0,mood=0){
  const count=[8,6,10,7][style%4];
  let parts='';
  for(let i=0;i<count;i++)parts+=oval(0,-12,[8.6,10,6.5,9][style%4],12,c,`transform="rotate(${360*i/count})"`);
  return group(x,y,s,`<g class="petals">${parts}</g>`+dot(0,0,11.8,'#ffdb75')+dot(0,-.8,11.1,'#ffe490')+face(0,-.1,.37,'#545234',mood));
}
function flower(c,x,y,s=1,style=0,angle=0,base=true){
  return group(x,y,s,(base?oval(0,44,18,3,'#52762b30'):'')+line('M0 44Q-2 34 0 11','#539055',3.8)+
    shape('M-1 39Q-18 39-20 25Q-3 24-1 39','#87b961')+shape('M1 34Q2 19 18 20Q15 34 1 34','#67a556')+
    group(0,0,1,bloom(c,0,0,1,style,style%3),angle,'flower-head'));
}
const flowerSvg=(color,kind=0,cls='')=>svg('-30 -27 60 77',flower(color,0,0,1,kind%4,(kind%3-1)*6),cls);
function bee(x,y,s=1,d=-10){
  return group(x,y,s,`<g class="fly">${oval(-7,-14,8,13,'#fffffc','stroke="#c1dace" stroke-width="1.4" transform="rotate(-30 -7 -14)"')}${oval(6,-14,8,13,'#fffffc','stroke="#c1dace" stroke-width="1.4" transform="rotate(30 6 -14)"')}
  ${shape('M15-3 26 0 15 5','#6a5039')}${oval(0,0,20,14,'#ffca49')}${shape('M-1-14Q8 0-1 14L5 13Q13 0 5-13ZM10-12Q18 0 10 12Q16 9 18 6Q22-4 15-9Z','#684e36')}
  ${line('M-12-9-17-16M-8-10-10-18','#684e36',1.6)}${dot(-17,-16,1.7,'#684e36')}${dot(-10,-18,1.7,'#684e36')}${face(-9,0,.48,'#553f32',0,false)}</g>`,d);
}
function sun(x,y,s=1){
  const rays=Array.from({length:10},(_,i)=>group(0,0,1,line('M0-30V-38','#f7b941',4.5),i*36)).join('');
  return group(x,y,s,rays+dot(0,0,24,'#ffda72')+face(0,0,.72,'#786334',0),-8);
}
function pal(c,x=0,y=0,s=1,a=0,mood=0,legs=false){
  const ink=faceInk(c);
  return group(x,y,s,(legs?line('M-38 3Q-51 8-55-5M38 3Q52 4 54-10M-14 33-17 44H-22M15 33 18 44H24','#537765',3.4):'')+
    shape('M-40 1C-41-25-21-40 3-39 27-38 41-21 40 2 40 24 24 38-1 38-25 38-40 23-40 1Z',c,'stroke="#3e493919" stroke-width="1.25"')+
    shape('M-39 8C-26 39 27 40 40 0Q41 37 0 38Q-34 38-39 8','#21261c18')+
    line('M-25-16Q-21-23-12-25','#ffffff76',6)+dot(-4,-28,2.2,'#ffffff76')+face(0,3,1,ink,mood,mood!==0),a);
}
const palSvg=(c,m=0)=>svg('-43 -43 86 86',pal(c,0,0,1,0,m),'paint-sprite');
function bowl(x,y,s=1,filled=false){
  return group(x,y,s,oval(0,67,95,12,'#72562921')+shape('M-96-9Q-81 68-14 69H14Q81 68 96-9','#db6a48')+
    shape('M-93-8Q-82 53-17 57Q47 60 76 6L83-9Z','#ff9061')+line('M-76 10Q-73 20-65 26','#ffb789',7)+
    oval(0,-11,100,30,'#ef8056')+oval(0,-16,100,29,'#ffb47e')+oval(0,-16,87,21,'#c25b38')+oval(0,-13,86,18,filled||'#fff2c8')+
    face(0,33,1.35,'#603f35',1,false)+oval(-27,40,6,3,'#ffbf91')+oval(27,40,6,3,'#ffbf91'));
}
function spoon(x,y,s=1,angle=30,c='#dba068'){
  return group(x,y,s,rect(-8,-107,16,111,8,c)+rect(-4,-101,4,76,2,'#ffe1ae')+oval(0,0,16,24,c),angle);
}
const backdrop=()=>svg('0 0 1440 260',shape('M0 48Q260-16 603 99T1440 31V260H0Z','#eaf0d6')+
  shape('M0 140Q246 29 678 158T1440 103V260H0Z','#deeac2')+tuft(55,148,1.2,'#b2cc86')+tuft(1385,120,1,'#b2cc86')+
  tuft(173,204,.8,'#b2cc86')+tuft(1210,198,1.4,'#b2cc86')+dot(92,137,5,'#fcd478')+dot(103,152,4,'#fffcea')+dot(1345,143,6,'#fffcea'),'','none');
const logoMark=()=>svg('-26 -26 52 52',bloom('#aa87d6',0,0,1,0,1),'word-flower');
function homePicture(mode){
  if(mode==='mix')return svg('0 0 452 363',
    cloud(63,111,.84,'#fff9ef')+cloud(396,71,.67,'#fff9ef')+sun(57,53,.67)+
    glint(365,135,1.25,'#ffffff')+glint(90,164,1.05,'#fffdf5')+glint(106,51,.9,'#f7aa43')+
    shape('M40 211q38-54 70-5M340 74q29-26 56 2','none','stroke="#db784f80" stroke-width="2.3" stroke-dasharray="4 7" stroke-linecap="round"')+
    group(221,246,1,oval(0,78,151,15,'#de714823')+bowl(0,0,1.12,'#b39add'))+
    spoon(286,237,1,34,'#b3724b')+
    shape('M144 231Q129 224 135 216Q141 210 160 217C190 225 141 181 163 171C180 166 189 199 202 197C219 194 203 153 220 154C234 155 224 192 239 200C254 210 279 177 289 188Q299 199 278 211Q261 222 285 223Q309 226 306 232Q241 252 144 231Z','#b39add')+
    line('M176 224Q194 217 215 226T265 224','#e2cdf9',5)+
    group(143,122,1,`<g class="bob1">${pal('#f26858',0,0,1.16,-18,1)}</g>`)+
    group(288,102,1,`<g class="bob2">${pal('#559ce2',0,0,1.23,14,0)}</g>`)+
    group(215,56,1,`<g class="bob3">${pal('#ffcf4c',0,0,.93,8,2)}</g>`)+
    oval(329,153,7,11,'#559ce2','transform="rotate(26 329 153)"')+dot(344,171,4,'#559ce2')+
    dot(106,177,6,'#f26858')+oval(85,198,6,12,'#f26858','transform="rotate(-45 85 198)"')+
    dot(263,160,5.5,'#ffbf37')+glint(380,248,1.2,'#f7a334')+glint(81,276,.88,'#fffdf2')+
    glint(307,32,1.05,'#ffffff')+glint(149,301,.8,'#ffffff')+dot(400,224,6,'#fff6d8'),'home-art');
  const decor=glint(39,54,.82,'#ffffff')+glint(264,106,1.05,'#ffffff')+dot(244,34,4.2,'#ffffff')+dot(52,125,4,'#ffffff');
  if(mode==='garden')return svg('0 0 300 182',decor+oval(150,154,108,11,'#518a491f')+
    flower(garden.at(-2)?.hex||'#f46f70',94,94,1.38,1,-12,false)+flower(garden.at(-1)?.hex||'#a284df',150,61,2.06,0,5,false)+
    flower(garden.at(-3)?.hex||'#ffb32c',210,89,1.5,3,10,false)+tuft(198,155,.8)+tuft(70,151,.65)+bee(224,39,.72,16)+
    shape('M244 43q27 1 16 23t16 7','none','stroke="#68a565" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"'),'home-art');
  if(mode==='studio')return svg('0 0 300 182',decor+oval(150,160,101,10,'#5c3f7d1a')+
    group(146,94,.98,line('M-49 34-58 65M49 34 58 65M0 11V-72','#b37648',10)+
    rect(-78,-60,156,104,9,'#d39b6d')+rect(-78,-64,156,103,9,'#fffdf4')+
    shape('M-69 23Q-37-15 3 8T69 10V30H-69Z','#a5cf88')+sun(40,-34,.46)+
    flower('#f87f86',-19,-16,.94,1,-18,false)+rect(-89,35,178,12,6,'#e3a76d')+rect(-19,-68,38,9,4.5,'#e9ad73'),-5)+
    group(223,111,1,rect(-7,-22,14,81,7,'#f5a22f')+rect(-10,-24,20,24,5,'#a6c7d8')+
    shape('M-9-22Q-28-38-3-54L5-69C25-43 15-27 9-22Z','#804d43')+
    shape('M-17-37Q-17-45-4-55L5-69Q17-52 15-39Q10-28 1-39Q-9-31-17-37','#4a96d5'),26)+
    dot(55,145,13,'#fff9ef')+dot(55,142,10,'#ff8875')+dot(83,155,10,'#fff9ef')+dot(83,153,7,'#5ba8dc'),'home-art');
  if(mode==='photo')return svg('0 0 300 182',decor+oval(151,154,94,10,'#34698220')+
    group(186,87,.94,rect(-55,-68,110,138,6,'#fffefa')+rect(-46,-58,92,99,2,'#97daf1')+dot(15,-32,18,'#ffdd69')+
    shape('M-46 10Q-12-26 46 6V41H-46Z','#75b783')+shape('M-46 41V20Q0 33 46 4V41Z','#a4d47a'),13)+
    cameraArt(125,102,.95,-8)+glint(51,62,1.35,'#ffffff')+glint(245,45,.9,'#ffffff'),'home-art');
  return svg('0 0 300 182',decor+oval(150,157,89,10,'#92613121')+
    group(150,84,1,rect(-66,-61,132,133,18,'#d5874c')+rect(-66,-66,132,132,18,'#fffcef')+
    shape('M-58 32Q-23 6 22 30L58 22V41Q58 58 40 58H-40Q-58 58-58 41Z','#d7e8ae')+
    flower('#fc8b43',0,-14,1.49,0,-8,false)+glint(39,7,.8),-7)+
    pal('#ee635f',65,118,.69,-9,0)+pal('#ffd05a',225,116,.75,13,2)+
    bee(235,48,.9,13)+glint(81,53,.95,'#ffffff'),'home-art');
}
function cameraArt(x,y,s=1,a=0){
  return group(x,y,s,rect(-59,-58,29,23,6,'#f26d59')+rect(17,-59,47,31,10,'#51759e')+
    rect(-83,-48,166,101,22,'#466b91')+rect(-83,-53,166,96,22,'#598fc0')+
    shape('M-83-19V-30Q-83-53-60-53H60Q83-53 83-30V-19Z','#fffcf1')+
    rect(-61,-44,21,12,5,'#fac853')+rect(40,-45,26,14,5,'#acc7d8')+
    dot(0,1,47,'#3d648b')+dot(0,-3,46,'#fffcf2')+dot(0,-3,37,'#2d546d')+
    dot(0,0,32,'#457fa2')+line('M-25-8Q-21-19-13-21','#a8d3e5',5)+face(0,3,1.14,'#fffbef',0,true),a);
}
function landscape(){
  return svg('0 0 860 230',
    shape('M0 174Q128 122 337 171T860 145V230H0Z','#eff3d8')+shape('M0 206Q200 151 414 197T860 184V230H0Z','#e4edc6')+
    tuft(134,202,.89,'#a5c780')+tuft(712,189,.81,'#a5c780')+dot(146,178,4,'#f6c958')+dot(739,184,3,'#f6c958'),'land','none')+
    svg('0 0 100 90',sun(44,41,.9)+cloud(62,72,.72,'#eaf1e5'),'scene-sun')+
    svg('0 0 120 60',cloud(59,40,1.04,'#edf2ea'),'scene-cloud');
}
function paintPerson(color,mood=0){
  return svg('-66 -49 132 105',oval(1,48,42,4,'#4f6e3d29')+pal(color,0,-2,1.08,0,mood,true),'paint-person');
}
function waitingBowl(list=[]){
  const bubbles=list.slice(-5);
  const bodies=bubbles.map(([id,u],j)=>pal(paintById(id).hex,(j-(bubbles.length-1)/2)*28,-43-(j%2)*16,u===1?.27:.46,(j%2?8:-8),0)).join('');
  return svg('-128 -111 256 199',bowl(0,5,1)+group(51,-5,1,spoon(0,0,.89,23),0,'wood-spoon')+
    bodies+glint(-93,-61,.95)+glint(0,-99,.59)+glint(107,-28,.84),'waiting-bowl');
}
function adventureArt(key){
  let pic='';
  if(key==='explorer')pic=shape('M-23 10H23L18 37Q0 42-18 37Z','#da8a62')+rect(-27,5,54,12,5,'#fbb77f')+line('M0 4V-22','#649b56',4)+shape('M0-6Q-28-6-28-30Q-3-30 0-6M0-17Q0-42 30-42Q29-17 0-17','#82b56f')+face(0,24,.73);
  if(key==='wizard')pic=dot(0,12,26,'#ffdc84')+face(0,19,.88)+shape('M-24 2Q-7-22 4-45L25 2Z','#9468ca')+oval(1,1,39,7,'#b192df')+glint(3,-13,.76,'#ffec8d');
  if(key==='master')pic=pal('#ffae62',0,8,.82,0,1)+shape('M-23-15-29-38-11-29 0-44 11-29 29-38 23-15Z','#efaf29')+rect(-25,-18,50,7,3,'#ffdd73');
  return svg('-50 -48 100 96',pic,'adventure-art');
}
