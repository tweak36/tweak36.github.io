'use strict';
let zone=0,choosing=false;
const zones=[
 {name:'Workshop',tip:'Steam vents & high voltage',color:'#55f1ff',gear:[]},
 {name:'Lava Foundry',tip:'Rupture the lava pipe',color:'#ffac39',src:'assets/lava.png',gear:[['meteor','Meteor'],['geyser','Erupt'],['slag','Magma']]},
 {name:'Frost Lab',tip:'Shatter the ice canopy',color:'#65edff',src:'assets/frost.png',gear:[['spike','Icicles'],['drift','Blizzard'],['snow','Snowball']]},
 {name:'Orbit Bay',tip:'Crack the core in low gravity',color:'#eaa0ff',src:'assets/orbit.png',gear:[['ufo','UFO'],['nova','Nova'],['warp','Warp']]},
 {name:'Reef Base',tip:'Sound the deep sea',color:'#60ffda',src:'assets/reef.png',gear:[['bubble','Bubble'],['sonar','Sonar'],['anchorDrop','Anchor']]},
 {name:'Storm Spire',tip:'Charge the storm',color:'#ffe36a',src:'assets/storm.png',gear:[['twister','Twister'],['thunder','Bolt'],['hail','Hail']]},
 {name:'Haunted Mansion',slug:'mansion',suit:'bones',tip:'Skeleton Bot • Tap the clock',color:'#86ffcf',src:'assets/mansion.png',gear:[['bats','Bats'],['hex','Hex'],['toll','Toll']]},
 {name:'Jurassic Disaster',slug:'jurassic',suit:'dino',tip:'Dino Bot • Crack the glass',color:'#bcff68',src:'assets/jurassic.png',gear:[['hatch','Hatch'],['quake','Quake'],['ptero','Ptero']]}
];
const exclusive=new Set();
for(const z of zones)for(const t of z.gear){
 t.push(124,119,0);exclusive.add(t[0]);toolByKey[t[0]]=t
}
function roomTools(){
 if(!zone)return tools;
 return zones[zone].gear.concat(tools.slice(3).map(t=>roomLabels[zone][t[0]]?[t[0],roomLabels[zone][t[0]],...t.slice(2)]:t))
}
function gravity(){return zone===3?9:zone===4?16:23}
const cardsArt=['assets/workshop-card.jpg','assets/lava-card.jpg','assets/frost-card.jpg','assets/orbit-card.jpg','assets/reef-card.jpg','assets/storm-card.jpg','assets/mansion-card.jpg','assets/jurassic-card.jpg'];
let requestRoom=0;
function closePicker(){
 requestRoom++;choosing=false;$('chooser').close();prevTime=0
}
async function chooseScene(i,fromLink=false){
 const token=++requestRoom,z=zones[i];
 if(zone===i){closePicker();return}
 if(!fromLink)wake();
 $('statusRoom').textContent='Loading '+z.name+'…';
 try{
  if(i&&!z.img){
   const img=new Image();
   await loadImage(img,z.src);
   if(img.decode)await img.decode();
   if(token!==requestRoom||!choosing)return;
   z.img=img
  }
  if(token!==requestRoom||!choosing)return;
 }catch{
  if(token===requestRoom)$('statusRoom').textContent='Could not load '+z.name+'. Tap to retry.';
  return
 }
 if(zone)zones[zone].img=null;
 zone=i;previewSuit=equipped.suit>=7?false:z.suit;discardUndo();reset(true);started=true;logo();buildRack();
 $('choose').classList.toggle('longName',!!z.suit);$('roomName').textContent=z.name;$('choose').style.setProperty('--hue',z.color);
 msg(z.tip);chirp(240,620,.24,.07,'triangle');
 closePicker()
}
function setupRooms(){
 const panel=$('chooser'),cards=$('roomList'),toggle=$('choose');
 loadStamps();initRank();initBench();
 panel.onclose=()=>{if(!panel.open){requestRoom++;choosing=false;prevTime=0}};
 $('leave').onclick=closePicker;
 panel.onclick=e=>{if(e.target===panel)closePicker()};
 for(const tab of ['room','log','look','daily','rank'])$(tab+'Tab').onclick=()=>benchTab(tab);
 for(const [i,z] of zones.entries()){
  const btn=document.createElement('button');
  btn.className='scene';btn.style.setProperty('--hue',z.color);
  btn.innerHTML='<img alt=""><span class="stars" aria-hidden="true"></span><b>'+z.name+'</b><small>'+z.tip+'</small>';
  btn.setAttribute('aria-label',z.name+' — '+z.tip);
  if(z.suit){btn.classList.add('featured',z.slug);cards.prepend(btn)}else cards.appendChild(btn);
  z.card=btn;
  btn.onclick=()=>chooseScene(i)
 }
 updateProgress();
 function openPicker(tab){
  cancelDrag();choosing=true;
  $('statusRoom').textContent='';
  zones.forEach((z,i)=>{
   const im=z.card.firstElementChild;
   if(!im.getAttribute('src')||im.complete&&!im.naturalWidth)im.src=cardsArt[i];
   z.card.setAttribute('aria-pressed',String(i===zone))
  });
  benchTab(tab);panel.showModal();panel.scrollTop=0
 }
 toggle.onclick=()=>openPicker('room');
 $('myBot').onclick=()=>openPicker('look');
 $('score').onclick=()=>openPicker('rank');
}
function zoneArt(k){
 if(['hatch','quake','ptero'].includes(k))return paleoGear(k);
 if(['bats','hex','toll'].includes(k))return hauntGear(k);
 if(specialArt(k))return;
 const hot=['#fffde5','#ffec50','#ff8114','#c72508','#661720'],cold=['#fff','#acffff','#3bcaff','#135bdd','#102968'];
 if(k==='snow'||k==='slag'||k==='meteor'){
  if(k==='meteor')path('M-50 5Q-59 -29 -4 -61L-8 -36L54 -56L32 -17L55 -26L37 29Z',vgrad(-58,84,hot),'#90201d',4);
  at(k==='meteor'?-8:0,k==='meteor'?13:0,0,()=>{
   dot(0,0,48,rad(-18,-25,76,...(k==='snow'?cold:hot)),ink,4);
   if(k==='snow'){
    for(let [x,y,r] of [[-26,6,9],[5,-28,13],[22,8,11],[-3,26,7]]){dot(x,y,r,'#409be84a');dot(x-3,y-4,r,'#fff9')}
   }else{
    for(let i=0;i<5;i++)at(0,0,i*TAU/5,()=>path('M-21 -38Q-3 -53 19 -40L14 -21L-6 -15Z',vgrad(-42,32,['#ab5841','#5e3031','#2a1a2c']),'#631017',2));
    path('M-11 -6L7 -15L19 4L-6 14Z','#552238')
   }
   star(-24,-23,8)
  },k==='meteor'?.86:1)
 }else if(k==='spike'){
  for(let i of [-1,1,0])at(i*32,i?0:4,-i*.22,()=>{
   path('M-22 -40L-3 -57L23 -39L1 57Z',hgrad(-22,45,cold),ink,4);
   path('M-22 -40L-3 -27L23 -39L-3 -57Z','#b5ffff','#fff',2);
   line(-3,-27,1,50,'#fff',2)
  },i?.74:1);star(-21,-22,11)
 }else if(k==='geyser'){
  path('M-56 47L-25 2H28L56 47Z',vgrad(2,46,['#ff6c00','#813332','#311531']),ink,5);
  oval(0,5,26,9,'#ffda32','#ff4b0b',4);
  path('M-15 10Q-14 -18 -49 -38Q-27 -40 -9 -23L0 -60L10 -18Q21 -44 49 -42Q22 -23 16 9L6 30L0 5L-11 41Z',vgrad(-58,92,hot),'#ff5b02',3);
  for(let x of [-33,-18,21,43])dot(x,-28-Math.abs(x*7%25),5,'#ffed60','#ff5b02',3)
 }else if(k==='drift'){
  for(let i=0;i<6;i++)at(0,0,i*TAU/6,()=>{
   for(const [w,col] of [[14,'#0652af'],[8,'#abffff'],[3,'#fff']]){
    line(0,0,0,-50,col,w);path('M-16 -43L0 -29L16 -43',null,col,w)
   }
  });dot(0,0,15,vgrad(-15,30,cold),'#fff',3)
 }else if(k==='ufo'){
  path('M-17 0L-44 52H44L17 0',vgrad(0,52,['#fff','#60ff99','#31ffa432']));
  at(0,-6,-.12,()=>{
   oval(0,8,60,22,vgrad(-14,44,plum),ink,4);
   oval(0,-2,58,17,vgrad(-19,34,steel),ink,4);
   path('M-35 -5C-35 -59 34 -59 35 -5Q0 11 -35 -5',rad(-10,-35,47,'white','#40ffcd','#154585'),ink,4);
   for(let i=-2;i<=2;i++)dot(i*21,21-i*i*2,4,'#88ff65',ink,2)
  })
 }else if(k==='nova'){
  dot(0,0,54,rad(0,0,58,'#fff','#ef62ff','#482c9f'),ink,3);
  star(0,0,48,'#ffcfff');at(0,0,.72,()=>star(0,0,44,'#fff'));
  oval(0,0,59,20,null,'#86fcff',4)
 }else if(k==='warp'){
  for(let i of [-1,1])at(i*22,i*15,.42,()=>{
   oval(0,0,28,45,'#0a0e39',ink,13);oval(0,0,28,45,null,i<0?'#25eaff':'#f462ff',9);oval(0,0,27,45,null,'white',2);
   oval(0,0,15,25,null,'#8b6bff',4)
  })
 }
}

