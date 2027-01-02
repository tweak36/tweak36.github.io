'use strict';
// Only deliberate taps/aimed hits can open the observation wall.
function clawKnock(){
 const s=roomFX.secret;
 if(s.sequence||time<s.readyAt)return;
 arc=.075;
 s.knocks=(s.knocks||0)+1;
 chirp(160-s.knocks*21,42,.26,.08,'triangle');noise(.17,.18,440);
 const x=W*.39,y=F*.415;
 fracture(x,y,1,true);
 if(!s.sequence&&s.knocks>=3)rexBreach({u:.39,v:.415});
 if(!s.sequence){shake=3;burst(x,y,7,'shard')}
}
function rexBreach(h){
 const r=roomFX,s=r.secret;
 if(h.u<.23||h.u>.77||h.v<.26||h.v>.72||s.sequence||time<s.readyAt)return false;
 const q=s.sequence={id:'rex',t:0,u:h.u,v:h.v,side:h.u>.5?-1:1,beat:0};
 s.knocks=0;s.found=true;s.eggTime=-100;
 r.breaches=r.breaches.filter(b=>Math.hypot((b.u-h.u)*W,(b.v-h.v)*F)>98);
 activeUntil=time+7;
 if(typeof logEvent==='function')logEvent(q.id);
 bellows(.45);react('wow',1.3);return true
}
function bellows(strength){
 // Three rough glissandi and a low-pass breath, mixed through the existing mute switch.
 noise(.76,.32*strength,710);
 for(let i=0;i<3;i++){
  const pitch=76+i*13;
  chirp(pitch,pitch*1.76,.23,.052*strength,'sawtooth',.027*i);
  chirp(pitch*1.71,37+i*4,.78,.042*strength,'triangle',.18+.024*i)
 }
}
function castPaleo(k,p,manual=false){
 const s=roomFX.secret;
 if(k==='hatch'){
  if(manual)s.eggTime=time;
  zoneEffect('hatch',p,.87,{paleo:true});chirp(540,104,.45,.05,'triangle')
 }else if(k==='quake'){
  if(manual&&time-s.eggTime<=3&&!s.sequence&&time>=s.readyAt){
   s.eggTime=-100;s.sequence={id:'herd',t:0,beat:0,from:p.x<W/2?1:-1};s.found=true;
   if(typeof logEvent==='function')logEvent('herd');
   react('wow',.9);noise(.73,.22,260);return
  }
  zoneEffect('quake',p,.93,{paleo:true});noise(.51,.28,335);chirp(85,36,.42,.1)
 }else{
  zoneEffect('ptero',p,1.22,{paleo:true,dir:p.x>W/2?1:-1});
  chirp(396,1450,.25,.035,'triangle');chirp(1450,287,.26,.031,'triangle',.22)
 }
}
function flyerPos(f,a){
 const u=(a-.57)/.6;
 return {x:f.x+u*f.dir*W*.92,y:f.y-31-u*u*F*.78}
}
function paleoStep(f,a,dt){
 if(f.k==='ptero'){
  const p=flyerPos(f,a);
  if(!f.hit&&dist(pos(chest),p)<134){f.hit=true;zoneHit(p,160,f.dir*20,-15,85);react('wow',.58)}
  if(a<.8)for(const b of props)if(b!==drag?.body&&dist(pos(b),p)<114)impulse(b,dt*f.dir*85,-dt*80)
 }else if(f.k==='hatch'){
  if(!f.hit&&a>=.44){
   f.hit=true;burst(f.x,f.y,20,'shard');zoneHit(f,202,f.x>W/2?-13:13,-14,90);
   shake=4;chirp(510,1120,.14,.07);chirp(1170,630,.12,.055,'triangle',.125);
   smashZone(f)
  }
 }else if(!f.hit&&a>.16){
  f.hit=true;shake=9;
  const p=pos(chest);
  if(Math.abs(p.x-f.x)<215)zoneHit(p,130,p.x<W/2?6:-6,-22,90);
  for(let b of props)if(b!==drag?.body&&Math.abs(pos(b).x-f.x)<208)impulse(b,rand(-6,6),-15);
  for(let i=-2;i<=2;i++)burst(f.x+i*71,F-35,6,'wood')
 }
}
function herdPath(q,i){
 const u=(q.t-.35-i*.51)/1.8;
 return {u,x:q.from===1?-145+u*(W+290):W+145-u*(W+290),y:F-73-10*Math.abs(Math.sin(21*q.t+i))}
}
function stampede(q,dt){
 for(let i=0;i<4;i++){
  const p=herdPath(q,i);if(p.u<0||p.u>1)continue;
  if(Math.floor((q.t-dt)*6)!==Math.floor(q.t*6)){burst(p.x,F-12,2,'wood');shake=2.8}
  if(q.beat<=i&&Math.abs(pos(chest).x-p.x)<117&&pos(chest).y>F-222){
   q.beat=i+1;zoneHit(p,195,q.from*14,-18,85);chirp(210+i*100,690,.15,.045)
  }
  for(let b of props)if(b!==drag?.body&&dist(pos(b),p)<125)impulse(b,dt*q.from*75,-dt*112)
 }
 if(q.t>=3.95)roomFX.secret.sequence=null
}
function rexTarget(q){
 const t=q.t,u=smooth01((t-1.64)/.96),mild=typeof lessMotion!=='undefined'&&lessMotion?.matches;
 const shakeX=mild?0:Math.sin(t*10)*W*.048,shakeY=mild?0:Math.cos(t*8)*F*.042;
 return {x:q.startX*W*(1-u)+u*(W*(.5+.16*q.side)+shakeX),
  y:q.startY*F*(1-u)+u*(Math.max(220,F*.5)+shakeY)}
}
function releaseRex(q,rescued=false){
 if(!q.grip)return;
 world.destroyJoint(q.grip);q.grip=null;
 const p=pos(chest);
 q.exitX=p.x/W;q.exitY=p.y/F;q.release=q.t;
 roomFX.secret.safeUntil=time+.18;
 if(!rescued){
  for(const b of parts)impulse(b,-q.side*16,-9);
  chest.setAngularVelocity(-q.side*11);chirp(380,112,.34,.07,'triangle')
 }
 burst(p.x,p.y,15,'spark');award(p.x,p.y,rescued?300:170);react(rescued?'wink':'stars',1.05)
}
function paleoChainStep(s,q,dt){
 if(q.id==='herd')return stampede(q,dt);
 if(!q.beat&&q.t>.48){
  q.beat=1;shake=10;bellows(1);noise(.44,.42,4000);
  burst(q.u*W,q.v*F,42,'shard');
  for(const b of props)if(b!==drag?.body)impulse(b,q.side*3,-4)
 }
 if(q.beat===1&&q.t>=1.64){
  q.beat=2;
  const p=pos(chest);
  q.startX=p.x/W;q.startY=p.y/F;
  if(drag?.body?.robot){
   q.exitX=q.startX;q.exitY=q.startY;q.release=q.t;react('wink',1)
  }else{
   wakeBot();react('wow',1.7);roomFX.ice=0;
   q.grip=world.createJoint(new MouseJoint({maxForce:2900,frequencyHz:10,dampingRatio:.84},ground,chest,chest.getPosition()));
   clang(.85);shake=4
  }
 }
 if(q.grip){
  const target=rexTarget(q);
  q.grip.setTarget(v(target.x,target.y));
  s.safeUntil=time+.06;
  chest.setAngularVelocity(clamp(-angleWrap(chest.getAngle())*12+Math.sin(q.t*10)*2,-12,12));
  if(q.t>=3.57)releaseRex(q)
 }
 if(q.release&&q.t-q.release>1.23){
  s.sequence=null;
  chirp(310,1020,.28,.034);burst(q.u*W,q.v*F,10,'shard')
 }
}

