'use strict';
// The second rack has five aimable launchers and five physical gadgets.
const arsenal=[
 ['salvo','Missiles',146,106,-.4],['pulse','Blaster',137,104,-.38],
 ['frost','Freeze',138,108,-.28],['scatter','Pop gun',135,104,-.46],
 ['laser','Laser',144,108,-.38],['saw','Buzzsaw',116,116,0],
 ['anvil','Anvil',131,103,-.1],['vortex','Vortex',128,125,-.36],
 ['mine','Mine',116,112,.18],['bumper','Pinball',112,112,-.08]
];
tools.push(...arsenal);
for(const t of arsenal)toolByKey[t[0]]=t;
const guns=new Set(arsenal.slice(0,5).map(t=>t[0]));
let rackPage=0,roomFX;
const plum=['#471d80','#ac56ff','#ffb0ff','#af33fa','#6018ba','#2a1061'];
const lime=['#248100','#a8fe09','#ffffa1','#71df08','#108251','#004932'];
const tint={salvo:'#ffb324',pulse:'#36faff',frost:'#d2ffff',scatter:'#c5ff26',laser:'#ff477e'};
function drawGun(k){
 const shell={salvo:yellow,pulse:aqua,frost:steel,scatter:lime,laser:red}[k];
 at(-23,22,.29,()=>{metal(-13,-19,26,46,dark,7);metal(-15,15,30,12,shell,4,true);
 for(let i=-8;i<11;i+=7)line(-10,i,10,i,'#6990a9',3)});
 metal(-18,4,41,20,steel,9,true);
 if(k==='salvo'){
  metal(-57,-27,91,54,dark,10,true);metal(-44,-34,27,68,yellow,6);
  stripes(-42,-17,23,32);metal(-62,-32,16,64,steel,5);
  for(let y of [-22,0,22])at(28,y,0,()=>{
   metal(-13,-10,36,20,steel,3,true);metal(-9,-11,9,22,dark,3);
   path('M20 -9 Q32 -10 43 0 Q32 10 20 9Z',vgrad(-9,18,red),ink,2)
  });bolt(-31,-25);bolt(-31,24);return
 }
 metal(-50,-22,88,41,shell,11,true,ink,3);
 metal(-55,-16,11,29,dark,4,true);
 if(k==='pulse'){
  metal(-25,-34,49,13,steel,5,true);
  for(let i=0;i<3;i++)metal(17+i*10,-23,11,41,dark,3);
  metal(43,-19,15,34,yellow,3);metal(56,-14,9,24,steel,2)
 }else if(k==='scatter'){
  for(let y of [-12,7]){metal(12,y-10,48,20,dark,4,true);metal(46,y-12,13,24,yellow,3,true)}
  dot(-18,-28,16,rad(-24,-36,23,'white','#b7ff11','#228400'),ink,3)
 }else if(k==='laser'){
  metal(-23,-35,40,12,dark,3,true);metal(11,-38,10,17,steel,3);
  metal(16,-11,49,20,dark,3,true);line(20,-2,62,-2,'#ff4773',6);
  for(let y of [-13,11])metal(14,y-5,37,10,steel,3,true);
  metal(54,-15,10,28,red,4)
 }else{
  metal(-35,-37,46,17,aqua,6,true);metal(14,-14,45,26,aqua,3,true);
  for(let i=0;i<4;i++)metal(18+i*11,-21+i*2,8,42-i*4,steel,3);
  metal(56,-10,10,20,dark,2)
 }
 dot(-18,-2,17,vgrad(-19,34,steel),ink,2);dot(-18,-2,13,'#042341',ink,2);
 if(k==='frost')for(let i=0;i<3;i++)at(-18,-2,i*TAU/6,()=>line(0,-10,0,10,'#93ffff',3));
 else at(-18,-2,0,()=>path('M1 -11L-7 2H-1L-4 11L8 -3H2L6 -11Z',tint[k],'white',1.2));
 bolt(-42,-7,3)
}
function gadgetArt(k){
 if(toySpecs.has(k))return toyArt(k);
 if(exclusive.has(k))return zoneArt(k);
 if(guns.has(k)){drawGun(k);return}
 if(k==='anvil'){
  path('M-37 -39H56V-12Q13 -9 34 19L53 29V41H-45V28L-24 16Q-13 0 -28 -10Q-54 -12 -67 -36H-37Z',vgrad(-39,80,['#637fa2','#283855','#0d1d36','#43678c','#192541']),ink,3);
  metal(-40,-43,99,19,steel,3,true);metal(-48,28,104,15,steel,3,true);
  line(-60,-31,-34,-29,'#a3cce8',3);textAt('1T',4,2,30,'#ffc63a',ink,4);return
 }
 if(k==='saw'){
  for(let i=0;i<14;i++)at(0,0,i*TAU/14,()=>path('M-13 -41L6 -57L8 -37Z',hgrad(-12,21,steel),ink,2));
  dot(0,0,43,vgrad(-42,85,steel),ink,2);dot(0,0,34,vgrad(-35,70,yellow),ink,2);
  for(let i=0;i<6;i++)at(0,0,i*TAU/6,()=>dot(0,24,5,ink));
  joint(16);return
 }
 if(k==='vortex'){
  for(let i=0;i<3;i++)at(0,0,i*TAU/3,()=>path('M-30 9Q-73 -43 26 -54Q-30 -35 -3 -9Z',vgrad(-55,58,plum),ink,2));
  dot(0,0,38,rad(0,0,38,'#030725','#170637','#bb42fe','#f8eaff','#7c11de'),ink,2);
  oval(0,0,56,15,null,'#6ffbff',4);dot(0,0,24,'#080b23');return
 }
 if(k==='mine'){
  for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>{metal(-7,-54,14,21,steel,4);metal(-9,-55,18,8,red,4,true)});
  dot(0,0,42,rad(-17,-23,68,'#90bad9','#263d57','#061124'),ink,3);
  for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>bolt(0,32));
  dot(0,0,23,vgrad(-23,46,yellow),ink,2);dot(0,0,17,rad(-4,-5,22,'#ffeeaa','#ff3b06','#8a0417'),ink,2);return
 }
 if(k==='bumper'){
  dot(0,0,52,vgrad(-54,108,steel),ink,3);
  dot(0,0,44,vgrad(-42,84,red),ink,3);
  for(let i=0;i<10;i++)at(0,0,i*TAU/10,()=>dot(0,36,3,'#ffed7e'));
  dot(0,-3,29,rad(-12,-18,45,'#73eeff','#006fd4','#03165a'),ink,3);star(0,-3,22);return
 }
 if(k==='duct'){
  metal(-75,-22,150,44,steel,4,true,ink,3);
  for(let x=-59;x<65;x+=13)metal(x,-24,6,48,steel,2,true,ink,1);
  for(let x of [-70,70]){metal(x-8,-29,16,58,yellow,4,true);bolt(x,-20);bolt(x,20)}
  metal(-27,-21,54,42,dark,6,true);
  for(let y=-12;y<=12;y+=8)line(-20,y,20,y,'#88edff',3)
 }
}
function roomSetup(){
 roomFX={secret:freshSecret(),breaches:[],leaks:[],fields:[],shots:[],guns:[],marks:[],steam:0,ice:0,shock:0,lampCD:0,soundLock:0,pan:0};
 placeFittings();
 let d=roomFX.duct=make('static',roomFX.port.x,roomFX.port.y,'duct');
 box(d,146,44,1.3,.42);d.radius=74
}
function placeFittings(){
 const r=roomFX;
 r.light={x:W/2,y:compact?(F-66)*.210:(F-66)*.185};
 if(zone)r.light.y=Math.max(compact?230:161,r.light.y);
 r.port={x:compact?113:W*.147,y:compact?F*.53:Math.min(F-245,F*.565)};
 if(r.duct?.isStatic())r.duct.setTransform(v(r.port.x,r.port.y),0)
}
function breakVent(dx,dy){
 const r=roomFX,d=r.duct;
 if(!d.isStatic())return;
 reserveSlot();d.tidy=true;
 d.setType('dynamic');d.prop=true;d.born=time;props.push(d);
 impulse(d,dx||5,dy||2);d.setAngularVelocity(-6);
 if(zone)rupture();else{r.steam=3.4;signalSecret('steam')}shake=7;burst(r.port.x,r.port.y,17,'bolt');clang(.7);noise(.8,.32,3600);
}
function zapLamp(){
 const r=roomFX,l=r.light;
 if(r.lampCD>0)return;
 if(zone)return wreckCeiling();
 signalSecret('power');r.shock=.49;r.lampCD=1.25;
 wakeBot();bot.shock=.59;bot.dizzy=1.15;
 const s=pos(chest).x>l.x?1:-1;
 for(const p of parts)p.setLinearVelocity(V(s*rand(5,9),rand(12,18)));
 chest.setAngularVelocity(s*15);burst(l.x,l.y,21);award(l.x,l.y+50,125);shake=6;
 noise(.42,.29,5100);chirp(1180,105,.44,.04,'sawtooth');chirp(200,920,.32,.055,'triangle',.12)
}
function bounce(s,b){
 if(s.pulse>0||time<lastLaunch+.42||s.bursts===0)return;
 if(b.robot&&drag?.body?.robot){drag.onSpring=s;return}
 let p=pos(s);
 if(b.robot)wakeBot();
 if(zone===1&&b.robot)signalSecret('heat');
 s.pulse=.44;s.cool=time+.31;s.bursts=(s.bursts??3)-1;lastLaunch=time;
 const speed=clamp(Math.sqrt(2*23*(F-80)/P)*1.16,23,38);
 const drift=clamp((W/2-pos(b).x)/37,-9,9);
 for(let q of b.robot?parts:[b])q.setLinearVelocity(V(drift+rand(-1.3,1.3),-speed));
 b.setAngularVelocity(drift<0?-9:9);boing();chirp(225,1280,.35,.06,'triangle');
 burst(p.x,p.y-35,22);shake=5;
 if(b.robot){bot.shock=.54;award(p.x,p.y-70,90)}
}
function smashMark(x,y){
 let a=roomFX.marks;
 a.push({x,y,angle:rand(0,TAU),size:rand(.6,1.2)});
 if(a.length>9)a.shift()
}
function addGadget(b,k){
 if(toySpecs.has(k))return makeToy(b,k);
 switch(k){
 case 'anvil':box(b,107,78,4.1,.12);break;
 case 'saw':shape(b,Circle(48/P),1.8,.45);b.setAngularVelocity(20);break;
 case 'mine':shape(b,Circle(45/P),1.6,.35);break;
 case 'bumper':shape(b,Circle(51/P),2.1,.93);break;
 case 'vortex':shape(b,Circle(35/P),2,.5);b.fuse=2.4;break;
 default:throw Error('Unknown workshop item '+k)
 }
}
function gadgetImpact(o,body,x,y){
 if(o.toy)return toyImpact(o,body,x,y);
 if(o.k==='bumper'&&time>=(o.next||0)){
  o.next=time+.25;o.pulse=.3;boing();starBurst(x,y);
  let dx=pos(body).x-pos(o).x;
  for(let q of parts)impulse(q,Math.sign(dx||1)*17,-15)
 }
 if(o.k==='saw'){burst(x,y,16);noise(.27,.22,3000);for(let q of parts)impulse(q,Math.sign(pos(body).x-pos(o).x)*8,-7)}
 if(o.k==='anvil'){shake=10;clang(.5)}
}
function starBurst(x,y){burst(x,y,14);effects.push({type:'ring',x,y,vx:0,vy:0,d:.31,life:.31})}