function zoneEffect(k,p,d,extra={}){
 const list=roomFX.fields;
 if(list.length>=30)list.shift();
 list.push({k,x:p.x,y:p.y,life:d,d,...extra})
}
function zoneHit(p,r,x,y,pts){
 let hit=parts.some(q=>dist(pos(q),p)<r+q.radius);
 if(hit){
  wakeBot();roomFX.ice=0;bot.shock=.48;bot.dizzy=.91;
  for(const b of parts)impulse(b,x,y);
  chest.setAngularVelocity(x<0?-10:10);
  award(p.x,p.y,pts)
 }
 for(let b of props){
  if(b===drag?.body||dist(pos(b),p)>r+b.radius)continue;
  impulse(b,x*1.1,y*.86);b.setAngularVelocity(-9);
  if(b.k==='crate')b.destroy=true;
  if(['barrel','mine'].includes(b.k))b.countdown=.22
 }
 return hit
}
function smashZone(p){
 const r=roomFX;
 if(r.duct.isStatic()&&dist(p,r.port)<99)breakVent(9,-5);
 if(r.lampCD<=0&&dist(p,r.light)<78)zapLamp()
}
function activateZone(k,aim){
 const t=pos(chest),p=aim?{x:clamp(aim.x,20,W-20),y:clamp(aim.y,20,F-20)}:t;
 const s=p.x<W*.5?-1:1;
 if(aim){smashZone(p);if(k!=='warp')fracture(p.x,p.y,1,true)}
 if(roomFX.secret.flight)return;
 if(zone===7)return castPaleo(k,p,true);
 if(zone===6)return castHaunt(k,p,true);
 if(zone>=4)return castWeather(k,p,true);
 if(zone===1&&['geyser','slag'].includes(k))signalSecret('heat');
 if(zone===2&&['snow','spike'].includes(k))signalSecret('smash');
 if(k==='snow'||k==='slag'){
  reserveSlot();
  const x=p.x-s*Math.min(340,W*.4),y=clamp(p.y-45,60,F-54),a=Math.atan2(p.y-y,p.x-x);
  const b=item(k,x,y);b.setBullet(true);b.setLinearVelocity(V(28*Math.cos(a),28*Math.sin(a)-1.8));b.setAngularVelocity(s*14);
  noise(.22,.38,900);chirp(210,60,.31,.1,'triangle');return b
 }
 if(k==='warp'){
  const dest=aim?p:{x:clamp(W-t.x+s*125,128,W-128),y:Math.min(230,F*.34)};
  const rel=parts.map(b=>pos(b));
  const bound=(dim,max)=>clamp(dest[dim]-t[dim],40-Math.min(...rel.map(u=>u[dim])),max-40-Math.max(...rel.map(u=>u[dim])));
  const dx=bound('x',W),dy=bound('y',F);
  zoneEffect('door',t,.77);zoneEffect('door',{x:t.x+dx,y:t.y+dy},.85);
  wakeBot();roomFX.ice=0;
  parts.forEach((b,i)=>{b.setTransform(v(rel[i].x+dx,rel[i].y+dy),b.getAngle());b.setLinearVelocity(V(dest.x<W/2?10:-10,13))});
  chirp(200,1450,.3);chirp(1300,140,.31,.06,'sine',.19);return
 }
 if(k==='meteor'||k==='spike'){
  const n=k==='spike'?7:3;
  for(let i=0;i<n;i++){
   zoneEffect(k,{x:clamp(p.x+((i%2?1:-1)*Math.ceil(i/2))*(n===7?52:103),15,W-15),y:p.y},.42+i*.095,{delay:i*.095})
  }
  chirp(1500,180,.7,.06,'triangle');return
 }
 if(k==='nova'){zoneEffect(k,p,.8);chirp(170,1820,.36,.065,'triangle');return}
 if(k==='geyser'){zoneEffect(k,p,1.23);noise(1,.34,470);return}
 if(k==='drift'){zoneEffect(k,p,1.56,{s});noise(1.4,.29,3950);return}
 if(k==='ufo'){zoneEffect(k,p,1.85);chirp(280,1120,1.4,.045,'triangle')}
}
function wreckCeiling(){
 const r=roomFX,p=r.light;
 r.lampCD=1e6;burst(p.x,p.y,22,zone===2?'shard':'bolt');shake=6;
 const target={x:p.x,y:F-80};
 if(zone===1){activateZone('meteor',target);zoneEffect('geyser',target,1.35)}
 if(zone===2)activateZone('spike',target);
 if(zone===3)zoneEffect('nova',p,.8,{core:true});
 if(zone===7)castPaleo('hatch',target);
 else if(zone===6)castHaunt('toll',target);
 else if(zone>=4)castWeather(zone===4?'anchorDrop':'hail',target)
 noise(.54,.42,zone===2?4600:900);clang(.88)
}
function rupture(){
 const p=roomFX.port;
 if(zone===1)burstLavaPipe();
 if(zone===2)zoneEffect('drift',{x:p.x,y:p.y},2,{s:1,pipe:true});
 if(zone===3)zoneEffect('vacuum',p,3.25);
 if(zone===7)castPaleo('ptero',pos(chest));
 else if(zone===6)castHaunt('bats',pos(chest));
 else if(zone>=4)castWeather(zone===4?'bubble':'twister',pos(chest))
 noise(1.3,.23,1400)
}
function zoneStep(dt){
 const r=roomFX;
 if(started&&r.lampCD<=0&&props.some(b=>b!==ball&&b.getLinearVelocity().length()>(r.secret.lava?16:r.secret.flood?10:4)&&dist(pos(b),r.light)<b.radius+41))wreckCeiling();
 for(let b of props){
  if(b.k==='slag'&&b!==drag?.body&&time-b.born>1.28)b.destroy=true;
  if(b.k==='snow'&&b!==drag?.body&&time-b.born>3){const p=pos(b);burst(p.x,p.y,12,'shard');b.melt=true}
 }
 for(const b of [...props])if(b.melt)remove(b);
 // Effects added by a broken fixture start on the next physics tick.
 for(const f of [...r.fields]){
  f.life-=dt;const a=f.d-f.life,p=pos(chest),dx=f.x-p.x;
  if(f.paleo){paleoStep(f,a,dt);continue}
  if(f.haunt){hauntStep(f,a,dt);continue}
  if(f.weather){weatherStep(f,a,dt);continue}
  if(f.k==='meteor'||f.k==='spike'){
   if(a<f.delay)continue;
   const fire=f.k==='meteor',u={x:f.x,y:Math.min(1,(a-f.delay)/.42)*f.y};
   if(!f.hit&&(f.life<=0||parts.some(b=>dist(pos(b),u)<b.radius+(fire?32:14)))){
    f.hit=true;f.life=0;
    zoneHit(u,fire?174:86,fire?(dx<0?11:-11):rand(-5,5),fire?-18:10,fire?110:45);
    burst(u.x,u.y,15,fire?'spark':'shard');zoneEffect('wave',u,.33,{size:fire?132:67});shake=fire?7:3;
    noise(.23,.22,fire?520:3900);smashZone(u);fracture(u.x,u.y,fire?2:1)
   }
  }else if(f.k==='nova'&&a>=.36&&!f.hit){
   f.hit=true;fracture(f.x,f.y,2);shake=10;noise(.7,.47,560);burst(f.x,f.y,24);
   const radius=f.core?Math.max(W,F):330;
   zoneHit(f,radius,dx<0?17:-17,f.core?18:-20,130);
   if(dist(f,r.port)<radius)breakVent(12,2);
   if(dist(f,r.light)<radius&&r.lampCD<=0)wreckCeiling()
  }else if(f.k==='geyser'){
   if(a<.14)continue;
   if(a>=(f.next||0)){
    f.next=a+.26;
    zoneHit({x:f.x,y:clamp(p.y,72,F)},78,dx>0?-3:3,-22,60);
    if(Math.abs(r.light.x-f.x)<60&&r.lampCD<=0)wreckCeiling();
    for(const b of props)if(Math.abs(pos(b).x-f.x)<73)impulse(b,0,-18)
   }
  }else if(f.k==='drift'){
   const inRange=Math.abs(f.y-p.y)<196&&(!f.pipe||p.x>f.x);
   if(!f.hit&&inRange){f.hit=true;wakeBot();r.ice=.7;signalSecret('cold');award(p.x,p.y,60);chirp(720,1990,.3)}
   if(inRange&&f.hit&&r.ice<=0)for(const q of parts)impulse(q,dt*f.s*52,-dt*39);
   for(const b of props)if(Math.abs(pos(b).y-f.y)<123)impulse(b,dt*39*f.s,-dt*18)
  }else if(f.k==='ufo'||f.k==='vacuum'){
   const ship=f.k==='ufo';
   const inside=ship?Math.abs(dx)<160:dist(f,p)<220;
   if(!ship&&bot.mode==='idle')wakeBot();
   if(inside&&!f.hit){wakeBot();f.hit=true;award(p.x,p.y,75)}
   const y=ship?168:f.y;
   for(const b of [...props,...parts]){
    let u=pos(b);if(ship&&Math.abs(f.x-u.x)>168)continue;
    const vel=b.getLinearVelocity();
    impulse(b,dt*clamp((f.x-u.x)*.56-vel.x*4,-67,67),dt*clamp((y-u.y)*.3-vel.y*3-gravity(),-85,85))
   }
   if(f.life<=0){zoneHit({x:f.x,y},192,ship?6:24,ship?24:-10,90);chirp(900,120,.26)}
  }
 }
 r.fields=r.fields.filter(f=>f.life>0)
}

