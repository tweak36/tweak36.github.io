'use strict';
// Third rack. The same fixture data drives every room and every input method.
// key, label, width, height, tilt, density, restitution, rectangular
const toyBox=[
 ['duck','Ducky',92,92,-.13,.82,.75],
 ['bowl','Bowling',90,90,.15,4,.26],
 ['die','Dice',80,80,-.25,1.4,.6,true],
 ['yo','Yo-yo',84,84,-.32,1.5,.65],
 ['topspin','Spin top',92,94,.24,1.6,.38],
 ['bootToy','Kick',106,90,-.36,2,.4,true],
 ['banana','Boomer',112,76,-.35,1,.6,true],
 ['drum','Drum',96,76,.21,1.7,.52,true],
 ['disco','Disco',94,94,.2,1.2,.61],
 ['beach','Beach',110,110,-.15,.42,.91]
];
const toySpecs=new Map(toyBox.map(t=>[t[0],t]));
for(const t of toyBox){toolByKey[t[0]]=t;tools.push(t)}
function makeToy(b,k){
 const [,,w,h,,d,r,square]=toySpecs.get(k);
 if(square)box(b,w,h,d,r,.32);else shape(b,Circle(w/(2*P)),d,r,.28);
 b.toy=true;b.ready=0;b.side=pos(b).x<W/2?1:-1
}
function startToy(b,manual){
 b.born=time;b.ready=0;b.beats=0;
 const k=b.k,p=pos(b),t=pos(chest);
 b.side=Math.sign(t.x-p.x)||1;
 b.origin=p;
 b.setAngularVelocity(b.side*({topspin:21,yo:14,banana:18,drum:4,die:10,bowl:9,disco:5}[k]||2));
 if(k==='bootToy'&&!manual)b.setTransform(b.getPosition(),b.side===1?0:Math.PI);
 if(k==='bowl'&&!manual)impulse(b,8*b.side,0);
 if(k==='disco')chirp(320,1200,.36,.045,'triangle')
}
function restartToy(b){
 startToy(b,false);
 const u=pos(b),p=pos(chest),d=Math.max(40,dist(u,p));
 b.setLinearVelocity(V((p.x-u.x)*20/d,(p.y-u.y)*20/d-6));boing()
}
function toyImpact(b,body,x,y){
 if(b.ready>time||time-b.born>4)return;
 b.ready=time+.42;
 let dx=Math.sign(pos(body).x-pos(b).x)||b.side,side=0,lift=0;
 switch(b.k){
  case 'duck':chirp(690,1010,.085,.07,'square');chirp(1010,490,.16,.04,'triangle',.07);lift=11;impulse(b,-dx*6,-9);break;
  case 'bowl':side=12;lift=4;shake=6;clang(.59);smashMark(x,y);break;
  case 'die':{const roll=Math.floor(rand(1,7));side=roll*2;lift=roll*3;chirp(190,250+roll*123,.18);break}
  case 'bootToy':side=24;lift=13;noise(.17,.22,640);break;
  case 'topspin':chest.setAngularVelocity(19*dx);side=7;lift=11;break;
  case 'banana':impulse(b,-dx*8,-8);side=7;lift=6;break;
  case 'yo':lift=10;side=5;break;
  case 'beach':lift=17;impulse(b,-dx*13,-16);boing();break;
  case 'drum':
   lift=20;chirp(144,32,.36,.24);
   for(const o of props)if(o!==b&&o!==drag?.body&&dist(pos(o),pos(b))<245)impulse(o,0,-13);
   break;
  case 'disco':lift=9;break
 }
 b.pulse=.18;starBurst(x,y);
 for(const q of parts)impulse(q,dx*side,-lift)
}
function toyStep(b,dt){
 const age=time-b.born;
 if(age>3.1)return;
 const p=pos(b),t=pos(chest),u=b.getLinearVelocity();
 if(b.k==='topspin'&&age<2.35){
  b.setAngularVelocity(21*b.side);impulse(b,clamp((t.x-p.x)*.38-u.x*3,-38,38)*dt,0)
 }
 if(b.k==='yo'&&age<2.1){
  const to=age%.72<.36?t:b.origin;
  impulse(b,dt*clamp((to.x-p.x)*.61-u.x*5,-113,113),dt*(clamp((to.y-p.y)*.61-u.y*5,-113,113)-gravity()))
 }
 if(b.k==='banana'&&age<1.34){
  b.setAngularVelocity(19*b.side);
  impulse(b,dt*(-b.side*34),dt*(-gravity()-12*Math.sin(age*5)))
 }
 if(b.k==='disco'&&b.beats<4&&age>.24+b.beats*.55){
  b.beats++;chirp(380+b.beats*90,210,.12,.055,'triangle');
  if(dist(t,p)<350&&!drag?.body?.robot){
   wakeBot();for(const q of parts)impulse(q,b.beats%2?6:-6,-10)
  }
  for(const q of props)if(q!==drag?.body&&dist(pos(q),p)<325)impulse(q,0,-9)
 }
}

