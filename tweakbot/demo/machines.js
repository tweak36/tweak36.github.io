'use strict';
// The rack and world use the same skins. Keep the Workshop's original art.
const roomLabels=[{}, {spring:'Bellows',barrel:'Fuel',crate:'Ore'}, {spring:'Floe',barrel:'Coolant',crate:'Ice cube'}, {spring:'Warp pad',barrel:'Plasma',crate:'Cargo'}, {spring:'Buoy',barrel:'Air tank',crate:'Pearls'}, {spring:'Surge',barrel:'Battery',crate:'Dynamo'},{spring:'Jaw',barrel:'Potion',crate:'Chest'},{spring:'Fern',barrel:'Magma',crate:'Fossil'}];
const skinKeys=new Set(['hammer','spring','crate','barrel','ball','wreck']);
function alloy(){return [steel,yellow,aqua,plum,aqua,yellow,plum,lime][zone]}
function glow(){return ['#6bfaff','#ff9727','#69faff','#ea89ff','#57ffe2','#ffdb49','#86ffcf','#baff58'][zone]}
function crest(scale){
 at(0,0,0,()=>toolImage(['','geyser','drift','nova','sonar','thunder'][zone]),scale)
}
function frostFacet(x,y,w,h){
 at(x,y,0,()=>{
  path('M-22 -27L-9 -49H11L24 -26L15 9L0 50L-20 10Z',hgrad(-22,46,['#2455bb','#57ffff','#dfffff','#3fc8ff','#174ba5']),'#092e67',3);
  path('M-22 -27L-6 -18L-9 -49L11 -49L-6 -18L24 -26L15 9L-6 -18L0 50L-20 10Z','#379df195','#cfffff',1.6);
  path('M-22 -27L-9 -49L-6 -18Z','#e4ffff');line(-7,-16,-1,40,'#fff',2.2)
 },w/46,h/100)
}
function skin(k){
 if(zone===7)return paleoSkin(k);
 if(zone===6)return hauntedSkin(k);
 if(zone>=4)return weatherSkin(k);
 const pal=alloy(),col=glow();
 if(k==='wreck'){
  if(zone===1){
   for(let i=0;i<12;i++)at(0,0,i*TAU/12,()=>{
    path('M-16 -42L-13 -58L9 -67L3 -54L16 -42Z',vgrad(-67,25,['#fff7ac','#ffb600','#e93a00','#431321']),ink,2.6);
    path('M-11 -56L7 -66',null,'#fff5ac',2)
   });
   dot(0,0,48,vgrad(-48,96,steel),ink,4);dot(0,0,41,vgrad(-41,82,dark),ink,2);
   for(let i=0;i<7;i++)at(0,0,i*TAU/7,()=>rect(-6,-39,13,14,5,'#ff8821','#ffdd42',2));
   dot(0,0,24,rad(-7,-7,32,'white','#ffde42','#ff5803','#711112'),ink,3);joint(15)
  }else if(zone===2){
   for(let i=0;i<7;i++)at(0,0,i*TAU/7,()=>frostFacet(0,39,34,60));
   frostFacet(0,0,82,89);at(0,0,.5,()=>crest(.45));star(-17,-16,8,'white')
  }else{
   at(0,0,-.38,()=>{
    oval(0,0,79,23,null,ink,14);oval(0,0,79,23,null,'#ffb967',9);
    dot(0,0,53,rad(-18,-22,75,'#fcffff','#af95ff','#7253d6','#271565','#0a0927'),ink,3);
    c.save();c.clip();for(let j=-3;j<5;j++)path('M-57 '+(j*15)+'q70 22 118 -7',null,j%2?'#f4b9ff88':'#4a197888',j===-1?10:5);c.restore();
    for(let [w,s] of [[15,ink],[10,'#ed6735'],[6,'#ffe58d']])path('M-79 0C-79 32 79 32 79 0',null,s,w);
    dot(-23,-22,8,'#fff9');star(-29,-29,8,'#fff')
   })
  }
 }else if(k==='ball'){
  if(zone===3){
   dot(0,0,41,rad(-16,-19,61,'#f9dcff','#916ff1','#472bb2','#110b47'),ink,3);
   for(let i=0;i<3;i++)at(0,0,i*TAU/3,()=>oval(0,0,16,36,null,'#89ffff',3));
   dot(0,0,11,'white','#b4ffff',4)
  }else at(0,0,0,()=>toolImage(zone===1?'slag':'snow'),.86)
 }else if(k==='hammer'){
  metal(-9,-36,18,94,pal,7);metal(-12,14,24,47,dark,5,true);
  if(zone===2)at(0,-33,1.42,()=>frostFacet(0,0,51,112));
  else{
   metal(-46,-56,92,43,dark,10,true);
   for(const x of [-48,29])metal(x,-62,19,53,pal,7,true);
   at(0,-36,0,()=>crest(.38))
  }
 }else if(k==='spring'){
  if(zone===1){
   for(let i=0;i<4;i++)metal(-38,-23+i*12,76,13,red,7,true);
   for(let y of [-31,31])metal(-52,y-10,104,20,yellow,6,true)
  }else if(zone===2){
   for(let i of [-1,1])frostFacet(25*i,1,35,68);
   rect(-53,-40,106,22,11,vgrad(-40,22,['#fff','#e8ffff','#39c9ff']),ink,3);
   metal(-50,23,100,17,aqua,5,true)
  }else{
   for(let i of [-1,0,1])oval(0,i*28,51,13,vgrad(i*28-13,26,plum),ink,3);
   for(let i of [-1,0,1])oval(0,i*28-4,40,7,ink,'#71ffff',3)
  }
  path('M-14 8L0 -6L14 8',null,ink,12);path('M-14 8L0 -6L14 8',null,'#fff',6)
 }else if(k==='barrel'){
  metal(-35,-49,70,99,dark,19);
  rect(-29,-36,58,72,14,hgrad(-29,58,zone===1?['#8b1700','#ff4518','#ffcb29','#b2160a']:zone===2?['#0b58ba','#88ffff','#34dfff','#034499']:['#351187','#ff7cfd','#bd39f7','#522992']),ink,2);
  for(let y of [-45,45])metal(-41,y-9,82,18,pal,5,true);
  for(let x of [-36,28])metal(x,-38,8,76,steel,3);
  line(-19,-28,-19,-13,'#fffc',4);dot(0,0,23,ink,col,3);crest(.35)
 }else if(k==='crate'){
  if(zone===2){
   rect(-44,-44,88,88,12,vgrad(-44,88,['#f5ffff','#83f6ff','#2492f1','#1464b6']),ink,3);
   path('M-42 -32L-27 -22L28 -26L41 -37L32 27L41 40L-34 41L-25 29L-27 -22L-38 22Z','#e3ffff6e','#e2ffff',2);
   path('M-29 -41H21L-39 13V-31Z','#fff9');crest(.54);star(25,-24,10,'white')
  }else{
   metal(-44,-44,88,88,zone===1?dark:steel,10,true);
   rect(-36,-36,72,72,7,zone===1?'#43131c':'#211547',ink,3);
   if(zone===1){
    for(let x of [-23,0,23])rect(x-7,-28,14,56,7,vgrad(-28,56,['#f44','#fff881','#ff7400']),ink,3);
    for(let y of [-31,22])metal(-43,y,86,10,pal,2,true)
   }else{
    for(let i of [-1,1])at(0,0,i*.785,()=>metal(-7,-51,14,102,pal,4));
    dot(0,0,17,ink,'#b7e4ff',3);crest(.26)
   }
   for(let x of [-37,37])for(let y of [-37,37])bolt(x,y,4)
  }
 }
}
function skinSprite(k){sprite('skin-'+zone+k,172,172,()=>skin(k))}
function tether(){
 const p=pos(ball),length=Math.hypot(p.x-anchor.x,p.y)-36;
 at(anchor.x,0,Math.atan2(p.y,p.x-anchor.x)-Math.PI/2,()=>{
  if(zone>=4){
   line(0,0,0,length,ink,14);line(0,0,0,length,glow(),7);
   for(let i=0;i<length;i+=26)metal(-9,i,18,10,zone===4?yellow:dark,4,true)
  }else if(zone===1){
   metal(-9,-3,18,length,dark,4);line(0,0,0,length,glow(),5);
   for(let i=0;i<length;i+=31)metal(-13,i,26,10,yellow,3,true)
  }else if(zone===2){
   line(0,0,0,length,'#1a658e',12);
   for(let i=0;i<length;i+=29)at(0,i,0,()=>sprite('ice-link',28,44,()=>frostFacet(0,0,18,38)))
  }else{
   line(0,0,0,length,'#e059ff5a',17);line(0,0,0,length,'#ffcfff',3);
   for(let i=time*104%46;i<length;i+=46)oval(0,i,12,4,null,'#8affff',3)
  }
 })
}
function machineArt(){
 if(zone===7)return paleoMachines();
 if(zone===6)return hauntedMachines();
 if(zone>=4)return weatherMachines();
 const p=pos(press),col=glow();
 at(p.x,p.y,0,()=>{
  if(zone===1){
   metal(-19,-p.y-3,38,p.y-12,steel,6);
   metal(-33,-p.y-6,66,press.top-53,dark,7);
   metal(-38,press.top-p.y-66,76,18,yellow,6,true);
   path('M-72 2L-52 -31L-22 -17H22L52 -31L72 2Z',vgrad(-30,34,yellow),ink,4);
   metal(-72,-6,144,30,dark,5,true);rect(-66,12,132,10,4,'#ff5d00','#ffe976',3);
   dot(0,-6,25,ink,col,3);crest(.37)
  }else if(zone===2){
   metal(-13,-p.y,26,p.y-10,aqua,5);
   for(let i=-2;i<=2;i++)frostFacet(i*27,-4,32,68-Math.abs(i)*7);
   metal(-73,-41,146,23,steel,7,true);rect(-61,-35,122,9,4,'#1cebff',ink,2)
  }else{
   if(press.clock)path('M-40 5L-94 '+(F-p.y)+'H94L40 5Z',vgrad(0,F-p.y,['#80ffedbd','#af66ff20']));
   for(let i of [-1,1])at(i*50,0,0,()=>path('M-7 -6L-26 10L-22 35L-7 42L-13 20L4 8Z',vgrad(-6,48,steel),ink,3),-i,1);
   at(0,-11,0,()=>toolImage('ufo'),1.09);
   oval(0,21,25,6,'white','#7affdd',3)
  }
 });
 at(coil.x,coil.y,0,()=>{
  dot(0,0,69,rad(0,0,69,col+'bb',col+'00'));
  if(zone===1){
   metal(-38,-29,84,58,dark,10,true);
   for(let x of [-38,-16,6])metal(x,-31,12,62,yellow,3,true);
   at(-24,0,0,()=>{dot(0,0,27,ink,col,3);crest(.41)})
  }else if(zone===2){
   for(let i=0;i<6;i++)at(0,0,i*TAU/6,()=>frostFacet(0,28,31,50));
   dot(0,0,34,ink,col,4);crest(.57)
  }else{
   dot(0,0,43,rad(0,0,42,'#1b073c','#311169','#cf73ff'),ink,4);
   at(0,0,time,()=>oval(0,0,47,26,null,'#89ffff',3));at(0,0,0,()=>toolImage('warp'),.54)
  }
 });
 if(arc>0){
  const q=pos(chest);
  c.save();c.globalAlpha=clamp(arc*3,0,1);
  for(let i=0;i<16;i++){
   const u=(i/16+time*2)%1;
   at(coil.x+(q.x-coil.x)*u,coil.y+(q.y-coil.y)*u+Math.sin(u*14)*18,time*6,()=>{
    if(zone===1)dot(0,0,20,rad(0,0,20,'#fff896','#ff7823','#ff280000'));
    else if(zone===2)crest(.23);else oval(0,0,25,9,null,'#ff9aff',3)
   })
  }
  c.restore()
 }
}