// Dino Bot wears the hood and segmented belly over the same articulated rig.
const jungleGreen=['#0a4939','#2ca739','#c4fa4c','#73cc32','#17835b','#0d3f3c'];
function horn(x,y,angle=0,scale=1){
 at(x,y,angle,()=>path('M-12 0Q-9 -24 6 -33Q4 -14 12 0Z',hgrad(-11,22,['#d99738','#fffbd1','#fff4af','#bb7820']),ink,2.4),scale)
}
function dinoHood(s){
 for(let i of [-1,1])at(0,0,0,()=>{
  for(let j=0;j<3;j++)at(34+j*19,-59+j*25,.36+j*.39,()=>path('M-17 2L0 -31Q10 -19 15 4Z',vgrad(-33,40,['#fff57c','#ff8e0b','#d6380a']),ink,3))
 },i,1);
 faceShell(s);
 path('M-67 24Q-69 52 -33 68Q0 83 33 68Q69 52 67 24Q30 35 0 24Q-30 35 -67 24Z',vgrad(23,53,['#feffe0','#ffe28a','#bc7536']),ink,2.8);
 for(let i of [-1,1])at(0,0,0,()=>{
  path('M28 28L36 46 44 27Z','ivory',ink,2);
  dot(55,16,4,'#caff73');dot(61,7,2.6,'#ecff77')
 },i,1);
 path('M-73 -12Q-81 -56 -46 -69Q0 -87 46 -69Q81 -56 73 -12L59 -30Q33 -46 0 -27Q-33 -46 -59 -30Z',vgrad(-77,56,['#edffac','#87d837','#1e9c49','#065343']),ink,3);
 for(let i of [-1,1])at(0,0,0,()=>{
  oval(38,-54,12,15,'#ffca37',ink,3);oval(36,-53,4,10,ink);dot(39,-58,3,'white');
  path('M54 -30L61 -11 65 -25Z','ivory',ink,2)
 },i,1);
 oval(0,-43,27,14,vgrad(-57,28,['#caff61','#51bf31']),ink,2.7);
 for(let i of [-1,1])oval(i*11,-44,3,5,'#155337');
 path('M-10 -29L0 -16 10 -29Z','ivory',ink,2)
}
function dinoArmor(s){
 bodyShell(s);
 for(let i=0;i<4;i++)rect(-23+i,-18+i*14,46-i*2,15,6,vgrad(-18+i*14,15,['#fffcac','#ffae35']),'#80551f',2);
 dot(0,5,16,'#083547',ink,2);
 clawMark(0,4,.39,'#d8ff4c')
}
function clawMark(x,y,s,color){
 at(x,y,-.1,()=>{
  for(let i=-1;i<=1;i++)at(i*15,0,0,()=>path('M-17 26L5 -23 15 -28 9 -8Z',color,ink,1.6))
 },s)
}
function egg(){
 path('M0 -50C44 -47 59 46 0 46C-59 46 -44 -47 0 -50Z',rad(-12,-26,75,'white','#fff8bb','#f3cc76','#9e5323'),ink,4);
 for(const [x,y,r] of [[12,-21,10],[-9,7,12],[-16,-27,5],[20,14,8],[4,32,5],[-27,22,4]])dot(x,y,r,'#69ad28','#215834',2);
 path('M-23 -21Q-16 -40 -5 -39',null,'white',4)
}
function pteranodon(flap){
 for(let i of [-1,1])at(0,0,0,()=>{
  path('M6 -1Q19 -42 68 -40L38 -14 26 9 10 20Z',vgrad(-40,58,['#feb83b','#fa5523','#852555']),ink,3);
  path('M10 6L35 -22 54 -33 29 -17',null,'#ffde64',3)
 },i,flap);
 path('M-14 9L-25 -37 4 -24 20 -2 2 28Z','#f48127',ink,3);
 path('M-7 -5L18 -13 4 45Z','#ffdd4d',ink,3);dot(-6,-14,8,'#fff',ink,2);dot(-4,-12,4,ink)
}
function paleoGear(k){
 if(k==='hatch')return egg();
 if(k==='ptero')return at(0,0,0,()=>pteranodon(1),.89);
 for(let j=-1;j<=1;j++)at(j*34,16*Math.abs(j),j*.28,()=>{
  path('M-19 28L-14 -21 0 -53 21 -5 18 31Z',hgrad(-19,40,['#282042','#a87548','#673343','#321934']),ink,4);
  path('M0 -46L-3 -9 7 -14 3 20',null,'#ffdd37',4)
 },j?.79:1);
 path('M-52 37L-20 29 0 42 21 30 57 40',null,'#ff8202',6)
}
function paleoSkin(k){
 if(k==='wreck'){
  dot(0,0,56,rad(-24,-25,92,'#fff58a','#ffa918','#d34609','#490c17'),ink,4);
  for(let j=0;j<9;j++)at(0,0,j*TAU/9,()=>path('M-10 -46L0 -62 10 -46Z','#ffbd53',ink,2));
  oval(0,0,43,33,'#1c351b',ink,3);
  oval(0,0,39,26,rad(-4,-1,36,'#ffe864','#abef42','#35832e'),ink,2);
  path('M0 -26Q23 0 0 26Q-23 0 0 -26Z',ink);dot(8,-13,7,'white');dot(19,-6,3,'white')
 }else if(k==='crate'){
  metal(-44,-44,88,88,['#512c24','#976e42','#ab794e','#562819'],8,true);
  for(let i of [-1,1]){metal(32*i-6,-45,12,90,yellow);for(let j of [-1,1])bolt(32*i,j*32)}
  dot(0,0,28,'#402f2c','#ffcc74',3);
  for(let i of [-1,1])at(0,0,i*.66,()=>{line(0,-18,0,18,'#fff2be',7);for(let j of [-1,1])dot(0,16*j,5,'#fff5cc')})
 }else if(k==='spring'){
  metal(-52,24,104,13,yellow,4,true);
  for(let j=-2;j<=2;j++)at(0,22,j*.55,()=>path('M0 0Q-32 -10 0 -63Q35 -15 0 0Z',vgrad(-63,66,['#c6ff58','#58ac30','#115232']),ink,3),j?.8:1);
  oval(0,9,44,10,'#e6fb64',ink,3);path('M-16 6L0 -9 16 6',null,'#235c30',6)
 }else if(k==='barrel'){
  metal(-37,-43,74,86,dark,10);
  rect(-30,-39,60,78,8,vgrad(-39,78,['#9f0f1c','#ff6720','#ffed38']),'#461a25',3);
  for(let j of [-1,1])metal(-40,j*39-8,80,16,yellow,4,true);
  at(0,1,0,()=>paleoGear('quake'),.45)
 }else if(k==='hammer'){
  metal(-10,-20,20,81,jungleGreen,6);
  metal(-50,-49,100,41,yellow,8,true);
  clawMark(0,-30,.57,ink)
 }else at(0,1,0,egg,1,.87)
}
function fossilVent(){
 metal(-73,-22,146,44,jungleGreen,7,true);
 rect(-60,-15,120,30,7,'#113632',ink,2);
 for(let j=-2;j<=2;j++)at(j*20,1,0,egg,.29);
 for(let i of [-1,1])bolt(i*66,0)
}
function eggPod(){
 metal(-7,-95,14,62,dark);
 dot(0,0,53,'#034039a6','#8bffe4',3);
 at(0,1,.15,egg,.9);
 for(let i of [-1,1])metal(-38,42*i-6,76,12,yellow,4,true);
 path('M-42 -12Q-48 5 -37 19',null,'#fff',4)
}
function paleoMachines(){
 const p=pos(press);
 at(p.x,p.y,0,()=>{
  for(let i of [-1,1])metal(i*44-7,-p.y,14,p.y,dark);
  metal(-71,-21,142,42,jungleGreen,7,true);
  for(let i=-2;i<=2;i++)horn(i*24,13,Math.PI,.82);
  clawMark(0,-6,.54,'#fff3bf')
 });
 at(coil.x,coil.y,0,()=>{
  dot(0,0,63,rad(0,0,62,'#fdff92','#e0ff2800'));
  dot(0,0,49,vgrad(-49,98,yellow),ink,4);
  dot(0,0,39,vgrad(-42,86,['#46873f','#092c23']),ink,4);
  clawMark(0,-4,.87,arc>0?'white':'#b9ff4d');
  for(let j=0;j<3;j++)dot(j*15-15,28,5,(roomFX.secret.knocks||0)>j?'#fcff80':'#568983',ink,2)
 })
}

