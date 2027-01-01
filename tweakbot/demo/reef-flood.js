'use strict';
// A breach is stored in glass-relative coordinates. Its repair stays on the back
// wall while the water surface and buoyancy follow changes in viewport height.
const reefFill=2.95,reefDrain=8,reefEnd=11;
function floodReef(h){
 const s=roomFX.secret;
 if(zone!==4||s.seal||h.hp!==0)return false;
 // Exclude the deck, ceiling, rounded brass frame and the copper pipes.
 const x=Math.abs(h.u-.5);
 if(x>(compact?.439:.415)||h.v<(compact?.08:.045)||h.v>.919||
    x>.35&&(h.v<.17||h.v>.84))return false;
 s.seal=h;
 s.flood={t:0,level:0,swimming:false,nextPop:0};
 shake=6;burst(h.u*W,h.v*F,21,'shard');
 if(typeof logEvent==='function')logEvent('tide');
 noise(.38,.25,5200);noise(2.4,.34,1180);chirp(430,86,.59,.09,'triangle');
 return true
}
function waterY(f){return F+26-(F*.938+26)*f.level}
function waveY(f,x,physical=false){
 const scale=Math.min(1,7*f.level)*(!physical && lessMotion?.matches ? .18 : 1);
 return waterY(f)+scale*(9*Math.sin(x*.019+f.t*4)+4*Math.sin(x*.04-f.t*5.8))
}
function floodStep(f,dt){
 f.t+=dt;
 const t=f.t;
 if(t>=reefEnd){
  roomFX.secret.flood=null;
  if(bot.mode==='loose')bot.settled=0;
  chirp(380,730,.18,.045,'triangle');
  return
 }
 f.level=smooth01(t/reefFill)*(1-smooth01((t-reefDrain)/(reefEnd-reefDrain)));
 if(t>=reefDrain&&!f.draining){
  f.draining=true;react("wink",1.35);
  noise(2.4,.31,650);chirp(480,95,1.2,.06);
  if(typeof window!=='undefined')msg('Draining!')
 }
 if(t>f.nextPop){
  f.nextPop=t+(f.draining?.19:t<reefFill?.24:.78);
  const hz=230+125*(1+Math.sin(19*t));
  chirp(hz,hz*1.8,.104,.026)
 }
 if(!f.swimming&&waterY(f)<F-28){
  f.swimming=true;react("fish",2.7);wakeBot();bot.shock=.75
 }
 if(!f.swimming)return;
 // Acceleration is in world units. Each link displaces water independently,
 // so a loose wrist drifts and the head rises before the heavier boots.
 const drift=Math.sin(1.39*t),g=gravity();
 for(const b of [...parts,...props]){
  if(b===drag?.body||b.isStatic()||b.destroy)continue;
  const p=pos(b),v=b.getLinearVelocity(),r=b.radius||32;
  const depth=p.y-waveY(f,p.x,true),wet=clamp((depth+r)/(2*r),0,1);
  if(!wet)continue;
  const buoy=b.k==='head'?1.62:b.k==='boot'?1.18:b.robot?1.45:b===ball?1.13:1.5+.09*Math.cos(r);
  // An upper return current keeps the drifting bodies below the HUD.
  const band=b.robot ? .445 : .36+.10*Math.sin(r*13+b.born);
  const down=clamp((F*band-p.y)*.17,0,23)*f.level;
  const swirl=3.7*Math.sin(p.y*.006+1.45*t)+1.85*drift;
  const pull=clamp(((p.x<W/2?.24:.76)*W-p.x)/66,-4,4);
  const flow=f.draining?pull:swirl+(W*.5-p.x)*.003;
  const rise=1.32*Math.cos(t*2.3+p.x*.01);
  const dragY=clamp(2.05*v.y,-34,34);
  impulse(b,dt*wet*clamp((flow-v.x)*2,-38,38),dt*wet*(rise+down-g*buoy-dragY));
  if(!b.robot&&b!==ball)b.setAngularVelocity(b.getAngularVelocity()*(1-1.7*wet*dt)+wet*dt*2.2*Math.sin(t*2+p.x*.014))
 }
}
function floodJet(f){
 const t=f.t,h=roomFX.secret.seal,ox=h.u*W,oy=h.v*F;
 const width=smooth01(t/.18)*(1-smooth01((t-reefFill+.6)/.6));
 if(width<=0)return;
 const surface=waterY(f),distY=Math.max(0,surface-oy),dir=ox<W/2?1:-1;
 const dx=dir*Math.min(W*.23,Math.sqrt(distY)*6);
 c.save();c.globalAlpha=width;
 dot(ox,oy,54,rad(ox,oy,53,'#09275d','#0569a5','#86ffff'), '#c9ffff',4);
 if(distY>0){
  // A falling sheet with three highlights and spray at its point of impact.
  for(const [w,col] of [[61,'#006cc4'],[50,'#0ccbf7'],[27,'#83faff'],[9,'#f0ffff']]){
   c.beginPath();c.moveTo(ox,oy);
   c.quadraticCurveTo(ox+dx*.74,oy-37,ox+dx,surface);
   c.strokeStyle=col;c.lineWidth=width*w;c.stroke()
  }
  for(let i=0;i<19;i++){
   const q=(t*2+i*.713)%1;
   dot(ox+dx+Math.sin(i*27)*q*100,surface-4*q*(1-q)*(23+i%7*7),2+6*(1-q),i%3?'#a4faff':'#fff')
  }
 }
 for(let i=0;i<12;i++){
  const q=(t*1.6+i*.13)%1;
  bubbleBead(ox+Math.sin(i*31)*(26+q*76),oy-98*q,3+(1-q)*11)
 }
 c.restore()
}
function waterPath(f,offset){
 c.beginPath();c.moveTo(-18,F+46);
 for(let x=-18;x<W+41;x+=18)c.lineTo(x,waveY(f,x)+offset);
 c.lineTo(W+41,F+46);c.closePath()
}
function floodBack(f){
 c.save();
 floodJet(f);
 if(f.level>0){
  waterPath(f,0);c.clip();
  const y=waterY(f);
  rect(-20,y-24,W+40,F+85-y,0,vgrad(y,Math.max(1,F+41-y),['#77fffda6','#009ee591','#0262b8b0','#05357dc0']));
  if(!lessMotion?.matches){
   for(let i=0;i<6;i++){
    const x=W*(i+.35)/6+31*Math.sin(i+f.t*1.5);
    at(x,y,Math.sin(i+f.t*.6)*.24,()=>path('M-8 0H14L106 800H-54Z',vgrad(0,800,['#c6fffd66','#54eeff00'])))
   }
  }
  for(let i=0;i<38;i++){
   const q=(f.t*(.18+.057*(i%5))+i*.71)%1;
   let x=W*((i*.413)%1)+18*Math.sin(f.t*3+i);
   if(f.draining)x+=(W*(x<W/2?.24:.76)-x)*q;
   bubbleBead(x,F+21-(F+30-y)*(f.draining?1-q:q),3+i%11)
  }
 }
 c.restore();
 if(f.draining){
  for(const side of [-1,1])at(W*(.5+side*.26),F-6,0,()=>{
   const d=Math.sin((f.t-reefDrain)*Math.PI/(reefEnd-reefDrain));
   oval(0,0,67,14,'#06224a','#a4fcff',3);
   for(let i=-3;i<=3;i++)line(i*16,-8,i*16,8,'#4393b7',6);
   for(let i=0;i<6;i++){
    const q=(i/6+f.t*1.55)%1;
    oval(Math.cos(q*9)*12,-q*d*89,12+q*64,4+q*10,null,'#b8fffeaf',3)
   }
  })
 }
}
function floodFront(f){
 // A very light tint preserves the eyes, controls, and foreground hit effects.
 c.save();waterPath(f,0);c.clip();
 rect(-18,0,W+36,F+46,0,'#14c8fe24');
 c.beginPath();
 for(let x=-18;x<W+41;x+=18)c.lineTo(x,waveY(f,x)+4);
 c.strokeStyle='#d7ffff';c.lineWidth=6;c.stroke();
 for(let i=0;i<26;i++){
  const x=((i*.618+f.t*.042)%1)*W;
  oval(x,waveY(f,x)+9,8+i%11,2+i%4,'#b2fffbbe')
 }
 if(!lessMotion?.matches){
  const p=pos(head);
  for(let i=0;i<6;i++){
   const q=(f.t*.96+i*.167)%1;
   bubbleBead(p.x+33+Math.sin(9*q)*10,p.y+32-q*166,3+q*6)
  }
 }
 c.restore()
}
