'use strict';
// A single reward unlocks the entire collection. Keep the original trail slot
// so older loadouts remain compatible, translating its retired value on read.
const ephemeras={orbit:'Orbit',volt:'Volt',bloom:'Bloom',frost:'Frost',wisps:'Wisps',...newAuras};
function ephemeraIcon(kind){
 if(Object.hasOwn(newAuras,kind))return extraIcon(kind);
 if(kind==='orbit'){
  at(0,0,-.42,()=>{
   oval(0,0,38,12,null,ink,9);oval(0,0,38,12,null,'#ffd253',5);
   dot(0,0,25,rad(-10,-15,44,'#fffacf','#ff9ff1','#a643ee','#271063'),ink,3);
   path('M-23 -9Q-4 2 22 -10 M-17 -18Q1 -10 15 -18',null,'#ffcbf5a6',3);
   path('M-38 0C-38 16 38 16 38 0',null,'#ffda54',6);
   path('M-35 3Q-25 11 -7 10',null,'#fffde2',2);
   dot(-10,-13,5,'#fff6d3')
  });
  star(23,-26,10,'#ffed81')
 }else if(kind==='volt'){
  dot(0,0,33,rad(0,0,34,'#bcfeff','#3cbcff','#2c44ca','#0b1140'),ink,3);
  path('M6 -40L-23 4H-6L-14 39 23 -8H8L20 -40Z','#f9ffff',ink,5);
  path('M6 -39L-22 4H-6L-14 38 23 -8H8L20 -39Z','#efffff','#63ffff',3)
 }else if(kind==='bloom'){
  for(let i=0;i<5;i++)at(0,0,i*TAU/5,()=>{
   path('M0 3Q-29 -20 -13 -35Q-6 -39 0 -31Q7 -39 13 -35Q28 -17 0 3Z',vgrad(-35,38,['#fff6fa','#ff91ca','#dd2072']), '#7c2356',2.5);
   path('M0 -6L-6 -22 0 -16 6 -22Z','#fff2e6')
  });
  dot(0,0,10,'#ffcc30','#ac4028',2);dot(-3,-3,4,'#ffffdd')
 }else if(kind==='frost'){
  for(const [color,width] of [['#0f407c',10],['#6bf3ff',6],['#ffffff',2]]){
   for(let j=0;j<6;j++)at(0,0,j*TAU/6,()=>{
    path('M0 -36V0 M-10 -28L0 -18 10 -28',null,color,width)
   })
  }
  path('M0 -15L12 -7 12 7 0 15 -12 7 -12 -7Z','#5080ff','#d9ffff',3);
  star(0,0,9,'white')
 }else if(kind==='wisps'){
  path('M-27 -3C-25 -46 29 -45 30 -4Q33 24 12 35L5 23Q-8 37 -19 31L-13 22Q-27 27 -36 17Q-25 14 -27 -3Z',rad(-6,-9,46,'#fff','#95ffea','#36d4d5','#3b55ec'),ink,3);
  for(let i of [-1,1]){
   oval(12*i,-5,6,10,'#13205b');dot(12*i+2,-9,2.6,'white');
   oval(18*i,6,5,3,'#f380bc')
  }
  path('M-5 5Q0 14 5 5',null,ink,3)
 }
}
function auraPiece(kind,x,y,scale,tilt=0){
 at(x,y,tilt,()=>sprite('ephemera-'+kind,96,96,()=>ephemeraIcon(kind)),scale)
}
function orbitGem(x,y,r,tint){
 dot(x,y,r,tint,ink,1.7);dot(x-r*.29,y-r*.34,r*.38,'white')
}
// All particles use a fixed number of paths and cached painted sprites. Their
// position depends only on pose and time, never on the previous flight path.
function ephemera(kind,t,preview=false,rush=0){
 if(!Object.hasOwn(ephemeras,kind))return;
 if(lessMotion?.matches)t=1.15;
 if(Object.hasOwn(newAuras,kind))return extraEffect(kind,t,preview,rush);
 const rx=preview?110:131,ry=preview?129:143;
 if(kind==='orbit'){
  for(const d of [-1,1]){
   at(0,0,d*.47,()=>{
    oval(0,0,rx,65,null,'#49137b88',8);
    oval(0,0,rx,65,null,d===1?'#ffcb75':'#c592ff',4);
    const a=t*d*1.17+d*.58;
    for(let i=0;i<3;i++){
     const x=rx*Math.cos(a+i*TAU/3),y=65*Math.sin(a+i*TAU/3);
     if(d===1)auraPiece('orbit',x,y,preview?.55:.67);
     else orbitGem(x,y,i===1?9:6,d===1?'#ffb129':'#64fffe')
    }
   })
  }
  for(let j=0;j<6;j++){
   const a=j*TAU/6+.36*t;
   glint((rx+2)*Math.cos(a),ry*Math.sin(a),.4+.14*Math.sin(t*4+j),.95)
  }
 }else if(kind==='volt'){
  for(const d of [-1,1]){
   const wave=Math.sin(t*2.6+d)*15;
   const x=d*rx,y=wave-12;
   for(let j=0;j<2;j++){
    c.beginPath();
    for(let i=0;i<=16;i++){
     const f=i/16,angle=-1.11+f*2.18;
     const jitter=i%2?10*Math.sin(t*9+i*11+j*4):0;
     const px=d*((rx-7*j)*Math.cos(angle)+jitter);
     const py=ry*Math.sin(angle)+wave*.6;
     if(i)c.lineTo(px,py);else c.moveTo(px,py)
    }
    for(const [color,w] of [['#2132ab96',11],['#06dbffcd',5],['#ecffff',2]]){c.strokeStyle=color;c.lineWidth=w/(1+j);c.stroke()}
   }
   auraPiece(kind,x,y,.48,.2*d);
   glint(x-2*d,y-22,.45,.9)
  }
 }else if(kind==='wisps'){
  for(let j=0;j<5;j++){
   const a=t*.95+j*TAU/5,x=rx*Math.cos(a),y=(ry-12)*Math.sin(a)+9*Math.cos(t*4+j);
   glowStamp(x,y,35,40,.5,'mist');
   auraPiece(kind,x,y,.53+.05*Math.cos(a),Math.sin(3*t+j)*.18);
   dot(x-12,y+23+4*Math.sin(t*3),3,'#93fff1');dot(x-17,y+32,2,'#d5ffec')
  }
 }else{
  const frost=kind==='frost';
  for(let i=0;i<16;i++){
   const d=i%2?1:-1,u=(i*.313+t*(.24+.035*(i%3)))%1;
   const x=d*(rx-10+10*Math.sin(8*u+i*4)),y=(u-.5)*ry*2.1;
   const s=.35+.11*Math.sin(i*9+4*u);
   c.save();c.globalAlpha=Math.min(1,6*u,6*(1-u));
   if(i%3===0)auraPiece(kind,x,y,s,t*.84*d+i);
   else if(frost)dot(x,y,2+i%4,'#eaffff','#70d4ff',1.5);
   else at(x,y,t*1.7+i,()=>oval(0,0,4,9,'#ffc2db','#d64783',1.3));
   c.restore()
  }
  for(let j of [-1,1])glint(j*(rx-5),17*Math.sin(t*3+j)-68,.58,.82)
 }
}
function drawEphemera(look,t){
 if(!Object.hasOwn(ephemeras,look.trail))return;
 const h=pos(head),p=pos(chest);
 at(h.x+.35*(p.x-h.x),h.y+.35*(p.y-h.y),0,()=>ephemera(look.trail,t,false,botEnergy()))
}
