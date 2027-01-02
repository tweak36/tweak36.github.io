'use strict';
// Ambient motion shares the stage clock and pauses with the picker. No
// physics bodies, score events or random draws from the gameplay simulation.
const lessMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function mistSprite(){
 dot(0,0,31,rad(0,0,31,'#e4faffda','#bce8ff78','#c4e8ff00'))
}
function heatSprite(){
 dot(0,0,31,rad(0,0,31,'#ffec87','#ff730280','#ff4c0000'))
}
function glintSprite(){
 dot(0,0,21,rad(0,0,21,'#fff','#9af1ff61','#8ecbff00'));
 path('M-17 0L-2 -2L0 -21L2 -2L17 0L2 2L0 21L-2 2Z','#f6ffff')
}
function snowSprite(){
 for(let i=0;i<6;i++){
  c.rotate(TAU/6);
  path('M0 0V-14M-4 -10L0 -6L4 -10',null,'#f0ffff',2.2)
 }
}
function glowStamp(x,y,sx,sy,alpha,kind){
 if(alpha<.008)return;
 c.save();c.translate(x,y);c.scale(sx/31,sy/31);c.globalAlpha=alpha;
 sprite(kind,64,64,kind==='mist'?mistSprite:heatSprite);
 c.restore()
}
function glint(x,y,s,alpha){
 if(alpha<.035)return;
 c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=alpha;
 sprite('glint',46,46,glintSprite);c.restore()
}
function steam(x,y,d,t){
 // Each jet billows, expands and cools before another puff starts.
 for(let i=0;i<11;i++){
  const q=(t*.53+i*.091)%1,breath=.52+.48*Math.sin(2.05*t-3*q);
  const size=8+q*49,drift=d*(q*74+Math.sin(t*3+i*.7)*12*q);
  glowStamp(x+drift,y+q*38-112*q*q,size,size*.82,.27*Math.sin(Math.PI*q)*breath,'mist')
 }
}
function workshopAir(bw,bh){
 if(lessMotion?.matches)return;
 const t=time;
 // Positions on the illustrated copper pipes differ between aspect ratios.
 c.save();c.translate((W-bw)/2,-4);
 c.scale(bw/(compact?941:1672),(bh*.75+4)/(compact?1254:705.75));
 if(compact){
  steam(807,298,-1,t);steam(191,698,-1,t+2.7);
  for(const x of [281,661])glowStamp(x,454,70,90,.34+.21*Math.sin(t*2.6),'warm');
  glowStamp(803,956,76,65,.27+.12*Math.sin(t*2.2),'mist')
 }else{
  steam(1360,145,-1,t);steam(380,142,1,t+2.7);
  for(const x of [73,1601])glowStamp(x,48,112,103,.4+.17*Math.sin(t*3),'warm')
 }
 const q=(t*.56)%1;
 c.globalAlpha=.42*Math.sin(q*Math.PI);
 const y=compact?927+q*65:365+q*103;
 line(compact?770:1379,y,compact?842:1522,y,'#8dffff',3);
 c.restore()
}
function lavaFall(t){
 // The exit of the chute curves out before the stream accelerates downward.
 // Trace highlights inside the existing river rather than moving the artwork.
 glowStamp(62,720,107,207,.28+.09*Math.sin(t*4),'warm');
 for(let i=0;i<17;i++){
  const q=(t*(.67+.047*(i%6))+i*.618)%1;
  const a=13+((i*37)%82),travel=29*q+203*q*q;
  const x=a+32*(1-Math.exp(-4*q))+Math.sin(t*4+i*7+q*2)*4;
  const y=607+travel,dy=6+q*(i%3===0?46:22);
  c.globalAlpha=.83*Math.sin(q*Math.PI);
  c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+8*(1-q),y+dy*.48,x+5*(1-q)+2*Math.sin(i+t*4),y+dy);
  c.strokeStyle=i%4===1?'#ef4a02':'#fff792';c.lineWidth=i%3+2;c.stroke()
 }
 c.globalAlpha=1;
 glowStamp(101,836,92,65,.5+.15*Math.sin(t*6),'warm');
 for(let i=0;i<9;i++){
  const q=(t*(1.1+(i%3)*.22)+i*.73)%1;
  const x=108+Math.sin(i*16)*(12+56*q),y=844-Math.sin(q*Math.PI)*(12+i*3);
  c.globalAlpha=.9*Math.sin(q*Math.PI);dot(x,y,1+i%4,'#fff89a')
 }
 c.globalAlpha=1
}
function foundryAir(t){
 lavaFall(t);
 c.save();c.translate(1254,0);c.scale(-1,1);lavaFall(t+1.42);c.restore();
 glowStamp(627,871,285,78,.36+.08*Math.sin(5*t),'warm');
 for(let i=0;i<12;i++){
  const q=(t*(.21+i%4*.037)+i*.53)%1;
  const x=451+q*340,y=859+(i*11)%24+Math.sin(i+t*3)*1.65;
  c.globalAlpha=.85*Math.sin(q*Math.PI);
  line(x-12,y,x+15,y+1,i%3?'#ffef73':'#e84b00',2+i%2)
 }
 c.globalAlpha=1;
 for(let i=0;i<36;i++){
  const q=(t*(.14+.014*(i%7))+i*.731)%1;
  const x=30+(i*179.52)%1182+Math.sin(i*37+q*9)*29;
  const y=859-q*(390+(i*93)%326);
  const intensity=Math.sin(Math.PI*q)*(.77+.23*Math.cos(i+t*7));
  if(i%2===0)glowStamp(x,y,13,17,intensity*.7,'warm');
  c.globalAlpha=.94*intensity;line(x,y,x+1.4,y+2+i%6,i%3?'#ffe791':'#ff8924',2.1+i%3)
 }
 c.globalAlpha=1
}
function frostAir(t){
 for(let i=0;i<9;i++){
  const q=(i*.377+t*.038)%1;
  glowStamp(q*1350-50,819+15*Math.sin(t+i),160,38+(i%3)*14,.25*Math.sin(q*Math.PI),'mist')
 }
 for(let i=0;i<47;i++){
  const q=(t*(.066+.012*(i%7))+i*.681)%1;
  const x=(i*293.7)%1254+Math.sin(i*7+t*.92)*33+q*39;
  const y=50+q*814;
  c.globalAlpha=Math.min(1,q*8,(1-q)*9)*(.49+.12*(i%4));
  if(i%4===0){
   const size=.54+.05*(i%7);
   at(x,y,t*.56+i,()=>sprite('snowflake',34,34,snowSprite),size,size*.91)
  }else dot(x,y,1.7+i%3,'#eafcff')
 }
 c.globalAlpha=1;
 for(const [x,y] of [[117,603],[225,729],[1065,683],[1158,605],[626,222],[338,139]]){
  const glimmer=Math.pow(Math.max(0,Math.sin(t*1.76+x)),9);
  glint(x,y,.4+.58*glimmer,glimmer*.93)
 }
}
function orbitAir(t){
 // Stay inside the sky, beneath the crossbar and above the planet.
 for(let i=0;i<28;i++){
  const x=327+i*181.7%610,y=295+i*97.1%235;
  const twinkle=.5+.5*Math.sin(i*12.34+t*(1.05+i%4*.36));
  glint(x,y,(i%5?.27:.62)*(.42+twinkle*.76),.18+.7*twinkle)
 }
 for(const [x,y] of [[169,370],[1115,369],[838,344],[480,374],[807,152]]){
  const u=.5+.5*Math.sin(t*2.2+y);
  glint(x,y,.7+u*.45,u*.85)
 }
 const q=(t+1.65)%7.8;
 if(q<1.32){
  const u=q/1.32,x=810-486*u,y=284+221*u;
  const len=Math.min(100,114*u,300*(1-u));
  c.globalAlpha=Math.sin(Math.PI*u);
  line(x,y,x+len,y-len*.45,grad(x,y,x+len,y-len*.45,'#ffffff','#b9f2ffad','#b6adff00'),3.5);
  glint(x,y,.6,c.globalAlpha);c.globalAlpha=1
 }
 const x=636+Math.sin(t*.47)*250;
 glowStamp(x,561+.00033*(x-687)**2,110,25,.33+.11*Math.cos(2*t),'mist')
}
function zoneAir(offset,width,top,floor){
 if(lessMotion?.matches)return;
 // Match drawZone's crop, parallax and floor line. Artwork uses 1254px squares.
 c.save();c.translate(offset,-2);c.scale(width/1254,(F+2)/(floor-top));c.translate(0,-top);
 if(zone===1)foundryAir(time);
 else if(zone===2)frostAir(time);
 else if(zone===3)orbitAir(time);
 else if(zone===7)jurassicAir(time);
 else if(zone===6)mansionAir(time);
 else weatherAir(time);
 c.restore()
}
