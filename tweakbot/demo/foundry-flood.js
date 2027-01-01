'use strict';
// The pipe is a single detachable fixture per room. Its flood has its own clock
// so a full tool rack or a Solar Forge combo can't evict the sprinklers.
const lavaPeak=3.65,waterOn=5.35,lavaGone=9.6,allClear=10.35;
function burstLavaPipe(){
 if(roomFX.secret.lava)return;
 roomFX.secret.lava={t:0,level:0,heat:1,fire:0,spray:0,lit:false,nextPop:.42};
 if(typeof logEvent==='function')logEvent('cool');
 noise(1.7,.25,370);chirp(170,60,.54,.08,'triangle')
}
function magmaY(l,x){
 const top=Math.max(F*.315,compact?260:180);
 return F+24-(F+24-top)*l.level+Math.min(l.level*6,1)*
  (8*Math.sin(.017*x+l.t*3.6)+4*Math.sin(.036*x-l.t*5.4))
}
function lavaStep(l,dt){
 const t=l.t+=dt;
 if(t>=allClear){
  roomFX.secret.lava=null;
  chirp(450,720,.22,.047,'triangle');return
 }
 l.level=smooth01((t-.17)/(lavaPeak-.17))*(1-smooth01((t-waterOn-.62)/(lavaGone-waterOn-.62)));
 l.spray=smooth01((t-waterOn)/.35)*(1-smooth01((t-lavaGone+.31)/.65));
 l.heat=1-smooth01((t-waterOn-.3)/1.48);
 if(!l.sprinklers&&t>=waterOn){
  l.sprinklers=true;
  if(typeof window!=='undefined')msg('Sprinklers on!');
  clang(.92);noise(1.3,.3,4600);chirp(850,260,.33,.05)
 }
 if(t>=l.nextPop&&t<lavaGone){
  l.nextPop=t+(l.sprinklers?.43:.35+.18*Math.sin(t*9));
  if(l.sprinklers)noise(.74,.125,3900);
  else chirp(80+Math.abs(Math.sin(t*5))*52,47,.14,.065,'triangle')
 }
 // Contact, not the timer, lights the bot. Hold him clear of the pool and
 // he stays dry. No forced input cancellation or damage to his joints.
 if(!l.lit&&!l.sprinklers&&parts.some(b=>{
  const p=pos(b);return p.y+b.radius>=magmaY(l,p.x)
 })){
  l.lit=true;l.ignition=t;react("hot",1.5);
  wakeBot();roomFX.ice=0;
  const p=pos(chest);burst(p.x,p.y+44,19);noise(.58,.19,960);chirp(160,990,.22,.075,'triangle');
  if(!drag?.body?.robot)for(const b of parts)impulse(b,p.x>W/2?-3:3,-9)
 }
 if(l.lit){
  l.fire=smooth01((t-l.ignition)/.27)*(1-smooth01((t-waterOn-.39)/.85));
  if(l.fire>.2)bot.shock=.2;
  if(!l.out&&t>=waterOn+1.24){
   l.out=true;react("chill",1.9);
   noise(.88,.17,3900);chirp(1250,310,.29,.044)
  }
 }
 if(l.level<=0)return;
 // Viscous lift and a slow rolling current. Stay interactive while the
 // surface falls. Return control to the usual stand-up motor at the end.
 for(const b of [...parts,...props]){
  if(b===drag?.body||b.isStatic()||b.destroy)continue;
  const p=pos(b),u=b.getLinearVelocity(),r=b.radius||28;
  const depth=p.y-magmaY(l,p.x),wet=clamp((depth+r)/(2*r),0,1);
  // Soften the upward rush as the bot clears the crest below the HUD.
  if(b.robot&&l.lit&&depth<0&&u.y<0&&!drag?.body?.robot)
   impulse(b,0,-u.y*dt*6*clamp(-depth/85,0,1)*l.level);
  if(!wet)continue;
  const swirl=(Math.sin(t*2.05+p.y*.005)*2.6+(W/2-p.x)*.005)*l.heat;
  const buoyancy=b.k==='head'?1.94:b.robot?1.51:b===ball?1.12:1.68;
  const down=clamp((F*.38-p.y)*.22,0,32)*l.level;
  const push=clamp((swirl-u.x)*3.15,-40,40);
  const lift=down-gravity()*buoyancy-clamp(3.15*u.y,-47,47);
  impulse(b,dt*wet*push,dt*wet*lift);
  if(!b.robot&&b!==ball)b.setAngularVelocity(b.getAngularVelocity()*(1-2.1*wet*dt)+dt*wet*Math.cos(t+p.x/73))
 }
}
function magmaOutline(l){
 c.beginPath();c.moveTo(-30,F+45);
 for(let x=-30;x<W+55;x+=15)c.lineTo(x,magmaY(l,x));
 c.lineTo(W+55,F+45);c.closePath()
}
function pipeFlow(l){
 const t=l.t,p=roomFX.port;
 const flow=smooth01(t/.18)*(1-smooth01((t-2.05)/.89));
 if(flow<=0)return;
 const endX=p.x+W*.29,drop=magmaY(l,endX)-p.y;
 c.save();c.globalAlpha=flow;
 dot(p.x,p.y,35,rad(p.x,p.y,35,'#fffed2','#ffac17','#f22b00'));
 if(drop>0){
  for(const [w,color] of [[63,'#aa1800'],[53,'#ff4c00'],[34,'#ff9b04'],[13,'#fff66e']]){
   c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x+W*.2,p.y-75,endX,p.y+drop+10);
   c.lineWidth=w*flow;c.strokeStyle=color;c.stroke()
  }
  for(let i=0;i<17;i++){
   const u=(i*.617+t*1.82)%1;
   dot(endX+u*108*Math.sin(9*i),p.y+drop-4*u*(1-u)*(25+i%6*9),3+6*(1-u),'#ffef7a','#ff6100',2)
  }
 }
 c.restore()
}
function magmaPool(l){
 if(l.level<=0)return;
 const y=magmaY(l,0),h=Math.max(F+40-y,1),t=l.t;
 c.save();magmaOutline(l);c.clip();
 rect(-25,y-31,W+55,h+40,0,vgrad(y,h,['#fff894','#ffa606','#fb4b05','#ac1604','#661024']));
 // Broad bands of moving melt, with black cooling plates growing from below.
 for(let i=0;i<26;i++){
  const u=(i*.391+t*.088)%1,x=(W+240)*u-120;
  const z=y+h*((i*.671)%1)+Math.sin(t*4+i)*5;
  oval(x,z,26+i%6*14,3+i%5,i%3?'#ffec5b66':'#8c180e61')
 }
 const cooled=1-l.heat;
 if(cooled>0){
  c.globalAlpha=cooled;
  rect(-25,y-31,W+55,h+40,0,vgrad(y,h,['#6e7696','#302743','#130e22']));
  for(let i=0;i<32;i++){
   const x=(i*.618%1)*W,z=y+h*((i*.421)%1);
   at(x,z,.18*Math.sin(i),()=>sprite('basalt',166,68,()=>{
    path('M-79 2L-42 -24L20 -30L78 -5L48 21L-32 26Z',vgrad(-30,58,['#8b7692','#4a425e','#271c34']),'#17142a',4);
    path('M-71 1L-41 -20L19 -25L69 -5',null,'#c1cbea75',3)
   }),.54+.13*(i%5))
  }
 }
 c.globalAlpha=1;
 c.beginPath();
 for(let x=-30;x<W+55;x+=15)c.lineTo(x,magmaY(l,x)+6);
 c.strokeStyle=cooled>.62?'#c7fbff':'#ffffa2';c.lineWidth=9;c.stroke();c.restore();
 if(l.heat>0){
  c.save();c.globalAlpha=l.heat*Math.min(1,l.level*7);
  for(let i=0;i<22;i++){
   const x=W*(i*.618%1),u=(i*.38+t*(.69+i%3*.19))%1;
   const z=magmaY(l,x)-Math.sin(u*Math.PI)*(13+i%7*7);
   dot(x+u*26,z,2+(1-u)*(i%7+1),'#fff68e','#ff7104',2)
  }
  c.restore()
 }
}
function foundryBack(l){
 const t=l.t;
 pipeFlow(l);magmaPool(l);
 const deploy=smooth01((t-waterOn+.66)/.6)*(1-smooth01((t-lavaGone-.27)/.46));
 if(!deploy)return;
 // Keep both heads inside the play area, clear of the toolbar and buttons.
 const height=compact?215:108;
 for(const side of [-1,1]){
  const x=W*(.5+side*.223),y=(height+30)*deploy-30;
  metal(x-9,-45,18,Math.max(1,y+43),steel,4);
  at(x,y,0,()=>sprite('fireNozzle',100,66,()=>{
   metal(-23,-23,46,26,red,6,true);
   path('M-18 -7H18L38 14H-38Z',hgrad(-38,76,steel),ink,3);
   metal(-41,10,82,12,aqua,5,true);dot(0,-11,7,'#abffff',ink,3);
   for(let i=-2;i<=2;i++)dot(14*i,19,3,ink)
  }));
  if(l.spray<=0)continue;
  const drop=F-y+20;
  c.save();c.globalAlpha=l.spray;
  at(x,y+20,0,()=>{
   const span=W*.36;
   path('M-16 0L'+(-span)+' '+drop+'H'+span+'L16 0Z',vgrad(0,drop,['#d3ffffb5','#40eaff55','#0bafff00']));
   for(let j=-2;j<=2;j++)line(j*7,0,j*span*.44,drop,'#a6faff55',4);
   for(let i=0;i<50;i++){
    const u=(i*.718+t*(1.46+.096*(i%7)))%1;
    const d=(Math.sin(i*13.7)*.97+.03*Math.sin(t*6))*span;
    const z=drop*(.48*u+.52*u*u);
    line(d*u,z,d*u+d*.027,z+8+u*17,i%3?'#d4ffff':'#38d8ff',2+i%3)
   }
  });
  c.restore()
 }
}
function flameTongue(){
 path('M-24 0Q-40 -19 -15 -56Q-16 -38 -9 -36Q6 -60 -6 -94Q31 -72 21 -35Q32 -40 31 -54Q50 -11 16 5Z',vgrad(-94,100,['#ff4911','#ff6e00','#ffce13']),'#db3405',2);
 path('M-16 0Q-21 -14 -6 -37L-4 -23Q12 -33 9 -55Q36 -24 12 2Z',vgrad(-55,59,['#ffb300','#fff960','#ffffde']))
}
function botFlames(l){
 if(!l.fire)return;
 const t=l.t,h=pos(head),p=pos(chest);
 glowStamp(h.x,h.y,130,132,.78*l.fire,'warm');
 for(let i=-3;i<=3;i++){
  const a=i*.48,s=l.fire*(.83+.12*Math.sin(t*9+i*7));
  at(h.x+Math.sin(a)*65,h.y-Math.cos(a)*65,a*.39+.12*Math.sin(t*8+i),()=>sprite('flame',98,210,flameTongue),s,s*(1.03+.19*Math.cos(i*6.9+t*12)))
 }
 for(let i of [-1,1])at(p.x+37*i,p.y+22,.35*i,()=>sprite('flame',98,210,flameTongue),.8*l.fire);
 for(let i=0;i<13;i++){
  const u=(i*.61+t*1.34)%1;
  dot(h.x+Math.sin(i*21+t)*90,h.y-61-u*126,1+4*(1-u)*l.fire,'#fff688')
 }
}
function foundryFront(l){
 if(l.level>0){
  c.save();magmaOutline(l);c.clip();
  rect(-25,0,W+50,F+45,0,l.heat>.45?'#ff620029':'#87dfff21');c.restore()
 }
 if(!l.spray)return;
 const t=l.t,h=pos(head);
 for(let i=0;i<16;i++){
  const u=(i*.714+t*.87)%1,x=(i*.618%1)*W+Math.sin(t*5+i)*u*53;
  const a=l.spray*Math.sin(Math.PI*u);
  glowStamp(x,magmaY(l,x)-u*119,47+u*80,27+u*58,.59*a,'mist');
  if(i%2===0)glowStamp(h.x+Math.sin(i*8)*57,h.y-50-91*u,35+22*u,41+30*u,.31*a,'mist')
 }
}
