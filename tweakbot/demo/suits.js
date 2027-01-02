'use strict';
// Capsules use the same geometry and the same painted parts on the bench and in the room.
const suits=[
 {name:'Classic',id:'blue',light:'#69faff',bright:'#ceffff',mid:'#04bce3',low:'#044479',metal:aqua,tag:'Factory original'},
 {name:'Magma',id:'lava',light:'#ff9623',bright:'#fff680',mid:'#ec3c0c',low:'#590f24',metal:['#270e22','#c72d10','#ffdd62','#ff7806','#ac210c','#240e20','#fa5420'],tag:'Volcanic armor'},
 {name:'Nautilus',id:'dive',light:'#42ffe0',bright:'#a6ffff',mid:'#018995',low:'#01234c',metal:['#623213','#ed9427','#fff7a0','#f9b340','#c0651e','#59241d','#ffaa3a'],tag:'Deep-sea diver'},
 {name:'Neon',id:'cyber',light:'#fa69ff',bright:'#90ffff',mid:'#7132db',low:'#120e42',metal:['#1c1142','#db36fd','#ffcaff','#a242ff','#5d19bd','#23104b','#6e73fc'],tag:'Midnight racer'},
 {name:'Phantom',id:'ghost',light:'#87ffad',bright:'#e3ffdb',mid:'#26b68c',low:'#06374a',metal:['#07243a','#28b089','#ceffc2','#5cfdad','#1d9b8b','#12294c','#89ffaf'],tag:'Spectral engineer'},
 {name:'Skeleton',id:'bones',light:'#8bffdb',bright:'#fffbe3',mid:'#47416e',low:'#100e29',metal:['#201735','#756784','#fffde4','#ede3ca','#ae9bba','#312141','#7864aa'],tag:'Haunted Mansion'},
 {name:'Dino',id:'dino',light:'#bdff43',bright:'#fff693',mid:'#42be42',low:'#03544a',metal:['#073637','#58c333','#ddff61','#7dd62f','#159c50','#064a46','#43dc6f'],tag:'Jurassic Disaster'},
 {name:'Gold',id:'gold',light:'#ffe64f',bright:'#fffac4',mid:'#ffbb15',low:'#97400c',metal:['#682305','#ee8d05','#ffed6a','#fffed0','#ffb612','#bf4e03','#681c08'],tag:'Golden Armor'},
 {name:'Legend',id:'legend',light:'#ffcb4e',bright:'#fffaed',mid:'#fff2cf',low:'#926756',metal:['#521124','#ae1026','#ff5543','#ffe4a2','#fffef2','#e19736','#6c2317'],tag:'Suncrest • Legendary'}
];
function armor(s){
 if(s.fabric!==undefined)return fabricatedHelmet(s);
 if(!s.id||s.id==='blue')return;
 if(s.id==='gold')return trophyArmor(s);
 const lava=s.id==='lava',diver=s.id==='dive',cyber=s.id==='cyber';
 const iron=['#0a1024','#637390','#31374c','#181327','#080a20'],gold=suits[2].metal;
 const plate=vgrad(-74,60,iron);
 if(lava){
  for(const side of [-1,1])at(0,0,0,()=>{
   path('M20 -51 Q53 -73 65 -88 L68 -53 58 -34Z',vgrad(-85,55,['#fff87d','#ff7200','#9c1321','#30091e']),ink,3);
   path('M55 -51L63 -79 62 -56Z','#fff6af');
   path('M44 -46L64 -48 77 -29 83 1 70 35 56 42 63 6Z',plate,ink,3);
   path('M67 -32L74 -12 66 -7 73 4 66 24',null,'#ff4a00',7);
   path('M67 -32L74 -12 66 -7 73 4 66 24',null,'#fff982',2);
  },side,1);
  path('M-60 -42L-37 -70 0 -80 37 -70 60 -42 23 -47 0 -31 -23 -47Z',plate,ink,3);
  path('M-32 -61L-7 -54 5 -71 2 -55 29 -60 0 -39Z','#ff5e00','#ffc339',2);
  path('M-10 -53L3 -48 16 -55 0 -43Z','#ffff99')
 }else if(diver){
  for(const side of [-1,1])at(0,0,0,()=>{
   metal(67,-22,21,46,gold,9);metal(82,-14,10,28,dark,4);
   for(let j=-1;j<2;j++)line(74,j*8,81,j*8,ink,3)
  },side,1);
  dot(0,0,77,null,ink,12);dot(0,0,77,null,vgrad(-80,160,gold),8);
  for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>bolt(0,76,3));
  rect(-63,-43,126,76,34,null,ink,6);
  rect(-63,-43,126,76,34,null,vgrad(-43,76,gold),3);
  metal(-23,46,46,20,gold,8);
  for(let j=-2;j<=2;j++)line(j*7,52,j*7,61,ink,3);
  dot(0,-65,19,vgrad(-83,36,gold),ink,2);dot(0,-65,14,rad(-3,-69,17,'white','#9ffcff','#00bafa','#193675'),ink,2)
 }else if(cyber){
  for(const side of [-1,1])at(0,0,0,()=>{
   path('M53 -35L88 -66 80 -15 62 8Z',plate,ink,3);
   path('M63 -31L81 -53 71 -19Z','#66ffff');
   path('M58 -26L86 -15 86 16 65 37 56 23Z',vgrad(-27,65,iron),ink,3);
   path('M73 -16L80 -10 80 10 68 21',null,'#ff50fb',5);
   path('M25 36L54 22 40 47 18 54',null,'#59ffff',3);
  },side,1);
  path('M-64 -41L-39 -65 -12 -77 28 -91 20 -75 51 -74 43 -65 65 -40 0 -27Z',vgrad(-85,54,['#ffa9ff','#ed1dfa','#6424ce','#15143c']),ink,3);
  path('M-33 -55L14 -83 -3 -60 34 -67 -7 -40Z','#76ffff');
  rect(-60,-42,120,72,29,null,'#182045',6);
  rect(-60,-42,120,72,29,null,'#46ffff',2)
 }else{
  path('M-57 53Q-98 9 -68 -49L-83 -74Q-57 -67 -47 -67Q-14 -91 26 -75L67 -90 61 -59Q94 -19 73 28L86 56 56 48Q48 74 0 80Q-39 81 -59 62L-78 68Z',vgrad(-83,165,['#b682fa','#493376','#1a2049','#0e1330','#5b2985']),ink,3);
  path('M-70 -62L-46 -51 -57 -44Z M57 -77L39 -55 51 -53Z','#a3ffb7');
  path('M0 -37C-78 -84 -87 28 -43 47Q0 78 43 47C87 28 78 -84 0 -37Z',rad(0,-7,72,'#071433','#071430','#093d4a','#358771'),'#60efbb',3);
  for(const side of [-1,1])at(30*side,-6,.06*side,()=>oval(0,0,26,30,rad(0,-10,40,'#fff','#c7ffd6','#4affae'),'#80ffbb',1.5));
  path('M-9 -57Q-7 -68 0 -68T10 -57L6 -54 6 -50H-6V-54Z','#c0ffc0');
  dot(-4,-59,2.5,ink);dot(4,-59,2.5,ink);
  path('M-32 61L-9 68 3 63 29 63',null,'#91ecac',2)
 }
}
function costumeBody(s){
 if(s.id==='dino')return dinoArmor(s);
 if(s.id==='bones')return ribcage(s);
 bodyShell(s);
 if(s.fabric!==undefined)return fabricatedChest(s);
 if(s.id==='legend')return lionChest();
 if(s.id==='gold')return trophyChest(s);
 if(s.id==='blue')return;
 for(const side of [-1,1])at(0,0,0,()=>{
  path('M19 -18L44 -30 37 2 25 10Z',vgrad(-25,35,s.id==='dive'?s.metal:dark),ink,1.5);
  line(26,-12,37,-18,s.light,3);
  if(s.id==='lava')path('M31 8L23 16 27 24 18 32',null,'#fffa65',2.5);
  if(s.id==='cyber')line(15,29,29,13,'#52fffb',3)
 },side,1);
 dot(0,4,17,null,s.bright,2);
 if(s.id==='ghost')path('M-40 -30Q0 -13 40 -30L44 -19Q0 -1 -44 -19Z','#6934a3',ink,2)
}
function customPupil(kind,x,y,t){
 if(kind==='classic')return false;
 at(x,y,0,()=>{
  if(kind==='lens'||kind==='moon')extraEye(kind,t);
  else if(kind==='electric'){
   dot(0,0,18,rad(0,0,18,'#4180ff','#062a75','#030d27'),ink,1.5);
   path('M2 -16L-11 2H-2L-6 16 10 -4H3L8 -16Z','#dcffff','#20eaff',2);
   dot(10*Math.cos(4*t),10*Math.sin(4*t),2,'white')
  }else if(kind==='heart'){
   path('M0 16C-37 -9 -10 -25 0 -11C10 -25 37 -9 0 16Z',vgrad(-16,32,['#ff9dc2','#ff1651','#a30340']),ink,2.5);
   dot(-9,-9,3,'white')
  }else if(kind==='pixel'){
   rect(-16,-16,32,32,8,ink);
   for(let j=-1;j<=1;j++)rect(j*8-2,-7+Math.abs(j)*5,5,13,2,'#2ffff7')
  }else{
   dot(0,0,18,ink);at(0,0,.18*Math.sin(3*t),()=>star(0,0,14))
  }
 });
 return true
}
function topper(kind,t){
 if(kind==='orb')return;
 if(['viking','sprout','tophat'].includes(kind))return extraHat(kind,t);
 if(kind==='bronze')return bronzeAntenna(t);
 if(kind==='fossil')return fossilTop();
 if(kind==='crown'){
  path('M-29 -72L-34 -101 -15 -89 0 -105 15 -89 34 -101 29 -72Z',vgrad(-106,36,yellow),'#461c17',2.5);
  rect(-30,-80,60,9,4,vgrad(-80,9,yellow),ink,2);
  dot(0,-87,6,'#fa2959','#fffba6',2);
  for(let i=-1;i<=1;i++)dot(33*i,i?-101:-105,4,'#fff784','#d77509',1.5)
 }else if(kind==='halo'){
  oval(0,-101+Math.sin(3*t)*3,42,9,null,'#7916ac',8);
  oval(0,-101+Math.sin(3*t)*3,42,9,null,'#ffed79',5);
  star(40*Math.cos(t*3),-101+9*Math.sin(t*3),7,'white')
 }else if(kind==='star'){
  metal(-4,-99,8,30,steel);at(0,-102,.22*Math.sin(t*4),()=>star(0,0,20))
 }else{
  metal(-4,-100,8,31,steel);
  at(0,-103,t*2,()=>{for(let i=0;i<3;i++)at(0,0,i*TAU/3,()=>oval(0,-12,6,13,['#56f5ff','#ff6187','#96ff76'][i],ink,2))});
  dot(0,-103,6,'#ffdd54',ink,2)
 }
}
function suitPart(look,k,side,pose,t,sway=0,open=false){
 const s=suits[look.suit],id='kit:'+s.id+':',clock=lessMotion?.matches?1:t;
 if(k==='head'){
  if(look.cap==='orb')antenna(clock,sway);
  sprite(id+k,222,222,()=>{if(s.id==='legend')lionHelmet(s);else if(s.id==='dino')dinoHood(s);else if(s.id==='bones')skull();else{faceShell(s);armor(s)}});
  if(s.id==='ghost')oval(0,38,23,15,'#8ce9c2');
  if(s.id==='bones')skullFace(pose,clock,look.eyes,t);
  else eyeAndMouth(pose,clock,look.eyes,s,t);
  if(s.id==='dive'||s.id==='cyber'){
   path('M-57 -12Q-55 -40 -30 -38H12L-23 25H-36Z','#ffffff26');
   path('M22 -38H33L-2 23H-14Z','#ffffff32')
  }
  topper(look.cap,clock);
  if(s.id!=='blue'&&!lessMotion?.matches){
   for(let i=0;i<3;i++){
    const u=(clock*.67+i/3)%1;
    const x=(i%2?1:-1)*(84+Math.sin(u*6+i)*6),y=24-u*94;
    c.save();c.globalAlpha=Math.sin(u*Math.PI);
    if(s.id==='dive')dot(x,y,2+u*5,'#70fbff52','white',1.4);
    else if(s.id==='cyber')line(x,y,x+5,y-9,'#ff88ff',3);
    else dot(x,y,3+2*u,s.bright,s.light,1);
    c.restore()
   }
  }
 }else if(k==='torso')sprite(id+k,132,108,()=>costumeBody(s));
 else if(k==='hand')at(0,0,0,()=>sprite(id+k+open,54,76,()=>hand(open,s)),-side,1);
 else if(k==='arm'||k==='wrist')sprite(id+k,50,80,()=>drawArm(k==='wrist',s));
 else sprite(id+k+side,64,62,()=>leg(k==='boot',side,s))
}
function portraitBot(el,look,t,headOnly=false){
 const old=c;
 try{
  setup(el.getContext('2d'));
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height);
  const scale=el.height/(headOnly?250:368);
  c.translate(el.width/2,el.height-(headOnly?108:19));c.scale(scale,scale);
  const calm=lessMotion?.matches||headOnly,tm=calm?1.35:t;
  const pose={look:{x:calm?0:Math.sin(tm)*.4,y:0}};
  const bob=calm?0:Math.sin(tm*3)*3;
  if(!headOnly){
   oval(0,5,85,10,'#061437a6');
   at(0,-179+bob,0,()=>ephemera(look.trail,tm,true));
   if(suits[look.suit].id==='legend')at(0,-108+bob,0,()=>lionCloak(tm,.12));
   for(const side of [-1,1]){
    at(22*side,-53,0,()=>suitPart(look,'leg',side,pose,tm));
    at(22*side,-24,0,()=>suitPart(look,'boot',side,pose,tm));
    at(52*side,-109+bob,-side*.15,()=>suitPart(look,'arm',side,pose,tm));
    at(60*side,-68+bob,-side*.18,()=>suitPart(look,'wrist',side,pose,tm));
    at(66*side,-34+bob,-side*.2,()=>suitPart(look,'hand',side,pose,tm))
   }
   at(0,-108+bob,0,()=>suitPart(look,'torso',0,pose,tm))
  }
  at(0,(headOnly?0:-217)+bob,calm?0:Math.sin(tm*1.5)*.055,()=>suitPart(look,'head',0,pose,tm))
 }finally{setup(old)}
}
