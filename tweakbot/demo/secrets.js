'use strict';
// Room-local state. No timers survive a room change, pause, or reset.
const secretNames=['Short Circuit','Solar Forge','Deep Freeze','Spacewalk'];
function freshSecret(){
 return {sequence:null,readyAt:0,power:-20,spin:-20,heat:-20,cold:-20,smash:-20,seal:null,flight:null,found:false}
}
function discover(){
 const s=roomFX.secret;
 s.found=true;
 if(typeof window!=='undefined'&&typeof document.getElementById==='function')msg(secretNames[zone]+'!');
 chirp(498,747,.13,.055,'triangle');chirp(747,996,.2,.05,'triangle',.11)
}
function signalSecret(k){
 const r=roomFX,s=r.secret;
 if(zone===3||s.sequence||time<s.readyAt)return;
 s[k]=time;
 const trigger=zone===0?r.steam>0&&time-s.power<3.4:
  zone===1?time-s.spin<3&&time-s.heat<3:time-s.cold<2.4&&time-s.smash<1.3;
 if(!trigger)return;
 s.sequence={t:0,beat:0,blocks:[]};
 s.readyAt=time+10;
 discover()
}
function nextBeat(q,t){
 if(q.t<t)return false;
 q.beat++;return true
}
function secretStep(dt){
 const r=roomFX,s=r.secret,q=s.sequence;
 if(!q)return;
 q.t+=dt;
 if(zone===0){
  // Carry a live charge through the steam line, crane, overhead lamp and chassis.
  const nodes=[coil,r.port,pos(ball),r.light,pos(chest)];
  if(q.beat<4&&nextBeat(q,.04+q.beat*.28)){
   const p=nodes[q.beat];burst(p.x,p.y,11);chirp(200+q.beat*140,90,.23,.06,'sawtooth');
   if(q.beat===2){ball.swing=time+.02;ball.until=time+1.45}
   if(q.beat===4){
    wakeBot();bot.shock=.75;bot.dizzy=1;shake=6;
    for(let b of parts)impulse(b,p.x<W/2?8:-8,-18);
    chest.setAngularVelocity(14);award(p.x,p.y,180);
    for(let b of props)if(b!==drag?.body&&b!==ball)impulse(b,rand(-5,5),-10);
    noise(.55,.29,4600)
   }
  }
  if(q.t>1.43)s.sequence=null
 }else if(zone===1){
  // Three forged embers arc away from the spinning cutter and bounce across the floor.
  if(q.beat<3&&nextBeat(q,.1+.31*q.beat)){
   const p=pos(ball),x=clamp(p.x,52,W-52),y=clamp(p.y,65,F-60);
   reserveSlot();
   const ember=item('slag',x,y);
   const t=.68,goal=clamp(pos(chest).x+(q.beat-2)*115,55,W-55);
   ember.setLinearVelocity(V((goal-x)/P/t,(F-57-y)/P/t-gravity()*t*.5));
   ember.setAngularVelocity(16);ember.forged=true;ember.tidy=true;
   burst(x,y,15);clang(.5+q.beat*.17);noise(.22,.18,640)
  }
  if(q.t>1.52)s.sequence=null
 }else if(zone===2){
  // Flash-freeze nearby loose props, then kick them away in a single expanding ring.
  if(!q.beat){
   q.beat=1;q.origin=pos(chest);r.ice=.78;wakeBot();
   q.blocks=props.filter(b=>b!==ball&&b!==drag?.body&&dist(pos(b),q.origin)<510).slice(0,7);
   chirp(690,2080,.6,.045)
  }
  if(q.t<.75){
   q.blocks=q.blocks.filter(b=>props.includes(b)&&b!==drag?.body);
   for(const b of q.blocks){b.setLinearVelocity(V(0,-gravity()*dt));b.setAngularVelocity(0)}
  }else if(q.beat===1){
   q.beat=2;r.ice=0;
   let p=pos(chest);q.origin=p;
   for(let b of q.blocks)if(props.includes(b)&&b!==drag?.body){
    let u=pos(b);burst(u.x,u.y,6,'shard');impulse(b,u.x<p.x?-13:13,-10)
   }
   burst(p.x,p.y,32,'shard');shake=7;noise(.39,.38,4550);chirp(1600,180,.24);
   wakeBot();for(const b of parts)impulse(b,p.x<W/2?5:-5,-16);
   award(p.x,p.y,160);bot.dizzy=1;
   zoneEffect('wave',p,.53,{size:322})
  }
  if(q.t>1.33)s.sequence=null
 }
}
function trySpacewalk(h){
 const r=roomFX,s=r.secret;
 if(zone!==3||s.seal||s.flight||drag?.body||h.hp!==0)return;
 if(h.u<.20||h.u>.80||h.v<.27||h.v>.65)return;
 s.seal=h;
 s.flight={t:0,h,from:pos(chest),restored:false};
 r.ice=0;bot.shock=.6;bot.dizzy=0;
 // A deliberate breach takes priority over any active gravity wells.
 r.fields=r.fields.filter(f=>!['vacuum','ufo','nova'].includes(f.k));
 r.leaks=[];r.shots=[];r.guns=[];arc=0;
 effects=effects.filter(f=>f.type!=='points');
 shake=0;flash=0;discover();noise(.85,.23,2150);chirp(180,1300,.74,.07,'triangle')
}
function stepFlight(dt){
 const r=roomFX,s=r.secret,f=s.flight;
 f.t+=dt;
 if(f.t>=1.34&&!f.restored){
  f.restored=true;
  for(const b of parts)world.destroyBody(b);
  parts=[];joints=[];breaking=[];spawnRobot();
  bot.look={x:0,y:-.32};bot.shock=0;
  chirp(1260,420,.39,.055);chirp(460,950,.29,.045,'triangle',.4)
 }
 if(f.t>=2.23){
  s.flight=null;s.safeUntil=time+1.15;
  activeUntil=time+3;bot.clearLedge=true;
  for(const b of props){
   let p=pos(b);
   // Brake loose debris before the tractor beam drops its passenger.
   const u=b.getLinearVelocity();
   b.setLinearVelocity(V(u.x*.09,u.y*.09));b.setAngularVelocity(0);
   if(b!==ball&&Math.abs(p.x-W/2)<136&&p.y>F-335)impulse(b,p.x<W/2?-4:4,-1)
  }
  burst(W/2,F-39,16);award(W/2,F-268,200);chirp(640,1230,.16,.06)
 }
}
function smooth01(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function flightScene(){
 const f=roomFX.secret.flight,t=f.t,x=f.h.u*W,y=f.h.v*F;
 const open=smooth01(t/.32)*(1-smooth01((t-1.05)/.38));
 const size=48+open*73;
 // Broken pressure window with a swirl of stars and fragments.
 if(t<1.44)at(x,y,0,()=>{
  dot(0,0,size,rad(-size*.24,-size*.33,size*1.35,'#953eca','#180b53','#04051b'),'#c8f9ff',4);
  for(let i=0;i<32;i++){
   const u=1-((i*.618+t*.9)%1),a=i*7+t*2.6;
   const px=Math.cos(a)*size*u,py=Math.sin(a)*size*u;
   star(px,py,i%4+1,'#ffeeff')
  }
  for(let i=0;i<14;i++)at(0,0,i*TAU/14+t*1.3,()=>{
   const d=size+open*(.5+.5*Math.sin(i*34+t*5))*54;
   line(size*.84,0,d,0,'#b5e8ff70',3);
   at(d,0,t*4,()=>path('M-6 -13L9 1L-5 8Z','#a3dcff9e','white',1.4))
  })
 });
 if(!f.restored){
  const u=smooth01(t/.81),a=smooth01((t-.81)/.52),scale=(1-.84*u)*(1-a);
  const xx=f.from.x+(x-f.from.x)*u+Math.sin(u*Math.PI)*54+Math.sin(a*Math.PI)*35;
  const yy=f.from.y+(y-f.from.y)*u-46*Math.sin(u*Math.PI)-a*40;
  const center=pos(chest);
  if(scale>.005)at(xx,yy,u*TAU+a*2,()=>{c.translate(-center.x,-center.y);drawRobot()},scale)
 }else{
  const u=smooth01((t-1.36)/.74),fade=1-smooth01((t-2.03)/.2);
  const beamY=F-353;
  c.save();c.globalAlpha=fade;
  at(W/2,beamY,-.07,()=>toolImage('ufo'),1.22);
  path('M'+(W/2-40)+' '+(beamY+15)+'l-91 338h262l-91 -338Z',vgrad(beamY,353,['#69fffada','#70ffbb33']));
  for(let i=0;i<6;i++){const z=(t*1.8+i/6)%1;oval(W/2,beamY+z*334,41+z*88,11,null,'#abffdfaa',3)}
  c.restore();
  if(u>.001)at(W/2,beamY+26+u*219,0,()=>{c.translate(-W/2,-F+108);drawRobot()},u)
 }
}
function secretOverlay(){
 const s=roomFX.secret,q=s.sequence;
 if(s.seal&&(!s.flight||s.flight.t>1.32)){
  at(s.seal.u*W,s.seal.v*F,0,()=>{
   for(let i=0;i<6;i++)at(0,0,i*TAU/6,()=>path('M-35 -60H35L10 -18H-10Z',vgrad(-60,42,['#496b9b','#183357','#0a1631']),ink,2));
   dot(0,0,24,ink,'#68fff9',3);path('M-10 0L-3 8L12 -8',null,'#87ffd4',5)
  })
 }
 if(!q)return;
 if(zone===0){
  const nodes=[coil,roomFX.port,pos(ball),roomFX.light,pos(chest)];
  for(let i=1;i<=q.beat;i++)if(q.t<.42+(i-1)*.28)lightning(nodes[i-1],nodes[i])
 }else if(zone===1){
  const p=pos(ball);
  for(let i=0;i<5;i++)at(p.x,p.y,i*TAU/5+q.t*8,()=>path('M0 -65Q-68 -63 -72 -11',null,i%2?'#ffeb6f':'#ff8026',5))
 }else if(zone===2&&q.beat===1){
  const p=pos(chest);
  for(let b of q.blocks)if(props.includes(b)){
   const a=pos(b);
   at(a.x,a.y,b.getAngle(),()=>{
    rect(-48,-51,96,102,14,'#48cfff66','#c6ffff',3);
    path('M-44 -7L-27 -40L24 -45M10 45L44 14',null,'#edffff',4)
   });
   line(p.x,p.y,a.x,a.y,'#73edff88',2)
  }
 }
}