function drawZone(){
 const z=zones[zone],img=z.img,w=img.naturalWidth,h=img.naturalHeight;
 const floor=[0,.746,.727,.739,.741,.745,.714,.739][zone]*h;
 const top=compact||zone>=6?0:Math.max(0,floor-(F-20)*w/W*1.26);
 const width=zone>=6?W+18:compact?W*1.13:W+20;
 const offset=(W-width)/2-clamp((pos(chest).x-W/2)*.022,-8,8);
 if(zone===6)mansionWall(img,offset,width,floor);
 else c.drawImage(img,0,top,w,floor-top,offset,-2,width,F+2);
 c.drawImage(img,0,floor-1,w,h-floor+1,offset,F-1,width,H-F+4);
 rect(0,0,W,H,0,vgrad(0,H,['#00072277','#010a2210','#05082c25','#00061c60']));
 zoneAir(offset,width,top,floor)
}
function capsule(){
 if(zone===7)return fossilVent();
 if(zone===6)return hauntedShelf();
 const col=zones[zone].color;
 metal(-75,-23,150,46,dark,13,true);
 metal(-58,-22,116,44,zone===1||zone===4?yellow:zone===2?aqua:plum,9,true);
 for(let x of [-64,64]){metal(x-9,-28,18,56,steel,4,true);bolt(x,0)}
 rect(-48,-14,96,28,10,ink);
 for(let i=-3;i<=3;i++)rect(i*13-4,-9,8,18,3,col);
 at(0,0,0,()=>{dot(0,0,28,vgrad(-28,56,dark),ink,3);dot(0,0,23,ink,col,2)});
 at(0,0,0,()=>toolImage(['','geyser','drift','warp','bubble','twister'][zone]),.35)
}
function zoneFittings(){
 const {port:p,light:l,duct,lampCD}=roomFX,col=zones[zone].color;
 metal(-6,p.y-14,p.x+5,28,dark,4,true);
 for(const a of [l,p])at(a.x,a.y,0,()=>{
  dot(0,0,36,vgrad(-36,72,steel),ink,4);dot(0,0,27,ink,'#273c59',4);
  if(a===l&&lampCD>0||a===p&&!duct.isStatic()){
   path('M-30 -9L-58 -34L-77 -30L-97 -49M30 5L58 10L70 39L97 32M-6 33L-12 52L-2 75',null,'#00041c',5);
   path('M-13 -19L-10 9L6 18M15 -16L9 4L18 14',null,col,3);
   if(Math.cos(time*3)>.82)star(7,16,9,col)
  }else dot(0,0,90,rad(0,0,92,col+'cd',col+'00'))
 });
 if(duct.isStatic())at(p.x,p.y,0,capsule);
 if(lampCD<=0)at(l.x,l.y,0,()=>{
  if(zone===7)return eggPod();
  if(zone===6)return chandelier();
  if(zone!==3)metal(-65,-46,130,18,steel,6,true);
  if(zone>=4){
   at(0,9+Math.sin(time*2)*4,Math.sin(time)*.15,()=>toolImage(zone===4?'anchorDrop':'hail'),.82)
  }else if(zone===1){
   path('M-54 -30L-36 39L0 55L36 39L54 -30Z',vgrad(-30,84,yellow),ink,5);
   oval(0,-27,54,14,'#ffde30',ink,4);
   at(0,6,time*.75,()=>toolImage('slag'),.66);
   for(let i of [-1,1])oval(i*27,38+33*((time+i*.3)%1),4,8,'#ffc11a')
  }else if(zone===2){
   at(0,11,0,()=>toolImage('spike'),1.08);star(-31,5,10+5*Math.sin(time*5))
  }else{
   at(0,0,time,()=>toolImage('nova'),.81);
   at(0,0,-time,()=>oval(0,0,62,24,null,'#6ffffd',4))
  }
 });
 for(const f of roomFX.fields){
  const a=f.d-f.life;
  c.save();c.globalAlpha=clamp(f.life*4,0,1);
  if(f.paleo)paleoField(f,a);
  if(f.haunt)hauntField(f,a);
  if(f.weather)weatherArt(f,a);
  if(f.k==='geyser'){
   let y=F*(1-clamp((a-.12)*3,0,.94));
   oval(f.x,F-9,95,17,'#fb4202','#fff376',5);
   if(a>.12){
    const h=F-y,x=f.x;
    rect(x-119,y,238,h,0,hgrad(x-119,238,['#ff320000','#ff5f00c4','#ffd132ab','#ff1a0000']));
    for(let i=-3;i<=3;i++){
     const s=i*14,tip=y+h*(.053*Math.abs(i)+.11*(1+Math.sin(i*51+time*19)));
     const drift=Math.sin(i*23+time*12);
     c.beginPath();c.moveTo(x+s-17,F-10);
     c.quadraticCurveTo(x+s*1.16+11*drift,F-h*.56,x+s*1.5+22*drift,tip);
     c.quadraticCurveTo(x+s+33*drift,F-h*.39,x+s+18,F-10);
     paint(vgrad(y,h,i%2?['#ff1800','#ff7c00','#ffb613']:['#ff5400','#fff483','#ffba08']),'#ff5a00',2)
    }
    for(let i=0;i<37;i++){
     let u=(a*1.56+i*.61)%1;
     oval(f.x+Math.sin(i*15+a*3)*(48+u*57),F-h*u,2+i%5,6+i%9,'#fff9ab','#ff9102',1)
    }
   }
  }
  if(f.k==='drift'){
   for(let i=0;i<49;i++){
    const q=(a*1.68+i*.617)%1;
    const x=(f.s===1?q:1-q)*W,y=f.y+Math.cos(i*3+a*3)*116;
    if(f.pipe&&x<f.x)continue;
    if(i%3)line(x,y,x-f.s*(21+i),y+3,'#deffffae',4);
    else at(x,y,a*6,()=>toolImage('drift'),.19)
   }
  }
  if(f.k==='ufo'){
   const x=f.x;
   path('M'+(x-30)+' 118h60l140 '+(F-118)+'h-340Z',vgrad(116,F-116,['#7dffdfe0','#54ff9e38']));
   for(let i=0;i<7;i++){let q=1-(i/7+a)%1;oval(x,125+q*(F-125),28+122*q,11,null,'#beffeb9a',3)}
   at(x,116+Math.sin(time*7)*5,0,()=>toolImage('ufo'),1.5)
  }
  if(f.k==='vacuum'||f.k==='door'){
   at(f.x,f.y,0,()=>{
    for(let i=0;i<6;i++){
     const q=(i/6+a*1.6)%1;
     oval(0,0,86*(1-q),132*(1-q),i===0?'#120d4990':null,i%2?'#ce65ff':'#71f9ff',4);
     if(f.k==='vacuum')at(0,0,i*.87+a*4,()=>line(25,0,250*(1-q),0,'#e5a8ffbd',4))
    }
   })
  }
  c.restore()
 }
}
function zoneFront(){
 for(const f of roomFX.fields){
  const a=f.d-f.life;
  if(f.k==='meteor'||f.k==='spike'){
   if(a<f.delay)continue;
   const y=(a-f.delay)/.42*f.y;
   line(f.x,y,f.x,y-91,zones[zone].color+'70',26);
   at(f.x,y,0,()=>toolImage(f.k),f.k==='meteor'?.82:.42)
  }
  if(f.k==='nova'||f.k==='wave'){
   const u=f.k==='wave'?a/f.d:(a-.36)/.44;
   if(u<0){at(f.x,f.y,a*9,()=>toolImage('nova'),.32+a*2.8);continue}
   const r=1+u*(f.size||(f.core?Math.max(W,F):330));
   c.save();c.globalAlpha=clamp(1-u,0,1);
   dot(f.x,f.y,r,rad(f.x,f.y,r,'#ffffff00',zones[zone].color+'89'),'#fff',8);c.restore()
  }
 }
}