// All room timers advance in physics time, including slow motion and pause.
function castWeather(k,p,fromRack=false){
 const s=roomFX.secret,dt={bubble:1.52,sonar:.64,anchorDrop:.68,twister:1.5,thunder:.59,hail:1.08}[k];
 zoneEffect(k,p,dt,{weather:true});
 const sea=zone===4;
 if(k==='bubble'||k==='twister'){
  noise(.85,.13,sea?1050:2700);chirp(135,sea?685:340,.69,.07,'triangle')
 }else if(k==='sonar'||k==='thunder'){
  chirp(sea?1070:530,sea?880:58,.43,.086,sea?'sine':'sawtooth')
 }else chirp(860,125,.45,.06,'triangle');
 // Only intentional casts count so ambient collisions can't repeatedly start a secret.
 if(!fromRack||s.sequence||time<s.readyAt)return;
 const first=sea?'bubble':'twister',second=sea?'sonar':'thunder';
 s[k]=time;
 if(time-s[first]<3&&time-s[second]<3){
  s.sequence={t:0,beat:0};s.readyAt=time+10;discover()
 }
}
function weatherStep(f,a,dt){
 const t=pos(chest),k=f.k,dx=t.x-f.x;
 if(k==='bubble'||k==='twister'){
  const whirl=k==='twister';
  if(!f.caught&&Math.abs(dx)<167&&(whirl||Math.abs(t.y-f.y)<220)){
   f.caught=true;wakeBot();roomFX.ice=0;bot.shock=.65;award(t.x,t.y,60)
  }
  const y=Math.max(185,f.y-340*a);
  for(const b of [...props,...(f.caught?parts:[])]){
   if(b===drag?.body||b.isStatic())continue;
   const p=pos(b),u=b.getLinearVelocity();
   if(!b.robot&&Math.abs(p.x-f.x)>225)continue;
   const offset=whirl?Math.sin(10*a+(b.robot?0:b.born))*112:0;
   impulse(b,dt*clamp((f.x+offset-p.x)*.44-u.x*3,-88,88),dt*clamp((y-p.y)*.28-u.y*4-gravity()-12,-88,88))
  }
  if(whirl&&f.caught)chest.setAngularVelocity(9);
  if(f.life<=0&&f.caught){zoneHit(t,120,whirl?15:-8,whirl?-10:10,50);starBurst(t.x,t.y);boing()}
 }else if(k==='hail'){
  const i=f.hit||0;
  if(i<5&&a>=.4+i*.15){
   f.hit=i+1;
   const x=clamp(f.x+((i*3)%5-2)*81,32,W-32);
   zoneHit({x,y:f.y},99,x<t.x?6:-6,12,36);burst(x,f.y,14,'shard');clang(1.4);fracture(x,f.y)
  }
 }else if(!f.hit&&a>=(k==='sonar'?.12:k==='thunder'?.18:.46)){
  f.hit=true;
  if(k==='sonar'){
   zoneHit(f,294,dx>0?20:-20,-10,90);starBurst(f.x,f.y);
   if(dist(f,roomFX.port)<220)breakVent(11,-7)
  }else if(k==='thunder'){
   zoneHit(f,197,dx>0?10:-10,-22,105);burst(f.x,f.y,22);noise(.4,.32,1900);fracture(f.x,f.y,2)
  }else{
   zoneHit(f,160,dx>0?6:-6,24,115);burst(f.x,f.y,20,'bolt');fracture(f.x,f.y,3);clang(.57);shake=7
  }
 }
}
function weatherChain(s,q){
 const sea=zone===4,t=pos(chest);
 if(q.beat===0&&q.t>.36){
  q.beat++;activate(ball);breakVent(10,-7);noise(.85,.21,sea?600:1900);
  for(const b of props)if(b!==drag?.body)impulse(b,(W/2-pos(b).x)*.035,-15)
 }
 if(q.beat===1&&q.t>1.56){
  q.beat++;q.end=t;
  if(roomFX.lampCD<=0)wreckCeiling();
  zoneHit(t,280,sea?13:-16,sea?-31:25,220);
  zoneEffect('wave',t,.6,{size:404});shake=9;starBurst(t.x,t.y);noise(.52,.38,sea?920:400);
  chest.setAngularVelocity(sea?17:-19)
 }
 if(q.beat===2&&q.t>2.21){
  q.beat++;zoneHit(t,207,sea?-12:12,-18,120);starBurst(t.x,t.y);chirp(220,820,.27)
 }
 if(q.t>2.72)s.sequence=null
}

