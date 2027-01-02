'use strict';
const $=id=>document.getElementById(id), TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const canvas=$('room'),ctx=canvas.getContext('2d');
let c=ctx;
const ink='#06132b',steel=['#506689','#ecfaff','#9fb6d0','#374768','#182a46','#63829c'],
 aqua=['#035989','#22daf7','#89fcff','#0ebde9','#0086be','#024573','#0396bd'],
 dark=['#09152a','#527194','#21395e','#09152c','#080e21','#344664'],
 red=['#81051c','#fc3034','#ff9780','#ff3826','#be091d','#670c24','#f44'],
 yellow=['#ba4802','#ffb302','#fff685','#ffb005','#f37102','#b62e07','#ff9c10'];
function paint(fill,stroke,w=1){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function rect(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)}
function oval(x,y,rx,ry,f,s,l){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);paint(f,s,l)}
function dot(x,y,r,f,s,l){oval(x,y,r,r,f,s,l)}
function path(d,f,s,w=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function line(x,y,u,v,s,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,s,w)}
function at(x,y,a,fn,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
function stops(g,arr){arr.forEach((v,i)=>g.addColorStop(i/(arr.length-1),v));return g}
const grad=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors),
rad=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors),
vgrad=(y,h,arr)=>grad(0,y,0,y+h,...arr),hgrad=(x,w,arr)=>grad(x,0,x+w,0,...arr);
function metal(x,y,w,h,arr=steel,r=4,side=false,edge=ink,l=2){rect(x,y,w,h,r,side?vgrad(y,h,arr):hgrad(x,w,arr),edge,l)}
function bolt(x,y,r=4){dot(x,y,r+1,'#08132a');dot(x,y,r,vgrad(y-r,r*2,steel));line(x-r*.55,y+r*.45,x+r*.55,y-r*.45,'#29344d',1.4)}
function joint(r=13){dot(0,0,r,rad(-r*.3,-r*.4,r*1.3,'#9ebad0','#223b59','#050e27'),ink,1.8);dot(0,0,r*.57,vgrad(-r,r*2,steel),'#0a2339',1.6);bolt(0,0,r*.34)}
function textAt(str,x,y,size,fill='white',edge=ink,width=4,font='Lilita'){
 c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.strokeText(str,x,y)}
 c.fillStyle=fill;c.fillText(str,x,y)
}
function stripes(x,y,w,h){
 c.save();rect(x,y,w,h,1,'#ffb21b');c.clip();for(let i=-h;i<w+h;i+=h*1.65)line(x+i,y+h,x+i+h*.7,y,'#192534',h*.68);c.restore()
}
function setup(g){c=g;c.lineCap='round';c.lineJoin='round'}
function logo(){
 setup($('logo').getContext('2d'));c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,330,118);
 at(153,53,0,()=>{
  c.transform(1,0,-.10,1,0,0);let str='TWEAKBOT',sz=67;c.font=sz+'px Lilita';
  let widths=[...str].map(k=>c.measureText(k).width-1);let w=widths.reduce((a,b)=>a+b);
  c.scale(287/w,1);
  for(let layer=0;layer<4;layer++){let x=-w/2;
   [...str].forEach((k,i)=>{let f=i<5;let shift=(i-3.5);
    at(x+widths[i]/2,shift**2*.53,shift*.035,()=>{
     if(layer===0)textAt(k,0,7,sz,'#061330','#061330',13);
     if(layer===1)textAt(k,0,1,sz,'#091839','#091839',12);
     if(layer===2)textAt(k,0,5,sz,f?'#035293':'#880322',f?'#003862':'#640b13',3);
     if(layer===3)textAt(k,0,0,sz,f?vgrad(-25,52,['#bbffff','#21f4ff','#02beff','#0787ed']):vgrad(-25,52,['#fff8a4','#ff983e','#ff3e18','#ee1220']),f?'#99ffff':'#ffb584',1.5);
    });x+=widths[i]})
  }
 });
 textAt('™',310,34,22,'#fff',ink,5,'Outfit');
 rect(57,86,197,28,7,'#0c1c33','#567691',2);stripes(65,95,23,10);stripes(222,95,23,10);
 c.letterSpacing='2px';textAt(zones[zone].name.toUpperCase(),156,101,zone===6?11:zone===1?16:20,'#ffeaa1',null);c.letterSpacing='0px';setup(ctx)
}
function faceShell(s){
 if(s.id!=='blue')dot(0,1,75,rad(18,-39,119,s.bright,s.mid,s.mid,s.low,ink),ink,3);
 else
 dot(0,1,75,rad(18,-39,119,'#96faff','#1ddcf6','#00acd7','#036699','#03214b'),'#042b50',3);
 dot(0,0,74,grad(0,-75,0,75,'#dfffffaf','#20eaff09','#04669500','#01173973'),vgrad(-74,148,[s.bright,s.light,s.low,s.low]),2);
 path('M-68 -23Q-52 -69 0 -72Q-45 -58 -57 -28Z','#cdffff43');
 for(let sx of [-1,1])at(30*sx,-6,sx*.06,()=>{
  oval(0,0,28,33,'#6df4fe84');
  oval(0,-1,27.8,32.4,vgrad(-34,64,['#004166','#007597','#13b0cf']));
  oval(0,0,26,30.6,rad(7,-7,38,'#fff','#fff','#dae4ef','#8096af'),'#004c71',1)
 })
}
function bodyShell(s){
 metal(-32,-42,64,19,dark,7);
 path('M-39 -32Q-47 -32 -44 -18L-34 34Q-32 43 0 43Q32 43 34 34L44 -18Q47 -32 39 -32Q0 -15 -39 -32Z',hgrad(-45,90,s.id!=='blue'?s.metal:['#013a68','#048ccc','#1bc3e9','#44e8fa','#00a7d3','#035382']),ink,3);
 path('M-42 -28Q-4 -10 40 -30L35 -16Q-4 -3 -38 -17Z','#abffff44');
 path('M-35 25Q0 38 35 25L33 35Q0 50 -33 35Z','#04457488');
 dot(0,4,18,'#0a6e95','#7bf7ff',1.7);dot(0,4,15,rad(-4,-4,22,'#375475','#061639'),ink,2);
 path('M1 -7L-8 6L-1 6L-4 16L9 1H2L7 -7Z','#ffca10','#fff4a9',1.3);
 bolt(-27,22,2.8);bolt(27,22,2.8)
}
function drawArm(lower,s){
 metal(-10,-24,20,48,dark,7);
 if(lower){metal(-16,-18,32,38,s.metal,9);metal(-13,16,26,8,dark,4)}
 else{
  for(let i=-16;i<19;i+=12)metal(-11,i,22,13,s.metal,5,false,ink,1.4);
  oval(0,-18,15,15,rad(3,-24,22,s.bright,s.mid,s.low),ink,2)
 }
}
function hand(open,s){
 for(let i=-1;i<=1;i++)at(i*9,7,-i*.22,()=>{
  metal(-4.8,0,9.6,open?22:11,s.metal,4.7,false,ink,1.4);if(open)line(-4,10,4,10,ink,1.6)
 });
 oval(0,1,16,15,rad(4,-5,22,s.bright,s.mid,s.low),ink,1.8);
 at(-12,-1,.92,()=>metal(-5,-3,10,open?18:13,s.metal,5,false,ink,1.6))
}
function leg(boot,side,s){
 metal(-11,-22,22,42,dark,7);metal(-14,-13,28,26,s.metal,7);
 if(boot)at(0,0,0,()=>{rect(-18,13,46,14,6,'#09213d',ink,2);
  path('M-17 18L-16 4Q-14 -3 4 1Q24 3 27 14L27 19Z',vgrad(0,22,[s.bright,s.light,s.mid,s.low]),ink,2);
  line(-14,22,23,22,'#536e86',2);bolt(-8,10,3)},side,1);
 else{metal(-15,-17,30,24,s.metal,9);metal(-12,5,24,7,steel,3)}
}
function eyeAndMouth(bot,t,eyes,s,now){
 const mood=bot.untilMood>now?bot.mood:'';
 if(mood){
  for(let side of [-1,1])at(side*30,-6,side*.06,()=>{
   if(mood==='stars'){star(0,0,20);return}
   if(mood==='zap'){path('M-1 -22H13L3 -5H14L-10 22L-4 4H-15Z','#ffd832',ink,3);return}
   if(mood==='chill'||mood==='wink'&&side===-1||mood==='smile'){
    oval(0,0,26.5,30.5,vgrad(-30,62,[s.low,s.light,s.mid]));
    path('M-17 3Q0 -17 17 3',null,ink,5);return
   }
   const x=side*(mood==='fish'?-9:0),y=mood==='wow'?-9:0;
   const r=mood==='hot'?6:mood==='squid'?19:14;
   dot(x,y,r,ink);dot(x+r*.29,y-r*.39,r*.33,'white')
  });
  if(mood==='chill'){
   rect(-17,31,34,13,5,'#ecffff',ink,2.6);
   line(-16,37,16,37,ink,1.4);
   for(let i=-1;i<=1;i++)line(i*9,32,i*9,43,ink,1.4)
  }else if(mood==='fish'||mood==='squid'){
   oval(0,39,10,9,ink,'#ffac63',4);
   for(let i=0;i<3;i++){
    const u=(t*1.1+i/3)%1;
    dot(10+u*62,43-u*45,3+5*u,'#68f5ff66','#e5ffff',1.5)
   }
  }else if(mood==='hot'||mood==='wow'){
   oval(0,38,14,17,ink);oval(0,47,9,5,'#fb5880');
   if(mood==='hot')path('M60 -29q-21 31 0 29 18-3 0-29Z','#56ecff','white',2)
  }else{
   path('M-22 29Q0 36 22 28Q3 68 -22 29Z',ink,ink,3);
   path('M-10 43Q0 36 11 42Q0 53-10 43Z','#ff6196')
  }
  return
 }
 let look=bot.look,shock=bot.shock>0,dizzy=bot.dizzy>0;
 for(let side of [-1,1])at(side*30,-6,side*.06,()=>{
   if(!shock&&!dizzy&&(t%4.3<.11||t%8.6>8.53)){oval(0,0,26.5,30.5,vgrad(-30,62,[s.low,s.light,s.mid]));path('M-23 1Q0 15 23 1',null,ink,3)}
   else if(dizzy){
    c.beginPath();for(let i=0;i<15;i+=.25)c.lineTo(Math.cos(i+t*9)*i*1.15,Math.sin(i+t*9)*i*1.15);paint(null,'#081433',3.2)
   }else{
    let px=look.x*7-side*2,py=look.y*7;
    if(!shock&&customPupil(eyes,px,py,t))return;
    oval(px,py,shock?12.5:15.7,shock?15:18.6,rad(px-3,py-6,21,'#1b2b4c','#03081a','#02040d'),'#030918',1.6);
    dot(px+5,py-8,4.6,'white');dot(px-6,py+7,1.6,'#6984a7')
   }
 });
 if(shock||bot.flying||bot.hold){
  let h=shock?14:10;oval(0,39,shock?21:16,h,'#03081b','#02678b',1.3);oval(0,39+h*.52,11,h*.35,vgrad(39,10,['#681035','#f45169']))
 }else if(dizzy)path('M-13 37Q-8 31 -3 36T7 36T14 37',null,ink,3);
 else path('M-13 32Q0 44 14 31',null,ink,3.6)
}
function antenna(t,sway){
 at(0,-70,Math.sin(t*5)*.05+sway,()=>{
  metal(-4,-34,8,34,steel,3,false,ink,1.3);metal(-8,-8,16,10,steel,3);
  dot(0,-37,12,rad(3,-41,16,'#ffff89','#ffc400','#df5900','#892001'),'#ffe885',1.4);dot(3,-41,2.8,'#fff')
 })
}
function star(x,y,r,color='#ffe844'){
 at(x,y,-.15,()=>{c.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2;let k=r*(i%2?.5:1);c.lineTo(Math.cos(a)*k,Math.sin(a)*k)}c.closePath();paint(color,'#ff9423',1.5)})
}