// Aiming uses world coordinates. Each shot sweeps its entire travel segment.
function muzzle(target){
 // Shoot down at the left duct so the wrecking ball cannot block the sight line.
 if(roomFX.duct.isStatic()&&dist(target,roomFX.port)<94)
  return {x:Math.max(92,roomFX.port.x+134),y:Math.max(135,roomFX.port.y-183)};
 let side=target.x>W*.5?1:-1;
 return {x:side===1?87:W-87,y:clamp(target.y-106,158,F-95)}
}
function armGun(k,target){
 const r=roomFX;
 if(r.guns.length>=5)r.guns.shift();
 const p=muzzle(target||pos(chest));
 r.guns.push({...p,k,target,next:time,n:{pulse:6,laser:1,scatter:1,frost:1,salvo:3}[k],kick:0,life:.7});
 return r.guns[r.guns.length-1]
}
function fire(g){
 let target=g.target||pos(chest),k=g.k;
 g.a=Math.atan2(target.y-g.y,target.x-g.x);g.kick=1;g.life=.42;
 g.next=time+(k==='salvo'?.19:.083);g.n--;
 const pitch=k==='salvo'?130:k==='pulse'?880:k==='frost'?1600:k==='laser'?1050:390;
 chirp(pitch,k==='frost'?2400:88,.23,.09,'triangle');noise(.16,.13,2400);
 for(let j of k==='scatter'?[-.31,-.15,0,.15,.31]:[0]){
  let a=g.a+j,dx=Math.cos(a),dy=Math.sin(a);
  let x=g.x+dx*73,y=g.y+dy*73;
  const s={x,y,dx,dy,ox:x,oy:y,k,life:1.8,aim:g.target,auto:!g.target,turns:2};
  if(roomFX.shots.length>=36)roomFX.shots.shift();
  roomFX.shots.push(s);burst(x,y,4)
 }
}
function hitShot(s,b){
 const {x,y,k}=s;
 burst(x,y,k==='pulse'?5:13);
 if(zone&&b===roomFX.light)zapLamp();
 if(b===roomFX.duct)breakVent(s.dx*9,s.dy*7);
 if(k==='salvo'){
  explode({k:'salvo',getPosition:()=>v(x,y)});smashMark(x,y);return
 }
 if(!b){fracture(x,y,k==='laser'?2:1,!s.auto);smashMark(x,y);return}
 if(b.robot){
  const power={laser:25,pulse:5,scatter:9,frost:4}[k];
  wakeBot();bot.shock=.5;
  if(k==='frost'){
   roomFX.ice=1.45;if(zone===2)signalSecret('cold');chirp(690,1980,.45,.08);starBurst(x,y);
   for(let q of parts){q.setLinearVelocity(V(s.dx*3,-2));q.setAngularVelocity(0)}
  }else{
   if(roomFX.ice>0){roomFX.ice=0;burst(x,y,19,'shard');chirp(1880,330,.3)}
   for(let q of parts)impulse(q,power*s.dx,power*s.dy-power*.84);
   b.setAngularVelocity(9*s.dx);
   if(k==='laser'){crack(24,x,y,b);shake=8;smashMark(x,y)}
  }
  award(x,y,k==='pulse'?20:k==='scatter'?30:85);
 }else if(b.prop){
  damage(b,14);
  impulse(b,s.dx*13,s.dy*10-5);b.setAngularVelocity(9*s.dx);
  if(b.k==='mine'||b.k==='barrel')b.destroy=true
 }
}
function stepShot(s,dt){
 if((s.life-=dt)<=0||s.beam)return;
 let k=s.k,homing=k==='salvo',laser=k==='laser';
 let goal=s.aim||pos(chest);
 if(homing){let a=Math.atan2(goal.y-s.y,goal.x-s.x);s.dx=Math.cos(a);s.dy=Math.sin(a)}
 let len=laser?W+F:dt*(homing?1060:k==='scatter'?1240:1880);
 let nearest=len+1,victim=null;
 function test(p,r,body){
  let dx=p.x-s.x,dy=p.y-s.y;
  const along=dx*s.dx+dy*s.dy,side=dx*s.dy-dy*s.dx;
  if(Math.abs(side)>r||along<0)return;
  const t=Math.max(0,along-Math.sqrt(r*r-side*side));
  if(t<=len&&t<nearest){nearest=t;victim=body}
 }
 for(const b of parts)test(pos(b),b.radius+7,b);
 if(zone&&!s.auto&&roomFX.lampCD<=0)test(roomFX.light,55,roomFX.light);
 const vent=roomFX.duct;
 if(vent.isStatic())for(let off of [-50,0,50])test({x:roomFX.port.x+off,y:roomFX.port.y},31,vent);
 if(!s.auto){
  for(const b of props)if(!b.destroy)test(pos(b),Math.min(55,b.radius),b);
  // A manually aimed shot can hit the backdrop, unless a body blocks it.
  const remaining=dist(s,goal);
  if(k!=='scatter'&&remaining<=len&&nearest>remaining){nearest=remaining;victim=null}
 }
 s.x+=s.dx*Math.min(nearest,len);s.y+=s.dy*Math.min(nearest,len);
 const outX=s.x<5||s.x>W-5,outY=s.y<5||s.y>F-5;
 if(nearest>len&&!outX&&!outY)return;
 if(outX||outY){
  if(laser){
   const d=Math.min(((s.dx>0?W:0)-s.ox)/(s.dx||.000001),s.dy?((s.dy>0?F:0)-s.oy)/s.dy:Infinity);
   s.x=s.ox+s.dx*d;s.y=s.oy+s.dy*d
  }
  s.x=clamp(s.x,5,W-5);s.y=clamp(s.y,5,F-5);
  if(k==='scatter'&&s.turns-->0&&!victim){if(outX)s.dx*=-1;if(outY)s.dy*=-1;burst(s.x,s.y,3);return}
 }
 hitShot(s,victim);
 if(laser){s.beam=true;s.life=.19}else s.life=0
}
function extrasStep(dt){
 leaks(dt);if(zone)zoneStep(dt);
 const r=roomFX;
 r.shock-=dt;r.lampCD-=dt;r.steam-=dt;
 if(r.ice>0){
  r.ice-=dt;
  if(r.ice<=0||drag?.body?.robot){
   r.ice=0;const p=pos(chest);burst(p.x,p.y,20,'shard');chirp(1480,550,.28,.07)
  }else{
   for(const b of parts){const u=b.getLinearVelocity();b.setLinearVelocity(V(u.x*.85,u.y*.85-gravity()*dt));b.setAngularVelocity(0)}
  }
 }
 if(started&&(time<activeUntil||drag)&&r.lampCD<=0){
  if(parts.some(b=>dist(pos(b),r.light)<b.radius+48&&(!(r.secret.flood||r.secret.lava)||b.getLinearVelocity().length()>(r.secret.lava?16:10))))zapLamp()
 }
 if(r.steam>0){
  for(let b of [...parts,...props]){
   let p=pos(b);
   if(p.x>r.port.x+15&&p.x<r.port.x+290&&Math.abs(p.y-r.port.y)<57){
    if(b.robot&&bot.mode==='idle')wakeBot();
    impulse(b,dt*42,-dt*27)
   }
  }
 }
 for(let b of props){
  if(b===drag?.body)continue;
  if(b.toy)toyStep(b,dt);
  if(b.k==='saw'&&time-b.born<3.6)b.setAngularVelocity(22);
  if(b.k==='bumper'&&time-b.born<2.7&&b.on&&!b.next&&b!==drag?.body){
   let dx=pos(chest).x-pos(b).x;
   if(Math.abs(dx)>50)impulse(b,Math.sign(dx)*dt*37,0)
  }
  if(b.k==='vortex'){
   if((b.fuse-=dt)<=0){b.destroy=true;continue}
   let p=pos(b);
   for(let q of [...parts,...props]){
    if(q===b||q===drag?.body)continue;
    let o=pos(q),d=dist(p,o);
    if(d>475||d<15)continue;
    if(q.robot&&bot.mode==='idle')wakeBot();
    let f=dt*(1-d/540)/d;
    impulse(q,((p.x-o.x)*66-(p.y-o.y)*36)*f,((p.y-o.y)*66+(p.x-o.x)*36)*f-20*dt)
   }
  }
 }
 for(let g of r.guns){
  if(g.n>0&&time>=g.next)fire(g);
  g.kick=Math.max(0,g.kick-8*dt);g.life-=dt
 }
 r.guns=r.guns.filter(g=>g.life>0||g.n>0);
 for(let s of r.shots)stepShot(s,dt);
 r.shots=r.shots.filter(s=>s.life>0)
}
function lightning(a,b){
 let pts=[a];for(let i=1;i<11;i++)pts.push({x:a.x+(b.x-a.x)*i/11+rand(-13,13),y:a.y+(b.y-a.y)*i/11+rand(-13,13)});
 pts.push(b);
 for(let [col,w] of [['#1679ff66',18],['#31eaff',7],['#ffffff',3]]){
  c.beginPath();for(let p of pts)c.lineTo(p.x,p.y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
}
function drawFittings(){
 const r=roomFX,l=r.light,p=r.port;
 for(let m of r.marks)at(m.x,m.y,m.angle,()=>{
  dot(0,0,55,rad(0,0,55,'#00061bd1','#0b09148c','#11030000'));
  for(let i=0;i<7;i++)at(0,0,i*.91,()=>path('M4 0L20 3L27 -2L43 2',null,'#1b152160',2))
 },m.size);
 drawBreaches();
 if(zone)return zoneFittings();
 // The two pipe sockets remain when the coupler breaks free.
 at(p.x,p.y,0,()=>{
  rect(-90,-30,180,70,12,'#03091b88');
  for(let x of [-66,66]){
   dot(x,3,33,vgrad(-30,65,steel),ink,3);dot(x,2,24,'#041021',ink,3);
   for(let j=0;j<6;j++)bolt(x+28*Math.cos(j*TAU/6),3+28*Math.sin(j*TAU/6),3)
  }
  if(r.duct.isStatic())toolImage('duct',time,false);
  else if(r.steam>0){
   c.save();
   for(let i=0;i<13;i++){
    let t=(time*1.9+i*.153)%1,x=61+t*229,y=-t*t*32+Math.sin(i*17)*t*45;
    c.globalAlpha=(1-t)*Math.min(1,r.steam)*.48;
    dot(x,y,13+45*t,rad(x,y,13+45*t,'#ddffff','#bdfbff00'))
   }c.restore()
  }
 });
 // A glass bulb and copper rim sit in front of the painted shade.
 at(l.x,l.y,0,()=>{
  let hot=r.shock>0;
  dot(0,3,94,rad(0,3,94,hot?'#3feaff':'#ffb72d77','#ffc51c00'));
  oval(0,-4,55,11,'#402513','#ffc56a',3);
  dot(0,3,22,rad(-6,-3,31,'#fff',hot?'#adfeff':'#fff9ad',hot?'#168dff':'#ff9b13'),hot?'#bbfaff':'#ffde75',2);
  for(let x of [-1,1])at(0,0,0,()=>path('M30 -6Q30 33 0 29M15 -5Q20 29 0 29',null,'#754320',3),x,1);
  metal(-55,-13,110,12,yellow,6,true,'#5b3115',2);
  line(-26,19,26,19,'#a7621f',3)
 });
}
function sight(p){
 let a=Math.sin(time*6)*2+34;
 c.save();c.setLineDash([5,6]);let m=muzzle(p);line(m.x,m.y,p.x,p.y,'#ffef9b',3);c.restore();
 for(let [col,w] of [[ink,7],['#fff993',3]]){
  dot(p.x,p.y,a,null,col,w);
  for(let i=0;i<4;i++)at(p.x,p.y,i*TAU/4,()=>line(0,a-9,0,a+11,col,w))
 }
}
function drawArsenal(){
 const r=roomFX;
 if(r.shock>0){
  lightning(r.light,pos(head));
  for(let i=0;i<3;i++)lightning(pos(parts[i*4+2]),pos(chest))
 }
 if(r.ice>0){
  const p=pos(chest);
  at(p.x,p.y,chest.getAngle(),()=>{
   path('M-93 -157L-46 -202L47 -203L92 -135L78 49L32 91L-58 81L-98 34Z',vgrad(-202,285,['#efffff9c','#35d5ff50','#137ff7a8']),'#b7ffff',5);
   path('M-93 -157L-42 -147L-46 -202M-98 34L-47 10L-58 81M92 -135L52 -100L47 -203M78 49L45 12L32 91M-42 -147L-47 10M52 -100L45 12',null,'#defbffb8',3);
   star(-69,-153,10,'#fff');star(69,2,9,'white')
  })
 }
 for(const g of r.guns){
  const a=g.a||0;
  c.save();c.globalAlpha=clamp(g.life*6,0,1);
  at(g.x-Math.cos(a)*g.kick*17,g.y-Math.sin(a)*g.kick*17,a,()=>{
   toolImage(g.k,time,true);
   if(g.kick>.05){dot(70,0,37*g.kick,rad(70,0,37,'white',tint[g.k],'#ffe50000'));star(71,0,18*g.kick)}
  },1,Math.cos(a)<0?-1:1);c.restore()
 }
 for(let s of r.shots){
  let col=tint[s.k];
  if(s.beam){
   for(let [w,color] of [[27,col+'55'],[13,col],[5,'white']])line(s.ox,s.oy,s.x,s.y,color,w*s.life/.19);
  }else if(s.k==='salvo'){
   at(s.x,s.y,Math.atan2(s.dy,s.dx)+Math.PI/2,()=>toolImage('rocket',time,true),.58)
  }else{
   line(s.x,s.y,s.x-35*s.dx,s.y-35*s.dy,col+'88',12);
   dot(s.x,s.y,15,rad(s.x,s.y,15,'white',col,col+'00'));dot(s.x,s.y,5,'white');
   if(s.k==='frost')for(let i=0;i<3;i++)at(s.x,s.y,time*5+i*TAU/6,()=>line(0,-16,0,16,'#b4ffff',4))
  }
 }
}


function drawCastShadows(){
 const l=roomFX.light;
 if(roomFX.secret.flight)return;
 // Window light on the wall, small cast shadows and a moving reflection on the steel floor.
 c.save();
 const lit=roomFX.shock>0;
 if(!zone||roomFX.lampCD<=0){
 const edge=zone?zones[zone].color+'00':lit?'#7dfaff00':'#ffbe5400';
 c.beginPath();c.moveTo(l.x-44,l.y+7);c.lineTo(l.x+44,l.y+7);
 c.lineTo(l.x+W*.28,F);c.lineTo(l.x-W*.28,F);c.closePath();
 paint(grad(0,l.y,0,F,zone?zones[zone].color+'40':lit?'#58eaff82':'#ffdc9e35',edge));
 }
 const p=pos(chest),h=pos(head);
 const dx=clamp((p.x-l.x)*.084,-40,40)+7;
 c.globalAlpha=.26;
 for(let b of [...props,chest,head]){
  const a=pos(b),size=b.radius||38;
  at(a.x+dx,Math.min(F-34,a.y+size*.28),b.getAngle(),()=>{
   sprite('cast',124,124,()=>dot(0,0,61,rad(0,0,62,'#000615','#00091d','#01091900')))
  },size*.023)
 }
 c.globalAlpha=.24*clamp(1-(F-h.y-185)/220,0,1);
 at(h.x,F-8,0,()=>dot(0,0,1,rad(0,0,1,'#44edff','#1dd3fe00')),109,20);
 c.restore()
}
