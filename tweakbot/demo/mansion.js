'use strict';
// Mansion effects run on the same clock as the physics world. Nothing survives a room switch.
function bellTone(pitch){
 for(const [ratio,level] of [[1,.085],[2.02,.04],[2.71,.023],[4.17,.014]])
  chirp(pitch*ratio,pitch*ratio*.98,1.1/Math.sqrt(ratio),level)
}
function ringMidnight(){
 const s=roomFX.secret;
 if((s.knockAt||0)>time||s.sequence)return;
 s.knockAt=time+.115;arc=.28;
 s.knocks=(s.knocks||0)%3+1;
 bellTone(146+33*s.knocks);
 zoneEffect('wave',coil,.46,{size:145});
 if(s.knocks===3){
  if(!startHaunting('midnight'))s.knocks=2;
 }else react('wow',.56)
}
function startHaunting(id){
 const s=roomFX.secret;
 if(s.sequence)return false;
 s.found=true;s.sequence={id,t:0,beat:0};s.batTime=-10;
 if(typeof logEvent==='function')logEvent(id);
 react('wow',1.7);wakeBot();activeUntil=time+6;
 chirp(95,530,.92,.07,'sine');chirp(103,544,.98,.046,'sine');
 return true
}
function castHaunt(k,p,manual=false){
 const s=roomFX.secret;
 if(k==='bats'){
  if(manual)s.batTime=time;
  zoneEffect(k,p,1.13,{haunt:true,dir:p.x>W/2?1:-1});
  for(let i=0;i<3;i++)chirp(1340-i*130,410,.12,.024,'triangle',i*.075)
 }else if(k==='hex'){
  if(manual&&time-s.batTime<=3&&startHaunting('coven'))return;
  // One active spell at a time prevents overlapping forces on the same joints.
  roomFX.fields=roomFX.fields.filter(f=>f.k!=='hex');
  zoneEffect(k,p,1.67,{haunt:true});
  chirp(145,890,.54,.048);chirp(185,665,.56,.028,'triangle')
 }else{
  zoneEffect('toll',p,.74,{haunt:true});
  bellTone(186)
 }
}
// Apply one spring force per body. Preserve joint spacing while lifting the robot.
function levitate(center,radius,dt,spiral=false){
 const pivot=pos(chest),caught=dist(center,pivot)<radius;
 if(caught&&bot.mode!=='loose')wakeBot();
 for(const b of parts.concat(props)){
  if(b===ball||b===drag?.body||b.destroy)continue;
  const p=pos(b),u=b.getLinearVelocity(),q=b.robot?pivot:p;
  if(!spiral&&dist(q,center)>radius)continue;
  const j=b.robot?0:1+props.indexOf(b),theta=j*2.4+time*3.5;
  const tx=center.x+(spiral?Math.cos(theta)*(j?W*.28:W*.15):0);
  const ty=(spiral?F*.52:Math.max(174,center.y-215))+(spiral?Math.sin(theta)*F*.22:0);
  impulse(b,dt*clamp((tx-q.x)*.47-u.x*5,-85,85),dt*clamp((ty-q.y)*.48-u.y*5-gravity(),-110,70));
  if(!b.robot)b.setAngularVelocity(spiral?7:2.5)
 }
 return caught
}
function hauntStep(f,a,dt){
 if(f.k==='hex'){
  if(levitate(f,240,dt)&&!f.hit){f.hit=true;award(f.x,f.y,70);react('wow',.8)}
  if(f.life<=0){zoneHit({x:f.x,y:Math.max(174,f.y-215)},190,5,18,65);chirp(700,90,.25)}
 }else if(f.k==='bats'){
  const p=swarmPoint(f,a);
  if(!f.hit&&dist(pos(chest),p)<136){f.hit=true;zoneHit(p,166,16*f.dir,-12,90);burst(p.x,p.y,9,'shard')}
  if(!f.broke&&Math.abs(a-.51)<.022){f.broke=true;smashZone(f)}
 }else if(!f.hit&&a>.12){
  f.hit=true;shake=Math.max(shake,4);
  zoneHit(f,223,f.x>W/2?-12:12,-18,95);burst(f.x,f.y,10,'shard')
 }
}
function swarmPoint(f,a){
 const u=(a-.51)/.54;
 return {x:f.x+u*f.dir*W*.78,y:f.y-u*u*F*.58}
}
function hauntChainStep(s,q,dt){
 const ghost=q.id==='midnight',t=q.t;
 if(t<.58)return;
 if(!q.beat){
  q.beat=1;wakeBot();bellTone(112);
  if(ghost){s.knocks=0;burst(W*.5,F*.4,17,'shard')}
 }
 if(q.beat===1&&t<3.45){
  s.safeUntil=time+.04;
  if(ghost){
   const target={x:W*(.5+.2*Math.sin((t-.6)*2.7)),y:F*.66+215};
   levitate(target,W+F,dt);
   chest.setAngularVelocity(Math.sin(t*5)*6)
  }else{
   levitate({x:W*.5,y:F*.5},W+F,dt,true);
   chest.setAngularVelocity(7)
  }
 }else if(q.beat===1){
  q.beat=2;
  const p=pos(chest);
  zoneHit(p,W+F,p.x>W/2?-13:13,ghost?18:-15,210);
  zoneEffect('wave',p,.58,{size:400});burst(p.x,p.y,24,'shard');
  react(ghost?'chill':'stars',1.3);shake=7;noise(.36,.32,800);chirp(680,76,.48,.075,'triangle')
 }
 if(t>=4.5)s.sequence=null
}