function babyDino(t,variant){
 const greens=['#67c335','#49c1bb','#ff9130','#ac78fb'],base=greens[variant];
 for(let j=0;j<4;j++){
  const stride=Math.sin(t*21+j*2.6);
  at((j%2?28:-28),10,.57*stride,()=>{
   rect(-11,-3,24,45,9,j<2?'#16564a':base,ink,4);
   oval(3,39,14,6,'#ffdf80',ink,2)
  })
 }
 path('M-40 24Q-97 7 -104 -32Q-76 -10 -49 -20C-16 -69 56 -34 51 3Q38 40 -40 24Z',base,ink,4);
 for(let i=0;i<3;i++)dot(-35+14*i,-10-i*3,6,'#fff6a1');
 at(42,-10,.08*Math.sin(t*18),()=>{
  for(let j=0;j<6;j++){
   let a=j*.72+.14;
   dot(-34*Math.sin(a),-28*Math.cos(a),21,'#f88725',ink,3)
  }
  horn(20,-20,1,.81);horn(44,-4,1,.68);
  path('M-31 0C-29 -55 26 -44 33 -13C72 -10 68 34 18 30Q-31 32 -31 0Z',base,ink,4);
  oval(34,12,24,14,'#fff1a2');dot(47,9,4,ink);
  dot(5,-9,13,'white',ink,2);dot(9,-9,8,ink);dot(11,-12,3,'white');
  path('M18 13Q28 24 40 17',null,ink,3);horn(-11,-24,.74,.85)
 })
}
function paleoField(f,a){
 if(f.k==='ptero'){
  const p=flyerPos(f,a);
  at(p.x,p.y,-f.dir*Math.atan2(W*.92,-2*(a-.57)*F*.78/.6),()=>pteranodon(.38+.78*Math.sin(a*24)),1.36)
 }else if(f.k==='hatch'){
  if(a<.44)at(f.x,f.y-(1-a/.44)*F,-(1-a/.44)*3,egg,1.35);
  else at(f.x,f.y-Math.sin((a-.44)*7)*105,.1,()=>{c.globalAlpha*=clamp(f.life*6,0,1);babyDino(a,0)},.85)
 }else{
  const s=smooth01(a/.22)*smooth01(f.life/.4);
  for(let j=-2;j<=2;j++)at(f.x+78*j,F+16,.17*j,()=>{
   path('M-57 20L-44 -105 0 -222 49 -83 58 20Z',hgrad(-58,116,['#241930','#ad6952','#724127','#261a32']),ink,5);
   path('M-2 -209L-16 -90 14 -115 3 -14',null,'#ff7a09',14);
   path('M-2 -209L-16 -90 14 -115 3 -14',null,'#fff576',5)
  },1,s*(1-.17*Math.abs(j)))
 }
}
function rexSkull(){
 for(let j=0;j<6;j++)at(-100+j*21,-62-46*Math.sin(j*.43),-.8+j*.18,()=>{
  path('M-18 14L-13 -29Q7 -20 18 12Z',vgrad(-29,43,['#ffe154','#ff5010','#a11b06']),ink,4)
 });
 path('M-97 43Q-140 -32 -89 -95Q-31 -150 31 -108C80 -77 71 -76 125 -85C175 -99 205 -65 195 -21Q196 7 169 11L41 -5Q-19 -11 -46 44Z',vgrad(-118,163,['#eaff70','#87df3a','#2aaf44','#08735c','#103b39']),ink,6);
 path('M-86 -94Q-37 -134 12 -111M115 -78Q176 -93 184 -59',null,'#eaff9e',5);
 for(const [x,y,r] of [[-93,-48,11],[-78,-70,7],[-72,-34,6],[-51,-91,6],[-16,-17,6],[4,-26,4],[121,-45,7],[103,-50,4]])dot(x,y,r,'#117042');
 oval(18,-65,37,36,'#135630',ink,4);
 oval(23,-65,31,32,rad(12,-74,47,'#fff793','#ffdf36','#ff6a09'),ink,3);
 oval(33,-61,9,23,ink);dot(34,-75,7,'white');dot(27,-55,3,'white');
 path('M-21 -103Q1 -120 60 -74Q40 -72 6 -89Q-18 -88 -21 -103Z','#9ade4d',ink,4);
 oval(166,-52,14,9,'#9bdc29');oval(166,-48,11,7,'#0a4939');
 path('M-64 25Q-37 -25 36 -20L195 -12Q197 7 169 11L45 0Q-10 -7 -30 27Z','#dfec81',ink,4);
 for(let j=0;j<7;j++)at(11+j*26,-4+j*1.6,.12,()=>{
  path('M-12 0Q-8 23 5 30L12 1Z',vgrad(0,27,['#ffd77c','#fffce9','white']),ink,2.6)
 },j===5||j===1?1.1:.83)
}
function rexJaw(){
 for(let j=0;j<6;j++)horn(14+26*j,7,-.14,j===1||j===5?.94:.65);
 path('M-45 9Q-13 -7 61 1Q144 -6 170 4C176 47 107 56 4 45Q-27 45 -45 9Z',vgrad(0,48,['#72d640','#469c44','#0c695a']),ink,5);
 path('M-22 25Q81 41 164 18Q135 61 6 46Z',vgrad(20,26,['#feffbf','#e3af45']),ink,3);
 for(let j=0;j<4;j++)dot(50+18*j,14,4,'#155938')
}
function rexPose(q){
 const out=q.release?smooth01((q.t-q.release)/.96):0,reach=smooth01((q.t-.49)/1.15)*(1-out);
 const p=q.release?{x:q.exitX*W,y:q.exitY*F}:pos(chest);
 const k=clamp(Math.min(W/535,F/490),.84,1.53),s=k*(.06+.94*smooth01((q.t-.48)/.57))*(1-out);
 const x=q.u*W,y=q.v*F;
 return {x:x+(p.x-164*k*q.side-x)*reach,y:y+(p.y-34*k-y)*reach,k:s,dir:q.side,
  gape:.36+.53*smooth01((q.t-.54)/.57)-.44*smooth01((q.t-1.46)/.22)+.44*out,
  tilt:q.side*(.035*Math.sin(q.t*10)+.13*(1-reach))}
}
function paleoScene(){
 const q=roomFX.secret.sequence;if(!q)return;
 if(q.id==='herd'){
  for(let j=0;j<4;j++){
   const p=herdPath(q,j);
   if(p.u>=0&&p.u<=1)at(p.x,p.y,.06*Math.sin(q.t*20),()=>babyDino(q.t+j,j),q.from,1)
  }
  return
 }
 const x=q.u*W,y=q.v*F,b=rexPose(q),fade=q.release?smooth01((q.release+1.2-q.t)/.36):1;
 at(x,y,0,()=>{
  const r=147*smooth01((q.t-.4)/.33)*fade;
  for(let j=0;j<13;j++)at(0,0,j*TAU/13,()=>{
   path('M0 0L98 17 120 -5 185 13 207 6',null,'#06213c',6);
   path('M0 0L98 17 120 -5 185 13 207 6',null,'#b8faff',2)
  },(.77+.22*Math.sin(j*17))*smooth01(q.t/.41)*fade);
  if(!r)return;
  c.beginPath();
  for(let i=0;i<32;i++){
   const a=i*TAU/32,d=r*(i%2?.9:1.07+.17*Math.sin(8*i));
   c.lineTo(d*Math.cos(a),d*Math.sin(a))
  }
  c.closePath();paint(rad(0,0,r,'#030e1e','#0b2a3a','#155166'),'#b8ffff',7)
 });
 if(!q.beat||b.k<.02)return;
 // Join the opening to the hinged skull with a flexible neck.
 for(const [w,color] of [[154,ink],[143,'#076454'],[108,'#219743'],[78,'#7acb30']]){
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-93*q.side*b.k,y+25*b.k,b.x-140*q.side*b.k,b.y,b.x-63*q.side*b.k,b.y-19*b.k);
  paint(null,color,w*b.k)
 }
 at(b.x,b.y,b.tilt,()=>{
  const y=150*Math.sin(b.gape),x=150*Math.cos(b.gape);
  path('M-77 -28L168 -22L'+x+' '+y+'Q-55 97 -77 -28Z','#500f32',ink,4);
  at(-8,7,b.gape,()=>{
   oval(68,-6,64,17,'#ff6375','#7d1834',3);
   if(!q.grip)sprite('rexBottom',368,132,rexJaw)
  });
  sprite('rexTop',438,332,rexSkull)
 },b.dir*b.k,b.k)
}
function rexForeground(){
 const q=roomFX.secret.sequence;if(!q?.grip)return;
 const b=rexPose(q);
 at(b.x,b.y,b.tilt,()=>at(-8,7,b.gape,()=>sprite('rexBottom',368,132,rexJaw)),b.dir*b.k,b.k)
}
function jurassicAir(t){
 for(let j=0;j<16;j++){
  const a=(t*.44+j*.063)%1;
  glowStamp(418-97*a+19*Math.sin(j*16),399-178*a,4+a*12,13,.88*(1-a),'heat')
 }
 glowStamp(419,398,61,38,.49+.23*Math.sin(6*t),'heat');
 for(const side of [-1,1]){
  for(let j=0;j<15;j++){
   const a=(t*(.89+.07*(j%5))+j*.067)%1,x=627+side*(393+18*Math.sin(j*19)-27*a),y=500+213*a*a;
   line(x,y,x-side*3,y+13+32*a,'#dcffff65',1.4+j%3);
   if(j<5)glowStamp(627+side*(372+21*Math.sin(3*j+t)),717-18*a,63,20,.21*Math.sin(Math.PI*a),'mist')
  }
 }
 for(let j=0;j<3;j++){
  const x=(t*53+j*77)%1590-175;
  at(x,280+45*Math.sin(.8*t+j)+j*24,.15,()=>{
   c.globalAlpha=.64;
   const y=Math.sin(5*t+j)*14;
   path('M-27 '+y+'Q-7 -2 0 1L8 -5L7 0Q16 -3 28 '+y+'Q16 1 4 5L0 10L-3 4Z','#24314d')
  },.53+j*.23)
 }
}