// Painted once into the same sprite cache as the original tools.
function bubbleBead(x,y,r){
 dot(x,y,r,'#55efff25','#9dfbff',Math.max(1,r*.069));
 oval(x-r*.36,y-r*.53,r*.22,r*.1,'#fff');
 dot(x+r*.49,y+r*.48,r*.13,'#ffbfff')
}
function orb(r,hi,mid,lo){
 dot(0,0,r,rad(-r*.39,-r*.51,1.58*r,hi,mid,lo),ink,4);
 oval(-r*.37,-r*.59,r*.24,r*.11,'#ffffffa1')
}
function specialArt(k){
 switch(k){
 case 'bubble':
  dot(-6,6,44,rad(-20,-10,67,'#c9fcff','#149dee','#6434b5'),ink,5);
  bubbleBead(-6,6,43);bubbleBead(36,-34,19);bubbleBead(40,28,10);star(-26,-19,11,'white');break;
 case 'sonar':
  orb(53,'#3de9e7','#097982','#042644');
  for(let i of [15,29,43])dot(0,0,i,null,'#75ffdf',3);
  path('M0 0L-7 -44Q23 -45 37 -25Z','#00ffb8a6');line(0,0,38,-26,'white',5);dot(-22,15,7,'#fff354');dot(25,-15,6,'#fff');break;
 case 'anchorDrop':
  dot(0,-38,18,vgrad(-56,34,yellow),ink,4);dot(0,-38,8,ink);
  metal(-10,-24,20,70,steel,5);metal(-30,-21,60,13,yellow,5,true);
  path('M-58 -7L-25 7L-36 12Q0 47 36 12L25 7L58 -7L53 29L47 23Q29 44 0 56Q-29 44 -47 23L-53 29Z',vgrad(-7,60,steel),ink,4);star(0,36,9);break;
 case 'twister':
  for(let i=0;i<6;i++){
   const w=56-i*8;at(Math.sin(i)*9,i*16-41,-.19,()=>{oval(0,0,w,15,hgrad(-w,w*2,['#5633e4','#fff','#62dcff','#624fff']),ink,3);line(-w*.61,-3,w*.43,-5,'white',3)})
  }star(-34,17,10);break;
 case 'thunder':
  dot(0,0,48,rad(-14,-23,75,'#ff9eff','#9237e0','#25156b'),ink,5);
  path('M-5 -54L39 -54L10 -10H42L-28 57L-12 10H-42Z',vgrad(-55,110,['white','#ffed39','#ff7e08']),ink,5);
  path('M-5 -51H32L-1 -4H28',null,'#ffffbe',4);break;
 case 'hail':
  for(let i of [-1,1,0])at(i*32,i?0:23,-.4,()=>{path('M-22 -5L0 -55L22 -3Z',vgrad(-55,52,['#fff0','#bcfbff']));orb(23,'white','#72faff','#3952dd')});
  star(-16,-35,11);break;
 default:return false
 }
 return true
}
const candyPaint=['#ff426c','#ffe85a','#2af5a2','#4fd9ff','#bb85ff','#ff8ed6'];
function toyArt(k){
 switch(k){
 case 'duck':
  path('M-50 -10Q-26 10 3 -12L36 -9C60 62 -60 62 -50 -10',vgrad(-15,60,['#fff89e','#ffdb15','#ff7801']),ink,4);
  at(10,-17,0,()=>orb(31,'#ffffc0','#ffde23','#fa8400'));
  path('M24 -14Q55 -23 55 -10Q51 7 24 -3Z','#ff7323',ink,3);
  dot(17,-23,8,ink);dot(19,-26,3,'white');
  oval(-14,16,21,11,'#ffe934','#ff9305',3);break;
 case 'bowl':
  orb(46,'#b9aaff','#5633af','#0c0a3d');
  for(let [x,y] of [[-5,-24],[15,-14],[-7,-1]])dot(x,y,7,ink,'#baa8ff',2);
  star(-25,14,7,'#ffccff');break;
 case 'die':
  rect(-42,-42,84,84,15,vgrad(-42,84,['#ffb1b4','#ff123c','#8e0030']),ink,5);
  rect(-37,-36,74,64,12,null,'#ffb599',3);
  for(const x of [-21,21])for(const y of [-22,19])dot(x,y,9,'#fff','#861243',2);
  dot(0,-2,10,'white','#861243',2);break;
 case 'yo':
  dot(0,0,43,vgrad(-42,84,plum),ink,4);dot(0,0,33,ink,'#ffbeee',3);dot(0,0,26,vgrad(-24,50,aqua));star(0,0,22);break;
 case 'topspin':
  metal(-10,-51,20,106,steel,6);
  path('M-48 -12L0 -37L48 -12L39 12L0 46L-39 12Z',hgrad(-48,96,lime),ink,4);
  oval(0,-7,50,14,hgrad(-52,104,yellow),ink,3);oval(0,-12,18,7,ink);break;
 case 'bootToy':
  path('M-46 -44H4L11 -9L46 0Q61 4 55 32H-48Z',vgrad(-45,78,red),ink,4);
  metal(-51,22,109,18,dark,6,true);metal(-51,-47,59,14,yellow,3,true);star(-22,-4,18);
  for(let i=0;i<3;i++)line(-1+6*i,-22+i*12,11+6*i,-24+i*12,'white',5);break;
 case 'banana':
  path('M-57 12L-17 -36Q-7 -47 7 -37L56 8Q67 29 44 29L-3 2L-38 35Q-59 44 -57 12Z',vgrad(-40,80,yellow),ink,4);
  for(let s of [-1,1])at(s*34,5,s*.77,()=>metal(-10,-16,20,32,red,4,true));star(-5,-15,10,'white');break;
 case 'drum':
  rect(-46,-21,92,56,9,hgrad(-46,92,red),ink,4);
  for(let i=-39;i<32;i+=26)path('M'+i+' -12l13 40 13 -40',null,'#fff1ae',5);
  metal(-50,23,100,14,yellow,5,true);oval(0,-22,49,17,'#fff0b8',ink,5);oval(0,-22,42,13,null,'#ffae09',4);break;
 case 'disco':
  dot(0,0,47,ink);c.save();c.clip();
  for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)rect(i*13,j*13,11,11,2,candyPaint[(i*4+j+36)%6]);
  c.restore();dot(0,0,46,rad(-17,-24,70,'#ffffffb0','#23305200','#00125a9a'),ink,4);star(-23,-30,16,'white');star(33,15,9,'white');break;
 case 'beach':
  dot(0,0,55,'white');c.save();c.clip();
  for(let i=0;i<6;i++)at(-10,-13,i*TAU/6,()=>path('M0 0Q15 -46 -6 -80L75 -47Q47 -47 0 0',candyPaint[i]));
  c.restore();dot(0,0,54,rad(-14,-28,79,'#ffffff99','#ffffff00','#16124468'),ink,4);dot(-10,-13,11,'white');break;
 }
}
function drawToyTrails(){
 for(const b of props){
  if(!b.toy||b===drag?.body)continue;
  const p=pos(b),age=time-b.born;
  if(b.k==='yo'&&age<2.1)line(b.origin.x,b.origin.y,p.x,p.y,'#fffad3',3);
  if(b.k==='disco'&&age<2.3)at(p.x,p.y,age*2,()=>{
   for(let i=0;i<6;i++)at(0,0,i*TAU/6,()=>path('M-3 0L-62 -350H62L3 0Z',vgrad(-350,350,[candyPaint[i]+'00',candyPaint[i]+'ae'])))
  });
  if(b.k==='topspin'&&age<2.35)oval(p.x,p.y,65,9+8*Math.sin(age*13),null,'#c5ff88ae',4)
 }
}