function machineStrike(){
 if(zone===7)return clawKnock();
 if(zone===6)return ringMidnight();
 const t=pos(chest);
 arc=.51;wakeBot();bot.shock=.56;bot.dizzy=.9;award(t.x,t.y,70);
 if(zone===1){
  zoneEffect('geyser',t,.92);noise(.6,.4,610)
 }else if(zone===2){
  zoneEffect('drift',t,1.54,{s:-1});noise(1.2,.25,3800)
 }
 else if(zone>=4)castWeather(zone===4?'sonar':'thunder',t);
 else activateZone('warp')
}
function dropMachine(){
 const x=pos(press).x;
 fracture(x,F-28,2);
 if(zone===7)castPaleo('quake',{x:x+84,y:F-50});
 else if(zone===6)castHaunt('hex',{x:x+90,y:F-70});
 else if(zone>=4)castWeather(zone===4?'sonar':'twister',{x:x+74,y:F-88});
 if(zone===1)zoneEffect('geyser',{x:x+85,y:F-25},.86);
 if(zone===2){
  for(let i=0;i<5;i++)zoneEffect('spike',{x:x+70*i,y:F-14},.42+i*.07,{delay:i*.07});
  burst(x,F-34,23,'shard')
 }
 if(zone===3){
  const p=pos(chest);
  if(Math.abs(p.x-x)<200)zoneHit(p,115,19,-18,105);
  for(let b of props)if(Math.abs(pos(b).x-x)<152)impulse(b,16,-15);
  zoneEffect('wave',{x,y:F-62},.47,{size:240})
 }
}
function sweep(dt){
 if(time<ball.until&&zone===1)ball.setAngularVelocity(19);
 if(zone!==3)return;
 if(time<ball.until){
  let p=pos(ball);
  for(let b of [...parts,...props]){
   if(b===ball||b===drag?.body)continue;
   const q=pos(b),d=dist(p,q);
   if(d>310||d<1)continue;
   if(b.robot&&bot.mode==='idle')wakeBot();
   impulse(b,(p.x-q.x)*dt*33/d,(p.y-q.y)*dt*33/d)
  }
 }
 if(press.clock>0&&press.clock<.30){
  for(let b of parts.concat(props)){
   let p=pos(b),dx=pos(press).x-p.x;
   if(Math.abs(dx)>265||b===drag?.body)continue;
   if(b.robot&&bot.mode==='idle')wakeBot();
   impulse(b,dx*dt*.37,-dt*27)
  }
 }
}
function pendulumHit(x,y){
 if(ball.nextHit>time)return;
 ball.nextHit=time+.54;
 if(zone===1){
  burst(x,y,26);zoneHit({x,y},97,pos(chest).x>x?13:-13,-10,55);noise(.25,.2,1800)
 }else if(zone===2){
  burst(x,y,22,'shard');roomFX.ice=.84;signalSecret('cold');chirp(620,1700,.38,.07)
 }else{
  zoneEffect('wave',{x,y},.42,{size:213});
  zoneHit({x,y},122,pos(chest).x>x?17:-17,-14,80);chirp(980,120,.35)
 }
}
// Loose tools retire only while unused. Leave the starter set and deployed traps alone.
function tidy(dt){
 for(const b of [...props]){
  if(!b.tidy||b.destroy)continue;
  if(roomFX.secret.flood){b.rest=0;continue}
  const active=drag?.body===b||b.countdown!==undefined||b.pulse>0||
   (b.on&&['magnet','fan','rocket','bomb'].includes(b.k))||
   b.getLinearVelocity().length()>1.25||Math.abs(b.getAngularVelocity())>1.4;
  b.rest=active?0:(b.rest||0)+dt;
  if(b.rest>=9){const p=pos(b);burst(p.x,p.y,4,'bolt');remove(b)}
 }
}
function reserveSlot(){
 if(props.length<22)return;
 const safe=q=>q!==ball&&q!==drag?.body&&q!==roomFX.duct;
 const b=props.find(q=>safe(q)&&q.tidy&&q.rest>1)||props.find(q=>safe(q)&&q.tidy)||props.find(safe);
 if(b)remove(b)
}
function fracture(x,y,power=1,aimed=false){
 const list=roomFX.breaches;
 // Anchor fractures to the visible wall and deck so an address bar resize preserves them.
 const u=clamp(x,22,W-22)/W,v=clamp(y,44,F-30)/F;
 let h=list.find(m=>Math.hypot((u-m.u)*W,(v-m.v)*F)<91);
 if(!h){
  if(list.length>=16)list.shift();
  h={u,v,angle:rand(0,TAU),hp:3,next:0};
  list.push(h)
 }
 if(!h.hp){
  if(zone===7&&aimed)rexBreach(h);
  if(aimed){if(zone===4)floodReef(h);else trySpacewalk(h)}
  return
 }
 if(h.next>time)return;
 h.next=time+.10;h.hp=Math.max(0,h.hp-power);
 if(h.hp)return;
 if(zone===7&&aimed&&rexBreach(h))return;
 if(zone===4&&aimed&&floodReef(h))return;
 if(aimed)trySpacewalk(h);
 if(roomFX.secret.flight)return;
 const p={x:h.u*W,y:h.v*F};
 burst(p.x,p.y,17,zone===2?'shard':'bolt');noise(.4,.19,zone===2?4600:960);
 shake=Math.max(5,shake);
 if(roomFX.leaks.length>=4)roomFX.leaks.shift();
 roomFX.leaks.push({...p,life:1.15});
 chirp([980,250,1440,440,660,380,515,860][zone],zone===3?1200:155,.5,.06,'triangle')
}
function leaks(dt){
 for(let f of roomFX.leaks){
  f.life-=dt;
  for(let b of [...props,...parts]){
   const p=pos(b),d=dist(p,f);
   if(d>185||b===drag?.body||b===ball)continue;
   if(b.robot&&bot.mode==='idle')wakeBot();
   if(zone===2&&b.robot&&!f.frozen){roomFX.ice=.52;f.frozen=true;signalSecret('cold')}
   if(zone===3)impulse(b,(f.x-p.x)*dt*.41,(f.y-p.y)*dt*.41);
   else impulse(b,(p.x-f.x)*dt*.32,-dt*(zone===1?61:40))
  }
 }
 roomFX.leaks=roomFX.leaks.filter(f=>f.life>0)
}
function wallArt(hp){
 const col=glow();
 for(let i=0;i<7;i++)at(0,0,i*.90,()=>{
  const d='M0 0L12 -17L7 -24L21 -44L19 -51L'+(i%2?'31 -68':'42 -89');
  path(d,null,'#000920bf',6);path(d,null,col+'a9',1.5);
  if(i%2)path('M21 -44L38 -38L48 -43',null,ink,3)
 });
 if(hp===2)return;
 const rim='M-61 -15L-32 -51L-16 -41L3 -59L44 -43L40 -22L62 -3L45 30L10 51L-8 41L-31 54L-50 27L-44 12Z';
 path(rim,vgrad(-57,105,alloy()),ink,6);
 c.save();c.scale(.86,.86);
 path(rim,'#060b1c',col,4);c.clip(new Path2D(rim));
 dot(0,0,62,rad(0,0,64,'#010417',col+'66'));
 if(!zone){
  for(let x of [-30,2,27])metal(x,-60,14,129,dark,5);
  path('M-45 -32Q-23 -11 -5 -16L6 -2M47 41L26 15L10 19',null,'#f36d2d',6)
 }else if(zone===1){
  for(let i=-1;i<=1;i++)path('M'+(i*30)+' -66l-13 27 9 34 -12 17 16 31 -7 37',null,i?'#ff5400':'#ffb520',9);
  dot(0,0,62,rad(0,0,65,'#ffb724cc','#ff360000'))
 }else if(zone===2){
  for(let i=-2;i<=2;i++)frostFacet(i*18,i%2?-34:37,22,65);
  dot(0,0,50,rad(0,0,50,'#00caff99','#0b47ff00'))
 }else if(zone===4){
  for(let i=-1;i<=1;i++)path('M'+(i*22)+' -48q18 25 -3 42t5 58',null,'#36f6df',6)
 }else if(zone===5)for(let i=0;i<4;i++)at(0,0,i*TAU/4,()=>path('M0 0L-7 -15L5 -22L0 -49',null,'#feef98',5));
 else for(let i=0;i<17;i++)star(Math.cos(13*i)*i*3,Math.sin(9*i)*38,1+i%4,'#fff');
 c.restore()
}
function drawBreaches(){
 // The repair is part of the glass. It stays in the background even after the
 // oldest damage marks roll off the list, and never draws over the rescued bot.
 const {seal,flight}=roomFX.secret;
 if(seal&&(!flight||flight.t>=1.34)&&(!roomFX.secret.flood||roomFX.secret.flood.t>=reefFill)){
  at(seal.u*W,seal.v*F,seal.angle,()=>{
   sprite('mendedGlass',148,132,()=>{
    const d='M-65 -25L-47 -18L-39 -20L-15 0L-5 -4L7 8L30 3L41 15L60 17M-15 0L-13 19L-23 30L-24 46M7 8L18 -11L13 -29L25 -48M-13 19L0 26L6 36M18 -11L34 -19';
    path(d,null,'#18103b88',3.2);
    at(0,-1,0,()=>path(d,null,'#b2f4ffaa',1.5))
   })
  })
 }
 for(const m of roomFX.breaches){
  if(m===seal)continue;
  const s=m.hp===2?.44:m.hp===1?.72:1.12;
  at(m.u*W,m.v*F,m.angle,()=>{
   sprite('breach'+zone+m.hp,214,214,()=>wallArt(m.hp));
   if(m.hp===0){
    for(let i=0;i<5;i++){
     let a=time*(.64+i*.08)+i*3;
     star(Math.sin(a)*32,Math.cos(a*1.5)*23,3+Math.cos(a*4)*2,glow())
    }
   }
  },s)
 }
 for(const f of roomFX.leaks)for(let i=0;i<14;i++){
  const q=(time*1.92+i*.37)%1;
  c.save();c.globalAlpha=(1-q)*.46;
  const x=f.x+Math.sin(i*42)*q*58,y=f.y-q*154;
  if(zone===1)dot(x,y,5+q*6,'#ffee50','#ff5800',4);
  else if(zone===2)at(x,y,q*6,()=>toolImage('drift'),.19);
  else if(zone===3)at(f.x,f.y,i*TAU/14,()=>line(13,0,13+q*112,0,'#fbaaff',4));
  else if(zone===4)bubbleBead(x,y,5+q*15);else if(zone===5)star(x,y,12,glow());else dot(x,y,7+q*27,'#dbfaff');c.restore()
 }
}
