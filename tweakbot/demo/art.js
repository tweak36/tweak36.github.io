
// Every tool uses the same drawing in the rack and in the physics world.
const tools=[
 ['hammer','Hammer',100,128,-.64],['glove','Punch',98,118,.65],['ball','Bouncer',86,86,0],
 ['bomb','Bomb',92,104,.2],['rocket','Rocket',80,124,.63],['magnet','Magnet',100,104,.72],
 ['fan','Fan',102,100,-.16],['spring','Spring',108,90,-.12],['barrel','TNT',86,110,.19],['crate','Crate',90,90,-.17]
];
const toolByKey=Object.fromEntries(tools.map(v=>[v[0],v]));
function drawItem(kind,t=0,active=false){
 if(zone&&skinKeys.has(kind))return skin(kind);
 switch(kind){
 default:gadgetArt(kind);break;
 case 'hammer':
  metal(-10,-29,20,90,yellow,5);
  metal(-13,13,26,50,dark,6);
  for(let y=19;y<59;y+=9)line(-11,y+3,11,y-1,'#98b9cd',2.3);
  metal(-43,-57,86,43,steel,8,true);
  for(let x of [-48,32])metal(x,-62,16,53,dark,5,true);
  metal(-22,-59,44,48,yellow,6,true);stripes(-21,-42,42,14);
  bolt(0,-22,4);break;
 case 'glove':
  metal(-26,21,53,36,red,7);rect(-24,28,49,19,3,'#fff3cd',ink,1.8);
  line(-12,37,12,37,'#ee3831',4);
  path('M-28 21Q-49 3 -46 -28C-44 -66 34 -69 38 -30Q41 -4 28 17Q18 29 -28 21Z',rad(-6,-39,72,'#ffb489','#ff2926','#d50621','#6a0731'),ink,3);
  path('M13 17Q-2 9 9 -3L21 -20Q35 -37 44 -18Q51 -3 27 18Q21 23 13 17Z',rad(31,-16,39,'#ff755e','#ff1723','#950426'),ink,3);
  path('M-34 -30Q-30 -47 -7 -47',null,'#ffdbb4',4);
  break;
 case 'ball':
  dot(0,0,42,rad(-17,-21,64,'#dbff82','#5fe829','#108b2e','#08413a'),ink,2.6);
  path('M-39 -12C-8 -25 7 -5 5 40M-15 -38Q-4 -7 41 -3',null,'#ffffa7',5);
  oval(-16,-25,11,5,'#ffffffe0');break;
 case 'bomb':
  path('M10 -22Q12 -54 33 -39',null,ink,9);path('M10 -22Q12 -54 33 -39',null,'#ecaa48',5);
  at(8,-32,.19,()=>metal(-10,-8,20,18,steel,3));
  dot(0,7,41,rad(-16,-18,62,'#879eb7','#263550','#0d142b','#02071e'),ink,2.5);
  path('M-32 -7Q-28 -17 -16 -21',null,'#ddfbff',4);
  textAt(active?'!':'!',0,9,46,'#ffcf24','#861d08',4);
  at(34,-39,t*3,()=>star(0,0,active?16:12));break;
 case 'rocket':
  if(active){
   path('M-12 45Q-24 75 -4 101L0 87L6 111Q19 76 13 45Z',vgrad(45,60,['#fff','#ffdb22','#ff5400','#ff5b0000']));
   oval(0,59,8,22,'#fff6af')
  }
  metal(-17,29,34,24,dark,4);
  for(let s of [-1,1])at(0,0,0,()=>path('M13 2Q43 10 37 54L12 33Z',hgrad(9,33,red),ink,3),s,1);
  path('M-19 36Q-36 -27 0 -61Q36 -27 19 36Z',hgrad(-25,50,['#298bc5','#efeaff','#fff','#89afcf','#254264']),ink,3);
  path('M-19 -31Q-14 -49 0 -61Q14 -49 19 -31Q0 -25 -19 -31Z',hgrad(-20,40,red),ink,2);
  dot(0,-6,15,vgrad(-20,30,steel),ink,2);dot(0,-6,11,rad(4,-11,15,'#9cffff','#04beed','#093580'),ink,2);
  rect(-18,23,36,7,1,'#ff531e');break;
 case 'magnet':
  for(let [w,col] of [[34,ink],[28,hgrad(-48,96,red)],[15,'#ff4135']])path('M-31 -45V4A31 31 0 0 0 31 4V-45',null,col,w);
  for(let x of [-31,31]){metal(x-16,-51,32,28,steel,3);line(x-10,-18,x-10,6,'#ff9e80',3)}
  path('M3 -32L-9 -11H-1L-5 4L9 -17H2Z','#ffec41','#ff9702',1.8);break;
 case 'fan':
  metal(-41,33,82,14,dark,6,true);
  dot(0,-3,46,vgrad(-48,90,yellow),ink,3);dot(0,-3,38,'#041732',ink,2);
  for(let i=0;i<5;i++)at(0,-3,i*TAU/5+t*(active?14:0),()=>{
   path('M0 1Q-22 -27 -10 -33Q13 -37 13 -24Q2 -19 6 -2Z',vgrad(-35,37,['#efffff','#62dbff','#0873a2']),ink,1.7)
  });
  dot(0,-3,10,vgrad(-13,20,steel),ink,2);bolt(0,-3,5);break;
 case 'spring':
  metal(-15,-23,30,56,steel,5);
  for(let y=-17;y<26;y+=12){line(-30,y+4,30,y-5,ink,10);line(-30,y+4,30,y-5,'#a3ecff',6);line(-30,y+3,30,y-6,'white',2)}
  metal(-51,-39,102,20,red,9,true);metal(-53,25,106,18,dark,5,true);stripes(-48,29,96,10);break;
 case 'barrel':
  metal(-39,-50,78,100,red,9);
  for(let y of [-53,-29,21,44])metal(-42,y,84,10,y==-29||y==21?red:steel,4);
  rect(-38,-20,76,38,2,hgrad(-38,76,['#cb8110','#ffdd38','#fff5a9','#ffbe0c','#cd5902']));
  textAt('TNT',0,0,32,'#581421',null);break;
 case 'crate':
  rect(-44,-44,88,88,6,'#85411f','#341829',3);
  for(let x=-38;x<36;x+=19){
   rect(x,-38,18,76,1,hgrad(x,18,['#ab5026','#d87b34','#bf5a24']),'#77351c',1);
   line(x+6,-28,x+4,20,'#e69647',1.5)
  }
  for(let a of [-1,1])at(0,0,a*.785,()=>rect(-6,-50,12,100,2,hgrad(-6,12,['#ffce66','#f69c40','#d66b25']),'#652b18',2));
  for(let i=0;i<4;i++)at(0,0,i*Math.PI/2,()=>{
   rect(-43,-43,85,11,2,vgrad(-43,11,['#ffe48a','#ef993e','#ba5321']),'#753116',1.6);
   rect(-44,-44,15,15,2,vgrad(-44,15,steel),ink,1.3);bolt(-37,-37,3)
  });break;
 case 'wreck':
  dot(0,0,58,rad(-22,-33,90,'#b3d2e0','#526885','#24364d','#09182d','#01091a'),ink,3);
  path('M-44 -21Q-37 -37 -20 -44',null,'#e6faff',4);
  rect(-59,-9,118,24,4,'#1d2735',ink,2);stripes(-57,-6,114,18);
  for(let i=-1;i<=1;i++)bolt(i*22,31-Math.abs(i)*4,5);break;
 }
}
const sprites=new Map();
function sprite(id,w,h,fn){
 if(!sprites.has(id)){
  const cache=document.createElement('canvas');cache.width=w*2;cache.height=h*2;const old=c;setup(cache.getContext('2d'));c.scale(2,2);c.translate(w/2,h/2);fn();setup(old);sprites.set(id,cache)
 }
 c.drawImage(sprites.get(id),-w/2,-h/2,w,h)
}
function toolImage(key,t,on){
 if(zone&&skinKeys.has(key))return skinSprite(key);
 if(key==='fan'||key==='rocket'&&on||key==='bomb')drawItem(key,t,on);
 else sprite(key,168,168,()=>drawItem(key))
}
function drawToolIcon(canvas,tool){
 setup(canvas.getContext('2d'));let s=(guns.has(tool[0])?153:tool[0]==='magnet'?109:123)/Math.max(tool[2],tool[3]);
 c.translate(90,72);c.scale(s,s);c.rotate(tool[4]);drawItem(tool[0]);setup(ctx)
}