function weatherSkin(k){
 const sea=zone===4,pal=alloy(),col=glow();
 switch(k){
 case 'wreck':
  if(sea){
   // Spiked puffer fish on a brass chain
   for(let i=0;i<12;i++)at(0,0,i*TAU/12,()=>path('M-12 -49L-2 -69L12 -49Z',vgrad(-69,22,yellow),ink,3));
   orb(55,'#ffefa0','#ff9c16','#b72d25');
   oval(0,24,40,26,'#fff3b3');
   for(let i of [-1,1]){dot(i*22,-11,15,'#fff',ink,3);dot(i*20,-10,9,ink);dot(i*20-3,-13,3,'white')}
   oval(0,15,13,10,'#ff8460',ink,3);dot(0,15,5,ink)
  }else{
   for(let i=0;i<10;i++)at(0,0,i*TAU/10,()=>metal(-11,-63,22,28,yellow,4,true));
   orb(54,'#ffed98','#df7911','#5b2041');
   dot(0,0,44,ink,'#ffed96',3);
   for(let i=0;i<6;i++)at(0,0,i*TAU/6,()=>path('M0 -8Q-19 -15 -10 -35L5 -39L7 -23L15 -21Z',vgrad(-40,32,plum),'#f2caff',2));
   dot(0,0,15,hgrad(-14,28,yellow),ink,3);dot(0,0,7,ink)
  }break;
 case 'ball':if(sea)orb(41,'#ffffff','#ffc4ed','#724ec3');else{
   orb(41,'#fff9e8','#f174ed','#450e98');
   for(let i=0;i<5;i++)at(0,0,TAU*i/5,()=>path('M0 0L-6 -12L1 -16L-6 -32L0 -40',null,'#b8fdff',3));
   dot(0,0,10,'#fffdf5')
  }break;
 case 'hammer':metal(-12,-37,24,98,pal,6);metal(-53,-58,106,50,steel,9,true);at(0,-34,0,()=>crest(.42));break;
 case 'barrel':
  metal(-39,-51,78,102,sea?aqua:plum,14);
  for(const i of [-45,38])metal(-43,i-4,86,12,yellow,5,true);
  if(sea){
   metal(-23,-23,46,46,dark,10);
   for(const i of [-1,0,1])bubbleBead(i*11,i?8:-8,i?6:9)
  }else{
   rect(-23,-32,46,64,6,ink,'#f9ecc4',3);
   for(let i=0;i<3;i++)rect(-16,10-i*18,32,13,2,vgrad(9-i*18,13,lime));
   metal(-10,-40,20,8,steel,2)
  }break;
 case 'crate':
  metal(-44,-44,88,88,sea?yellow:steel,10,true);metal(-34,-34,68,68,dark,6);
  if(sea)for(let i of [-1,0,1])at(i*15,i?10:-10,0,()=>orb(16,'white','#ffcaffa8','#9643bf'));
  else{
   for(let i of [-1,1])metal(i*18-6,-26,12,52,yellow,4,true);
   for(let i=-2;i<=2;i++)metal(-27,i*10-4,54,8,red,3);
   dot(0,0,13,'#94eaff',ink,3);dot(-3,-3,5,'white')
  }break;
 case 'spring':
  for(let i=-1;i<=1;i++)oval(0,i*22,52,16,hgrad(-50,100,sea?red:plum),ink,4);
  oval(0,-23,41,12,ink,col,4);
  path('M-19 14L0 -3L19 14M-19 30L0 13L19 30',null,'white',6);break
 }
}
function zapLine(x,y,u,v,t,col){
 const dx=u-x,dy=v-y,d=Math.max(1,Math.hypot(dx,dy));
 c.beginPath();c.moveTo(x,y);
 for(let i=1;i<11;i++){
  const p=i/11,s=Math.sin(i*14+t*21)*Math.sin(p*Math.PI)*Math.min(d*.15,23);
  c.lineTo(x+dx*p+s*dy/d,y+dy*p-s*dx/d)
 }
 c.lineTo(u,v);c.lineWidth=10;c.strokeStyle=col+'89';c.stroke();
 c.lineWidth=3;c.strokeStyle='#fff9de';c.stroke()
}
function weatherMachines(){
 const sea=zone===4,p=pos(press),col=glow();
 at(p.x,p.y,0,()=>{
  metal(-13,-p.y,26,p.y,steel,3);
  if(sea){
   for(let i of [-1,1])at(i*12,0,0,()=>path('M0 -12Q26 -64 62 -35L36 -14L58 -12Q71 29 21 38L29 15Z',vgrad(-46,84,red),ink,4),i,1);
   dot(0,0,22,vgrad(-20,40,yellow),ink,4);dot(0,0,10,ink)
  }else{
   for(let i of [-3,-2,-1])metal(-34,i*15-9,68,11,yellow,5,true);
   metal(-69,-24,138,46,plum,9,true);metal(-74,8,148,16,yellow,4,true);
   for(let i=-2;i<=2;i++)path('M'+(i*24-10)+' -15l10 15 10 -15',null,'#ffed84',6)
  }
 });
 at(coil.x,coil.y,0,()=>{
  dot(0,0,68,rad(0,0,68,col+'96',col+'00'));
  if(sea)for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>metal(-7,-55,14,26,yellow,4));
  else for(let i of [-1,1])metal(31*i-9,-38,18,76,yellow,7,true);
  crest(.81)
 });
 if(arc>0){const t=pos(chest);if(sea)for(let i=0;i<12;i++){const u=i/12;bubbleBead(coil.x+(t.x-coil.x)*u,coil.y+(t.y-coil.y)*u+12*Math.sin(time*9+i),8+i%3)}
 else zapLine(coil.x,coil.y,t.x,t.y,time,'#ac74ff')}
}
function weatherAir(t){
 c.save();
 if(zone===4){
  rect(109,62,1036,798,125,null);c.clip();
  for(let i=0;i<4;i++){
   const x=220+i*232+57*Math.sin(t*.49+i);
   at(x,95,.27-i*.19,()=>path('M-14 0H21L131 690H-100Z',vgrad(0,690,['#afffff35','#72eeff00'])))
  }
  for(let i=0;i<32;i++){
   const q=(i*.612+t*(.063+i%5*.013))%1;
   c.globalAlpha=.64*Math.sin(q*Math.PI);
   bubbleBead(158+i*347%917+19*Math.sin(t*2+i+q*7),865-q*801,4+i%10)
  }
  c.globalAlpha=1;
  for(let i=0;i<8;i++){
   const x=(t*87+2090-52*i)%1560-110,y=422+Math.sin(t*1.7+i)*13+Math.cos(i*2.91)*68;
   at(x,y,.09*Math.cos(t*3+i),()=>{
    const tail=10+6*Math.sin(t*6+i);
    path('M-12 0L-32 -'+tail+'V'+tail+'Z','#ffbc47','#144864',2);
    oval(0,0,23,12,'#ff923f','#144864',2);
    line(-7,-9,-7,9,'#fff2c1',6);line(5,-9,5,9,'#fff2c1',5);dot(14,-2,3,ink)
   },.57+(i%4)*.12)
  }
 }else{
  const q=(t+1.2)%6.4;
  for(const x of [88,1166])glowStamp(x,240,102,98,.34+.19*Math.sin(t*3),'mist');
  if(q<.84){
   c.globalAlpha=.82*Math.sin(q/.84*Math.PI);
   zapLine(100,239,574,278,t,'#8c88ff');zapLine(574,278,1154,240,-t,'#b483ff');
   glowStamp(573,285,211,126,.51*Math.sin(q/.84*Math.PI),'mist')
  }
  c.globalAlpha=1;
  rect(133,305,988,598,32,null);c.clip();
  for(let i=0;i<6;i++)glowStamp((t*26+i*323)%1410-140,712+i%3*78,201,62,.11,'mist');
  for(let i=0;i<50;i++){
   const y=(i*163.37+t*(388+i%5*58))%605+305,x=(i*453.21+i*i*12.27-y*.27+1111)%1050+125;
   line(x,y,x-5,y+19,'#c6dcff5c',2.3)
  }
 }
 c.restore()
}
function weatherArt(f,a){
 const k=f.k,u=clamp(a/f.d,0,1),p=pos(chest);
 if(k==='bubble'){
  const t=f.caught?p:f;
  bubbleBead(t.x,t.y-46,157+5*Math.sin(time*7));
  for(let i=0;i<9;i++)bubbleBead(t.x+Math.sin(i*4)*146,t.y+70-((i*.72+a)%1)*302,7+i)
 }else if(k==='sonar'){
  for(let i=0;i<3;i++){
   const r=u*366-i*60;if(r>0)dot(f.x,f.y,r,null,i%2?'#8bfff8':'#3dffb5',6)
  }
 }else if(k==='thunder'){
  zapLine(f.x-62,0,f.x,f.y,time,'#ac6aff');zapLine(f.x+127,0,f.x,f.y,-time,'#ffbf3b');
  at(f.x,f.y,0,()=>toolImage('thunder'),.76)
 }else if(k==='twister'){
  for(let i=0;i<16;i++){
   const z=(i/16+a*.78)%1;
   oval(f.x+Math.sin(z*10+a*7)*24,F*(1-z),26+z*154,6+22*z,'#cac6ff36',i%2?'#affaff':'#d2afff',4)
  }
 }else if(k==='anchorDrop'){
  const y=Math.min(1,(a/.46)**2)*f.y;
  line(f.x,0,f.x,y,'#d0fcff',6);at(f.x,y,0,()=>toolImage(k),1.4)
 }else if(k==='hail'){
  for(let i=0;i<5;i++){
   const q=(a-i*.15)/.4;if(q<0||q>1)continue;
   at(clamp(f.x+((i*3)%5-2)*81,32,W-32),q*f.y,-.3,()=>toolImage('hail'),.69)
  }
 }
}
function chainArt(){
 const q=roomFX.secret.sequence;if(!q)return;
 const t=q.t,p=pos(chest),reach=clamp(Math.min(t*1.6,(2.72-t)*1.9),0,1);
 c.save();c.globalAlpha=reach;
 if(zone===4){
  // Suckers sit on the inside curve of two independently curling arms.
  for(let s of [-1,1]){
   let last;
   for(let i=0;i<=26;i++){
    const u=i/26, x=(W/2+s*W*.32)*(1-u)+(p.x+s*77)*u+Math.sin(u*7+t*5)*64*u;
    const y=F+70-(F+164-p.y)*u*reach+u*30*Math.cos(t*6+i*.25),r=47-36*u;
    if(last){line(last.x,last.y,x,y,'#381566',2*r+10);line(last.x,last.y,x,y,'#ac38b7',2*r+4)}
    dot(x,y,r,'#c045b6');
    if(i%2===0)dot(x-s*r*.65,y,r*.32,'#ffb684','#903156',2);
    last={x,y}
   }
  }
 }else{
  const nodes=[roomFX.port,pos(press),roomFX.light,pos(ball),coil,p];
  for(let i=1;i<nodes.length;i++)if(t>i*.19){
   const a=nodes[i-1],b=nodes[i];zapLine(a.x,a.y,b.x,b.y,t+i,i%2?'#a28fff':'#ffdf6a')
  }
 }
 c.restore()
}
