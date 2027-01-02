'use strict';
// Animated attachments share the robot's pose. Decorative details are cached
// independently of the articulated parts and never create physics bodies.
const royalGold=['#662109','#e48712','#ffe062','#fffac5','#e6920a','#7c2e05'];
const porcelain=['#5a546c','#c2c4d6','#fffced','#fffdeb','#a399a8','#544b63'];
const scarlet=['#640d23','#ea2730','#ff8171','#d50f23','#630926'];
function sunSeal(x,y,r,t=0){
 at(x,y,t,()=>{
  for(let j=0;j<8;j++)at(0,0,j*TAU/8,()=>path('M-6 -9L0 -22 6 -9Z','#ffda51',ink,1.5));
  dot(0,0,13,rad(-4,-6,21,'#fffcca','#ffa410','#d64109'),ink,2);
  dot(0,0,7,'#fffcd1','#fff792',2)
 },r/22)
}
function lionHelmet(s){
 // Petal-shaped ruby mane, ivory cheek guards and brass ear turbines.
 for(const side of [-1,1])at(0,0,0,()=>{
  for(let j=0;j<6;j++)at(0,0,.51+.413*j,()=>{
   path('M-23 -60Q-26 -90 0 -106Q27 -92 24 -63L0 -46Z',vgrad(-106,56,scarlet),ink,3);
   path('M-14 -84L-1 -101 11 -85 0 -92Z','#ffb455');
   path('M-16 -76Q-1 -84 10 -75',null,'#880b1e',3)
  });
  dot(70,-58,23,vgrad(-81,47,royalGold),ink,3);
  dot(70,-58,14,'#690e29',ink,3);
  dot(70,-58,8,'#ff4e22','#ffc245',2)
 },side,1);
 faceShell(s);
 path('M-73 -14Q-82 -74 0 -80Q82 -74 73 -14L54 -33Q27 -52 0 -28Q-27 -52 -54 -33Z',vgrad(-80,60,porcelain),ink,3);
 path('M-65 -40Q-41 -71 0 -64Q41 -71 65 -40L44 -46 0 -32 -44 -46Z',vgrad(-65,29,royalGold),ink,3);
 path('M-56 35Q0 83 56 35L40 65Q0 89 -40 65Z',vgrad(35,42,porcelain),ink,3);
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M65 -34Q85 -15 73 30L45 59 30 51 51 30Z',vgrad(-32,88,porcelain),ink,3);
  path('M57 24L74 5 68 30 46 46Z',vgrad(2,43,royalGold),ink,2);
  dot(78,-2,15,vgrad(-18,34,royalGold),ink,3);
  bolt(78,-2,7);
  path('M-3 -36Q25 -55 55 -36',null,'#873518',4)
 },d,1);
 dot(0,-57,21,'#a71926',ink,2.5);
 sunSeal(0,-57,19);
 path('M-14 64L0 54 14 64 0 73Z','#ffb511',ink,2)
}
function lionChest(){
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M1 -14L34 -39Q59 -38 61 -9L37 -4 26 30 0 42Z',vgrad(-38,78,porcelain),ink,3);
  path('M0 -14L33 -36 43 -25 7 5Z',vgrad(-34,35,scarlet),ink,2);
  path('M34 -35Q53 -33 58 -13L42 -11Z','#ffc329',ink,2);
  path('M8 24L31 11 28 24 0 39Z','#e2940b',ink,2)
 },d,1);
 dot(0,2,23,'#780d24',ink,3);
 sunSeal(0,2,22)
}
function lionCloak(t,rush){
 const lift=4*Math.sin(3*t)+rush*14;
 for(const d of [-1,1])at(0,0,0,()=>{
  path('M0 -25L38 -31Q54 22 '+(77+lift)+' 89L27 76 0 100Z',hgrad(0,74,scarlet),ink,3);
  path('M0 96L27 72 '+(71+lift)+' 84',null,'#ffce53',4)
 },d,1)
}
function extraHat(k,t){
 if(k==='sprout'){
  at(0,-70,.14*Math.sin(t*3),()=>{
   for(let d of [-1,1])at(0,-7,d*.19,()=>{
    path('M0 0Q-2 -25 32 -31Q35 -1 0 0Z',vgrad(-31,35,['#f9ff91','#8fe534','#178449']),ink,3);
    line(2,-2,22,-21,'#247645',2)
   },d,d>0?1:.78);
   metal(-13,-9,26,12,royalGold,4)
  })
 }else if(k==='viking'){
  for(const d of [-1,1])at(0,-75,0,()=>{
   path('M18 -4Q40 -4 40 -33Q55 -8 26 6Z',vgrad(-33,39,porcelain),ink,3)
  },d,1);
  path('M-29 -73Q-29 -103 0 -104Q29 -103 29 -73Z',hgrad(-25,50,steel),ink,3);
  metal(-5,-105,10,27,royalGold,3);metal(-31,-83,62,11,royalGold,3,true);
  for(let i=-1;i<=1;i++)bolt(i*19,-78,3)
 }else{
  at(0,-84,.17,()=>{
   path('M-24 4L-17 -32L18 -32L23 4Z',hgrad(-24,48,['#11112e','#6a4e91','#2b2350','#0a1325']),ink,3);
   rect(-23,-8,46,12,3,vgrad(-8,12,scarlet),ink,2);
   oval(0,6,36,7,hgrad(-36,72,dark),ink,3);
   star(6,-2,7)
  })
 }
}
function extraEye(k,t){
 dot(0,0,17,ink);
 if(k==='lens'){
  dot(0,0,13,null,'#ff7b52',2);
  at(0,0,t*.66,()=>{for(let j=0;j<4;j++)at(0,0,j*TAU/4,()=>line(0,-15,0,-8,'#fff5bf',2.5))});
  dot(0,0,5,'#ff434b')
 }else{
  dot(0,0,14,rad(-6,1,23,'#ffc6ff','#ad4eff','#250940'));
  dot(0,0,12,'#fff39a');dot(4,-4,11,'#38216d');star(7,-4,5,'#fff')
 }
}
const newAuras={solar:'Solar',reef:'Reef',rift:'Rift',bats:'Bats',koi:'Koi',guard:'Guard',beats:'Beats',wings:'Wings',gears:'Gears',comet:'Comet'};
function feather(){
 path('M0 0Q19 -25 75 -26Q64 2 42 2L47 -6Q17 13 0 0Z',vgrad(-26,32,['#fffacc','#ffdb48','#ff9020','#ce2b24']),ink,2.7);
 path('M7 0L63 -20',null,'#fff8ac',3)
}
function hexTile(){
 path('M0 -39L34 -19V19L0 39 -34 19V-19Z',vgrad(-39,78,['#ecff92','#2ded86','#008b78','#114767']),ink,4);
 path('M0 -29L25 -14V14L0 29 -25 14V-14Z','#103d5f','#a7ffe4',3);
 path('M0 -21L17 -12Q16 10 0 21Z','#90ffaf');
 path('M0 -21L-17 -12Q-16 10 0 21Z','#3cccbb')
}
function auraFin(){
 path('M-35 -5Q-23 -31 4 -18L19 -8Q30 -23 42 -20L37 0 42 20Q26 19 18 7L-8 17Q-30 20 -35 -5Z','#fff4de',ink,3);
 path('M-28 -13Q-17 -24 -6 -18L-8 7Q-17 14 -25 7Z M3 -16L17 -8 11 7 0 12Z M23 -11L40 -18 35 0 40 16 26 12Z','#ff5124');
 path('M-8 6L10 18Q-8 26 -14 13Z','#ffad32',ink,2);
 dot(-21,-4,5,ink);dot(-23,-6,2,'white')
}
function nightBat(){
 path('M-5 -8L-29 -25 -44 -4Q-28 -10 -26 6Q-12 -2 -5 13L5 13Q12 -2 26 6Q28 -10 44 -4L29 -25 5 -8Z',vgrad(-25,38,['#ff89f4','#a554ed','#581390']),ink,3);
 path('M-14 -22L0 -10 14 -22 11 9 0 20 -11 9Z','#251844',ink,2);
 for(let d of [-1,1])dot(d*5,-1,3,'#ffee75')
}
function crystal(){
 path('M0 -42L23 -10 13 26 0 42 -13 26 -23 -10Z',vgrad(-42,84,['#fff','#fd6ee6','#873eff','#391d91']),ink,3);
 path('M0 -42L-10 -10 0 36 10 -10Z','#ffcbfd');
 path('M0 -42L-23 -10 -10 -10Z M0 36L10 -10 23 -10Z','#92eaff');
 path('M0 -40L10 -10H-10Z','white')
}
function butterflyWing(){
 path('M1 3C9 -35 34 -43 40 -30Q47 -10 26 2Q38 30 18 34Q4 33 1 3Z',vgrad(-32,66,['#eeff6d','#20efc6','#2088fc','#4e18bc']),ink,4);
 path('M2 4L32 -23M3 4L28 2M2 4L19 24',null,'#0b4977',2);
 dot(30,-17,4,'#fff');dot(20,15,6,'#071c64');dot(19,14,3,'#f3ff9b')
}
function cog(){
 for(let i=0;i<10;i++)at(0,0,i*TAU/10,()=>rect(-6,-40,12,15,2,'#e98c2c',ink,3));
 dot(0,0,31,vgrad(-30,60,royalGold),ink,3);dot(0,0,22,'#502847',ink,2);
 for(let i=0;i<5;i++)at(0,0,i*TAU/5,()=>metal(-4,-22,8,21,royalGold,2));
 dot(0,0,11,'#38f5ff',ink,3);bolt(0,0,6)
}
function meterBar(x,h,i){
 const col=['#3cfbff','#45ff8b','#ffe933','#ff8835','#ff3e9a','#ad71ff'][i];
 rect(x,-h,10,2*h,5,col,ink,2);line(x+4,-h+4,x+4,h-4,'#ffffff9f',2)
}
function tentacle(f){
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(39,-12,74,-42,57,-94);c.bezierCurveTo(42+f,-135,81+f,-137,76+f,-112);
 for(const [w,color] of [[25,ink],[20,'#ac3aaf'],[12,'#fa627e']]){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 for(const [x,y,r] of [[15,-7,6],[32,-18,5],[46,-35,5],[51,-54,4],[51,-73,4],[46,-93,3],[48+f*.73,-111,3]])dot(x,y,r,'#ffe19f','#7b1a56',1.5)
}
function extraIcon(k){
 switch(k){
 case 'solar':sunSeal(0,0,41);break;
 case 'reef':at(-24,38,0,()=>tentacle(0),.59);break;
 case 'rift':crystal();break;
 case 'bats':nightBat();break;
 case 'koi':at(0,0,-.48,auraFin);break;
 case 'guard':hexTile();break;
 case 'beats':for(let j=0;j<6;j++)meterBar(j*13-37,[16,29,20,40,27,16][j],j);break;
 case 'wings':for(let d of [-1,1])at(0,0,0,butterflyWing,d,1);break;
 case 'gears':cog();break;
 case 'comet':path('M-27 11Q-16 -23 38 -35L6 18Z',hgrad(-30,70,['#258dfb','#6effff','#ffffb5']),ink,3);star(-10,10,28);break
 }
}
function extraEffect(k,t,preview,rush){
 const calm=lessMotion?.matches;
 const power=calm?0:preview?Math.pow(.5+.5*Math.sin(2*t),3):rush;
 const scale=preview?.77:1;
 at(0,0,0,()=>{
  if(k==='solar'){
   dot(0,-16,124,null,'#ffc42b69',10);
   dot(0,-16,124,null,'#fff29a',3);
   for(let d of [-1,1])at(0,0,0,()=>{
    for(let i=4;i>=0;i--)at(50,53,-.6+i*.36+.14*Math.sin(t*2+i*.56)-power*.34,()=>{
     sprite('solarWing',166,76,feather)
    },1.25+.34*power-i*.083,1.28)
    glint(133,2+9*Math.sin(t*2),.8,.92)
   },d,1);
   sunSeal(0,-141,29,t*.4)
  }else if(k==='reef'){
   for(let d of [-1,1])at(42*d,102,.1*d*Math.sin(t*2+d),()=>tentacle(Math.sin(3*t+d)*13),d*1.18,1.25+.47*power);
   for(let j=0;j<8;j++){
    const u=(j*.123+t*.4)%1;
    dot((j%2?1:-1)*(130+17*Math.cos(u*7+j)),44-164*u,2+u*6,'#94faff77','#dbffff',1.8)
   }
  }else if(k==='bats'||k==='koi'||k==='wings'){
   for(let j=0;j<6;j++){
    const a=t*(k==='koi'?.84:1.19)+j*TAU/6;
    const r=126+power*23,x=Math.cos(a)*r,y=Math.sin(a)*(137+power*13)+11*Math.sin(j+4*t);
    if(k==='koi'){
     at(x,y,a-Math.PI/2+.12*Math.sin(t*6+j),()=>auraPiece(k,0,0,.77));
     for(let l=1;l<=3;l++)dot(r*Math.cos(a-l*.13-.17),143*Math.sin(a-l*.13-.17),6-l,'#b4fcff85','white',1.3)
    }else if(k==='bats'){
     at(x,y,.28*Math.sin(t*4+j),()=>auraPiece(k,0,0,.74),1,.64+.49*Math.cos(10*t+j))
    }else{
     at(x,y,.3*Math.cos(t*4+j),()=>{
      for(let d of [-1,1])at(0,0,0,()=>sprite('morphoWing',94,90,butterflyWing),d*(.36+.27*Math.cos(t*9+j)),.58);
      oval(0,0,3.5,12,ink)
     });
     glint(x-13,y+17,.4,.79)
    }
   }
  }else if(k==='guard'){
   for(let d of [-1,1])for(let j=-1;j<=1;j++){
    const x=d*(120-12*Math.abs(j)+power*25),y=j*72+Math.sin(3*t+d)*7;
    at(x,y,0,()=>{
     c.globalAlpha=.5+.22*Math.cos(j*2+t*3)+power*.25;
     auraPiece(k,0,0,.98+power*.13)
    })
   }
  }else if(k==='gears'){
   for(let d of [-1,1])at(d*111,4+Math.sin(t*2+d)*5,0,()=>{
    auraPiece(k,0,0,.97+power*.15,d*t*1.8);
    for(let m of [-1,1])auraPiece(k,-12*d,m*(59+power*12),.69,-d*t*2.6)
   })
  }else if(k==='beats'){
   for(let d of [-1,1])at(0,0,0,()=>{
    for(let j=0;j<6;j++)meterBar(73+j*13,18+Math.pow(Math.cos(t*4+j*.53),2)*(58+power*42),j)
   },d,1)
  }else if(k==='rift'){
   for(let j=0;j<12;j++){
    const a=t*.38+j*TAU/12,r=118+12*Math.cos(2*t+j)+power*30;
    const x=r*Math.cos(a),y=r*Math.sin(a);
    at(x,y,a+Math.PI/2,()=>auraPiece('rift',0,0,j%2?.48:.86));
    if(j%2)glint(x,y,.6,.9)
   }
  }else if(k==='comet'){
   for(let i=0;i<4;i++){
    const a=t*1.9+i*TAU/4,r=126+power*26;
    for(let j=15;j>=1;j--){
     const b=a-.055*j;
     dot(r*Math.cos(b),r*Math.sin(b),1+(16-j)*.59,j<6?'#fff9b9':j<10?'#6ceeff':'#5a80ffe6')
    }
    star(r*Math.cos(a),r*Math.sin(a),19+power*7)
   }
  }
 },scale)
}