// Bone-white enamel on a dark chassis, articulated using the standard bot rig.
function skull(){
 const d='M-47 39C-89 29 -81 -34 -56 -55C-28 -84 24 -84 55 -57C86 -28 85 23 48 39L44 55Q41 71 0 71Q-41 71 -44 55Z';
 path(d,rad(-20,-42,119,'#fffef2','#fffbe4','#dfdbe7','#9384ba'),ink,5);
 path('M-56 -39Q-36 -68 -2 -64',null,'white',5);
 path('M12 -72L9 -56 22 -54 15 -39',null,'#8171a1',3);
 for(let i of [-1,1])at(32*i,-5,-i*.13,()=>{
  oval(0,0,28,30,rad(0,0,31,'#145266','#0b102c','#080820'),'#a6a2b4',3);
  path('M-17 22Q-4 33 16 24',null,'#fffde1',3)
 });
 path('M0 15Q-17 34 -3 29L0 27 3 29Q17 34 0 15',ink);
 for(let i of [-1,1])bolt(61*i,18,3)
}
function skullFace(pose,t,eyes,now){
 const mood=pose.untilMood>now?pose.mood:'';
 for(let i of [-1,1])at(i*32+pose.look.x*6,-5+pose.look.y*6,0,()=>{
  if((mood==='wink'&&i<0)||mood==='smile'||t%4.6<.1){path('M-13 4Q0 -12 13 4',null,'#8effe7',5);return}
  if(mood==='stars'){star(0,0,17);return}
  if(mood==='zap'){path('M1 -20L-13 2H-2L-7 19 13 -4H3L10 -20Z','#ffdc53');return}
  if(pose.dizzy>0){at(0,0,t*9,()=>path('M0 2Q-7 -5 3 -7C19 -7 14 17 -3 13Q-19 10 -15 -10',null,'#84fff3',4));return}
  if(customPupil(eyes,0,0,t))return;
  dot(0,0,22,rad(0,0,22,'#49ffe5','#52fcd600'));
  oval(0,0,pose.shock>0?6:10,14,'#76ffe6','#27ddb5',2);dot(3,-6,4.8,'white')
 });
 if(pose.shock>0||mood==='wow'||pose.flying){oval(0,46,12,14,ink);oval(0,53,8,4,'#fc6b88')}
 else{
  path('M-36 33Q0 50 36 33Q26 57 0 57Q-25 57 -36 33Z','#fffdf1',ink,3);
  for(let j=-2;j<=2;j++)line(j*10,41-j*j,9*j,56-1.4*j*j,ink,2.7)
 }
}
function ribcage(s){
 path('M-44 -32Q0 -21 44 -32L35 18 23 39H-23L-35 18Z',vgrad(-33,74,['#72489e','#212044','#100e29']),ink,4);
 line(0,-23,0,35,'#fff7cb',7);
 for(let i of [-1,1])at(0,0,0,()=>{
  for(let j=0;j<3;j++)at(0,j*15,0,()=>{
   path('M3 -17Q24 -20 36 -24Q33 -10 4 -8Z','#fff6d5',ink,2)
  },1-j*.11,1);
  path('M3 28Q17 30 28 19L21 37 4 40Z','#fff2cd',ink,2)
 },i,1);
 dot(0,1,12,ink,'#d5a1ff',2);path('M-1 -9H7L1 0H6L-6 11 -3 3H-8Z','#67ffe1')
}
function bat(flap=1){
 for(let side of [-1,1])at(0,0,0,()=>{
  path('M9 -6Q35 -46 62 -28Q47 -21 50 7Q31 -3 26 20L8 10Z',vgrad(-33,54,['#e185ff','#8a42e0','#311665']),ink,4);
  path('M16 0Q32 -24 53 -27Q31 -17 26 12',null,'#44206e',3)
 },side,flap);
 path('M-20 -28L-5 -16H5L20 -28L19 -8Q26 18 0 25Q-26 18 -19 -8Z',vgrad(-28,58,['#8139b3','#1c1242']),ink,3);
 for(let i of [-1,1]){dot(i*9,-2,5,'#ffde45');path('M'+(i*8-3)+' 9h6l-3 8Z','white')}
}
function hauntGear(k){
 if(k==='bats')return at(0,0,0,()=>bat(1.35),.95);
 if(k==='hex'){
  rect(-41,-51,80,101,9,vgrad(-51,104,plum),ink,5);rect(-34,-44,63,87,4,'#341645','#ffba57',4);
  line(-27,-35,-27,36,'#a56be8',4);path('M-26 0Q1 -30 26 0Q1 30 -26 0','#a0ffe1',ink,3);
  oval(0,0,6,14,ink);dot(4,-6,3,'white');star(2,-28,8);star(2,28,8);
  path('M7 45H21V63L14 58 7 63Z','#ff3a62',ink,2)
 }else{
  dot(0,-40,14,null,ink,12);dot(0,-40,14,null,'#ffb537',6);
  dot(0,37,14,vgrad(22,27,yellow),ink,4);
  path('M-49 30C-20 9 -42 -35 0 -35C42 -35 20 9 49 30Z',hgrad(-48,96,yellow),ink,4);
  metal(-52,25,104,14,yellow,6);path('M-23 8Q0 17 23 8',null,'#ad4f13',4);
  dot(0,-5,11,'#67ffe1',ink,3);star(38,-28,12,'#fff4af')
 }
}
function specter(){
 const d='M-61 50C-55 9 -81 -65 -3 -71C72 -74 43 23 79 36Q59 58 34 41Q35 67 9 52Q-2 75 -25 52Q-53 73 -61 50Z';
 path(d,rad(-15,-38,117,'white','#9effe9','#30d7cd','#6649bc'),'#c6fff1',3);
 for(let i of [-1,1]){oval(i*23,-18,10,16,'#161542');dot(i*23+2,-23,4,'white')}
 path('M-25 5Q0 14 25 5Q0 58 -25 5Z','#23144b');oval(0,22,10,4,'#fa71ba');
 path('M-36 -46Q-19 -63 5 -58',null,'#fff',5)
}
function candle(x,y,t){
 metal(x-5,y-1,10,24,['#a87345','#ffffbc','#f5d390'],3);
 oval(x+Math.sin(t*6+x)*2,y-9,5,11+2*Math.cos(x+t*8),'#ff9034');
 oval(x,y-6,3,6,'#fff9c4');glowStamp(x,y-9,35,39,.54,'heat')
}
function chandelier(){
 const t=lessMotion?.matches?0:time;
 at(0,0,.06*Math.sin(t*2),()=>{
  for(let i=-2;i<=2;i++){
   let x=i*26,y=-23+Math.abs(i)*8;
   path('M0 22Q'+x+' 42 '+x+' '+(y+16),null,'#4c1a39',10);
   path('M0 22Q'+x+' 42 '+x+' '+(y+16),null,'#ffb74a',5);
   candle(x,y,t);
   path('M'+x+' 27l6 10-6 13-6-13Z','#a2fafa',ink,1.8)
  }
  metal(-6,-40,12,73,yellow);dot(0,17,13,'#df51ff',ink,3)
 })
}
function hauntedShelf(){
 metal(-74,11,148,11,yellow,5,true);metal(-68,-22,136,34,['#401731','#913e41','#3d1c35'],4,true);
 for(let i=-3;i<=3;i++)at(i*18,-8,i===2?.15:0,()=>{
  metal(-8,-17,16,33,[plum,red,aqua][(i+3)%3]);line(-6,1,6,1,'#ffdc7e',3)
 })
}
function hauntedSkin(k){
 const wood=['#2a0e34','#bb5848','#702937','#310b23'];
 if(k==='wreck'){
  // Swinging jack-o'-lantern.
  path('M-9 -38Q-17 -60 12 -68L22 -58 9 -39Z','#92c53e',ink,4);
  for(let i of [-1,1,0])oval(i*25,2,31,47,rad(-9,-19,66,'#ffdc48','#ff7a10','#991339'),i?'#461332':'#b53307',3);
  path('M-41 -24L-8 -10Q-40 1 -41 -24M41 -24L8 -10Q40 1 41 -24M-38 8L-17 13 -16 21 -9 21 -7 14 35 7Q29 26 12 30L12 24H3L2 33Q-29 30 -38 8Z','#fff388','#381132',4)
 }else if(k==='spring'||k==='crate'){
  metal(-44,-40,88,80,wood,9,true);metal(-47,-39,94,13,yellow);metal(-47,29,94,13,yellow);
  if(k==='spring'){
   rect(-43,-24,86,47,7,'#491239',ink,3);
   for(let j=-2;j<=2;j++)for(let i of [-1,1])at(j*16,0,0,()=>path('M-7 -24L0 -5 7 -24Z','#fff6cd',ink,2),1,i);
   oval(0,9,19,8,'#fb4383')
  }else{
   for(let x of [-32,32])metal(x-5,-41,10,83,yellow);
   metal(-46,-5,92,9,yellow,2,true);rect(-13,-11,26,31,5,'#ffcc48',ink,3);dot(0,0,6,ink);line(0,0,0,12,ink,5)
  }
 }else if(k==='barrel'){
  metal(-16,-53,32,20,wood,5);metal(-23,-40,46,12,yellow);
  path('M-16 -29Q-14 -20 -31 -11Q-51 33 -22 48H22Q51 33 31 -11Q14 -20 16 -29Z',rad(-20,-17,65,'#fff','#db7bff','#7726b9','#201b63'),ink,4);
  path('M-32 0Q-11 -8 5 3L33 0Q39 32 19 40H-19Q-38 34 -32 0Z','#52ffc0');
  for(let x of [-12,8,19])dot(x,x+9,5,'#d4fff6');
  path('M-26 12L-23 2',null,'white',5)
 }else if(k==='hammer'){
  metal(-9,-23,18,86,wood);metal(-49,-45,98,42,plum,10,true);
  for(let i of [-1,1])metal(i*38-8,-49,16,50,yellow,5);
  at(0,-24,0,specter,.26)
 }else{
  dot(0,0,41,rad(-17,-21,65,'white','#70ffe5','#7234ce','#210544'),ink,4);
  oval(0,0,34,20,'#fffddd',ink,2);oval(0,0,10,19,ink);dot(4,-8,5,'white')
 }
}
function hauntedMachines(){
 const p=pos(press),t=lessMotion?.matches?0:time;
 at(p.x,p.y,0,()=>{
  for(const x of [-46,46]){line(x,-p.y,x,-22,ink,10);line(x,-p.y,x,-22,'#e09a45',5)}
  metal(-71,-28,142,55,['#451445','#bd527a','#501039','#220c33'],9,true);
  for(let i of [-1,1])metal(53*i-6,-29,12,58,yellow,5);
  at(0,0,0,()=>bat(.78),.82)
 });
 at(coil.x,coil.y,0,()=>{
  const n=roomFX.secret.knocks||0;
  dot(0,0,79,rad(0,0,79,'#7effd8','#90fff500'));
  path('M-26 24H26L31 93H-31Z',hgrad(-30,60,['#2e0e27','#904454','#331236']),ink,4);
  rect(-17,26,34,58,8,'#1f1335','#ffbf66',3);
  at(0,24,.25*Math.sin(t*3.2),()=>{metal(-2,0,4,42,yellow);dot(0,42,10,vgrad(32,20,yellow),ink,2)});
  metal(-37,86,74,12,yellow,5);
  dot(0,0,49,vgrad(-50,99,yellow),ink,4);dot(0,0,41,'#1c1646',ink,3);
  for(let i=0;i<12;i++)at(0,0,i*TAU/12,()=>line(0,-35,0,-31,'#ffe7a9',3));
  line(0,0,0,-28,'#92ffe8',4);
  at(0,0,(n-3)*TAU/12,()=>line(0,0,0,-20,'white',5));dot(0,0,5,'#ffaf3d');
  for(let i=0;i<3;i++)dot(i*16-16,20,5,i<n?'#90ffdf':'#534574',ink,2);
  if(arc>0)dot(0,0,49,null,'#e5fffa',4)
 })
}
// Preserve the round moon on both wide and tall displays. The curtains above
// and the lower window take up the remaining height. Round the joins outward.
function moonStretch(width,floor){
 return clamp(width*floor/(1254*(F+2)),.4,1.55)
}
function mansionWall(img,x,width,floor){
 const stretch=moonStretch(width,floor),scale=(F+2)/floor;
 const a=(322-112*stretch)*scale-2,b=(322+112*stretch)*scale-2;
 c.drawImage(img,0,0,1254,210,x,-2,width,a+3);
 c.drawImage(img,0,434,1254,floor-434,x,b-1,width,F-b+1);
 c.drawImage(img,0,210,1254,224,x,a,width,b-a)
}
function mansionAir(t){
 // Square artwork coordinates, clipped to the moonlit panes.
 const aspect=moonStretch(W+18,1254*.714);
 c.save();c.translate(0,322);c.scale(1,aspect);c.translate(0,-322);
 const storm=(t+3)%12;
 if(storm<.66){
  c.save();c.globalAlpha=.45*Math.sin(storm/.66*Math.PI);
  path('M711 158L659 262 686 257 621 406 641 303 611 316Z','#fff');
  glowStamp(662,290,320,340,.48*Math.sin(storm/.66*Math.PI),'mist');c.restore()
 }
 for(let side of [-1,1])for(let j=-1;j<2;j++){
  const x=627+side*(562+36*j),y=j?350:326;
  glowStamp(x,y,57,83,.36+.22*Math.sin(t*5+side+4*j),'heat')
 }
 for(let j=0;j<5;j++){
  const u=(t*.108+j*.029)%1,x=369+u*504,y=309+j*24+Math.sin(u*10+j)*26;
  if(u<.03||u>.97)continue;
  at(x,y,-.2,()=>bat(.22+Math.sin(t*12+j)),.18+j*.032)
 }
 c.restore();
 for(let j=0;j<15;j++){
  const u=(t*.06+j*.617)%1;
  glint(190+(j*293)%824+18*Math.sin(t+j),795-u*527,.26+.1*(j%3),.48*Math.sin(Math.PI*u))
 }
 for(let j=0;j<7;j++)glowStamp(((t*29+j*205)%1610)-180,844+Math.sin(t+j)*34,215,53,.18,'mist')
}
function hauntField(f,a){
 const t=lessMotion?.matches?0:time;
 if(f.k==='bats'){
  const p=swarmPoint(f,a);
  for(let j=0;j<6;j++)at(p.x-f.dir*j*27,p.y+Math.sin(j*8+t*4)*60,.19*Math.sin(t+j),()=>bat(.35+Math.sin(t*12+j)),.68-j*.047)
 }else if(f.k==='hex'){
  const u=clamp(a*2,0,1);
  at(f.x,Math.max(174,f.y-u*215),0,()=>{
   for(let i=0;i<3;i++)oval(0,(i-1)*54+Math.cos(t*4)*8,145-i*13,34,null,i===1?'#bb78ff':'#7effd9',4);
   for(let i=0;i<9;i++)star(142*Math.cos(i*TAU/9+t*3),74*Math.sin(i*TAU/9+t*3),8,'#fff69a');
   at(0,-83,.22*Math.sin(t*4),()=>toolImage('hex'),.64)
  })
 }else{
  for(let i=0;i<3;i++){
   const r=a*445-i*42;
   if(r>0)dot(f.x,f.y,r,null,i===1?'#ffbe63':'#fff6c5',6-i)
  }
 }
}
function hauntedChain(){
 const q=roomFX.secret.sequence;
 if(!q)return;
 const t=q.t,phase=lessMotion?.matches?0:t,fade=clamp(Math.min(t*2,4.5-t),0,1);
 c.save();c.globalAlpha=fade;
 rect(0,0,W,F,0,'#14042788');
 const x=W*.5,y=F*.42;
 if(q.id==='midnight'){
  const scale=Math.min(W,F)/352*(.16+.84*smooth01(t/1.3));
  at(x+Math.sin(phase*2.6)*W*.15,y+30*Math.sin(phase*5),Math.sin(phase*4)*.23,()=>{
   dot(0,0,133,rad(0,0,133,'#50ffcc','#50ffcc00'));
   sprite('mansion-spirit',178,158,specter);
   for(let i of [-1,1])at(i*79,17+Math.sin(phase*7+i)*18,i*.45,()=>{
    oval(0,0,16,21,'#97ffe1','#f3fff8',2);
    for(let j=-1;j<2;j++)oval(j*11,-13,6,12,'#bcffe6')
   })
  },scale)
 }else{
  for(let i=0;i<15;i++){
   const a=phase*3.5+i*TAU/15;
   at(x+Math.cos(a)*W*.33,F*.52+Math.sin(a)*F*.28,Math.sin(a)*.45,()=>bat(.4+Math.sin(phase*13+i)),.7+.38*Math.sin(a))
  }
  for(let b of props){
   if(b===ball)continue;
   const p=pos(b);
   line(p.x,p.y,p.x+14*Math.sin(phase*4),0,'#7dffdc82',2);
   dot(p.x,p.y,b.radius+7,null,'#c4ffed80',3)
  }
 }
 c.restore()
}
