'use strict';
const {World,Vec2:V,Box,Circle,MouseJoint,RevoluteJoint,DistanceJoint}=planck;
const P=54, v=(x,y)=>V(x/P,y/P), pos=b=>({x:b.getPosition().x*P,y:b.getPosition().y*P}),rand=(a,b)=>a+(b-a)*Math.random(),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bg=new Image(),portrait=new Image(),brand=new Image(),main=document.querySelector('main'),hud=$('hud');
const loadImage=(image,url)=>new Promise((ok,no)=>{image.onload=ok;image.onerror=no;image.src=url});
let W,H,S,F,compact,world,ground,parts,props,joints,head,chest,anchor,ball,bot,home,breaking,ready=false;
let time=0,slow=false,sound=true,audio,score=0,best=0,combo=0,chain=0,drag=null,cursor={x:0,y:0},effects=[],shake=0,flash=0,started=false,messageTimer,hitLock=0,beacon=0;
// Choose the save namespace before reading any preferences, records or progress.
const rewardPreview=/(?:^\?|&)sandbox=rewards(?:&|$)/.test(location.search);
const scrapPreview=/(?:^\?|&)sandbox=scrap(?:&|$)/.test(location.search);
const prefix=rewardPreview?'tb.preview.rewards.':scrapPreview?'tb.preview.scrap.':/(?:^\?|&)test(?:[=&]|$)/.test(location.search)?'tb.test.':'tb.v1.';
let press,coil,arc=0,activeUntil=0,lastLaunch=0;
try{best=Number(localStorage.getItem(prefix+'record'))||0;sound=localStorage.getItem(prefix+'sound')!=='off'}catch{}
function remember(k,val){try{localStorage.setItem(prefix+k,val)}catch{}}
function wake(){
 if(!sound)return;
 try{audio ||= new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function chirp(a,b,dur,vol=.055,wave='sine',delay=0){
 if(!audio||!sound||audio.state!=='running')return;
 let o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+dur+.01)
}
function noise(length,vol,high=800){
 if(!audio||!sound||audio.state!=='running')return;
 const sr=audio.sampleRate,buf=audio.createBuffer(1,Math.ceil(sr*length),sr),arr=buf.getChannelData(0);
 for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*(1-i/arr.length)**3;
 let src=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();
 src.buffer=buf;gain.gain.value=vol;filter.type='lowpass';filter.frequency.value=high;src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start()
}
function boing(){chirp(125,780,.24,.1,'triangle');chirp(330,145,.2,.045,'sine',.1)}
function clang(f=1){chirp(130*f,38,.2,.15);chirp(755*f,720*f,.16,.052);chirp(1570*f,1440*f,.09,.02);noise(.115,.22,3000)}
function msg(str){if(typeof noticeActive!=='undefined'&&noticeActive)return;let el=$('message');el.textContent=str;el.classList.add('show');clearTimeout(messageTimer);messageTimer=setTimeout(()=>el.classList.remove('show'),1700)}
function syncSound(){$('sound').setAttribute('aria-pressed',sound);$('waves').setAttribute('d',sound?'M24 12q5 6 0 12M29 7q10 11 0 22':'M24 13l9 10m0-10-9 10')}
$('sound').onclick=()=>{sound=!sound;remember('sound',sound?'on':'off');syncSound();wake();chirp(420,690,.14);msg(sound?'Sound on':'Sound off')};
$('slow').onclick=()=>{wake();slow=!slow;$('slow').classList.toggle('active',slow);$('slow').setAttribute('aria-pressed',slow);chirp(slow?600:160,slow?150:720,.24);msg(slow?'Slow motion  •  ¼ speed':'Normal speed')};
let undoTimer,undoState;
function discardUndo(){
 if(!undoState)return;
 undoState=null;clearTimeout(undoTimer);$('undo').hidden=true
}
$('reset').onclick=()=>{
 if(!ready)return;
 wake();cancelDrag();
 // Keep the previous physics world briefly. Undo never rewinds earned stamps.
 undoState={world,bounds,ground,parts,props,joints,head,chest,anchor,ball,bot,home,breaking,press,coil,arc,activeUntil,lastLaunch,roomFX,time,score,combo,chain,cursor,effects,started,hitLock,beacon,W,F,compact};
 clearTimeout(undoTimer);undoTimer=setTimeout(discardUndo,5500);$('undo').hidden=false;
 reset(true);chirp(220,620,.22);msg(zones[zone].name+' rebuilt')
};
$('undo').onclick=()=>{
 if(!undoState)return;
 cancelDrag();
 ({world,bounds,ground,parts,props,joints,head,chest,anchor,ball,bot,home,breaking,press,coil,arc,activeUntil,lastLaunch,roomFX,time,score,combo,chain,cursor,effects,started,hitLock,beacon}=undoState);
 reflow(undoState.W,undoState.F,undoState.compact);discardUndo();points();msg('Back in business!')
};
function react(mood,seconds){
 bot.mood=mood;bot.untilMood=time+seconds;
 if(mood==='chill')for(let i=0;i<4;i++)chirp(510,255,.055,.034,'triangle',i*.105);
 if(mood==='fish'||mood==='squid')for(let i=0;i<3;i++)chirp(290+i*70,760+i*110,.105,.045,'sine',i*.16);
 if(mood==='wink')chirp(740,1130,.095,.036,'sine',.09)
}
function points(n=0){
 score+=n;
 if(score>best){best=score;remember('record',best)}
 if(n&&typeof earnRank==='function')earnRank(n);
 const label=value=>typeof compactNumber==='function'?compactNumber(value):value.toLocaleString('en-US');
 $('points').textContent=label(score);
 $('best').textContent='BEST '+label(best);
 $('combo').textContent=combo>1?'×'+combo+' COMBO':''
}
function layout(){
 const w=main.clientWidth,h=main.clientHeight;compact=w/h<.91;
 S=compact?Math.min(w/690,h/940):Math.min(w/1040,h/704);
 W=w/S;H=h/S;
 let tap=clamp(Math.ceil(44/S),74,98);
 let slot=compact?Math.min(105,(W-72-tap)/5):clamp((W-96-tap)/10,80,104);
 hud.style.setProperty('--tap',tap+'px');
 F=H-(compact?253:slot+39);
 hud.classList.toggle('narrow',!compact&&W<1280);hud.classList.toggle('compact',compact);hud.style.setProperty('--slot',slot+'px');hud.style.width=W+'px';hud.style.height=H+'px';hud.style.transform='scale('+S+')';
 let dpr=Math.min(2,window.devicePixelRatio||1,2300/w);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);setup(ctx)
}
function make(type,x,y,name,angle=0){
 let b=world.createBody({type,position:v(x,y),angle,angularDamping:.46,linearDamping:.08,bullet:name!=='wall'});
 b.k=name;b.cool=0;b.born=time;b.destroy=false;return b
}
function shape(b,form,d=1,r=.35,f=.5){return b.createFixture(form,{density:d,restitution:r,friction:f,filterGroupIndex:b.robot?-2:0})}
function box(b,w,h,d,r,f,x=0,y=0){shape(b,Box(w/(2*P),h/(2*P),v(x,y),0),d,r,f)}
function wall(x,y,w,h){const b=make('static',x,y,'wall');box(b,w,h,0,.30,.53);return b}
function part(k,x,y,side,w,h,mass){
 let b=make('dynamic',W/2+x,F+y,k);b.rx=x;b.ry=y;b.side=side;b.robot=true;b.radius=w/2;
 if(k==='head'||k==='hand')shape(b,Circle(w/2/P),1,.47);
 else box(b,w,h,1,.25);
 let ratio=mass/b.getMass();b.setMassData({mass,center:V(0,0),I:b.getInertia()*ratio});
 parts.push(b);return b
}
function hinge(a,b,x,y,min,max){
 let j=world.createJoint(new RevoluteJoint({enableLimit:true,lowerAngle:min,upperAngle:max},a,b,v(W/2+x,F+y)));
 joints.push({a,b,x,y,min,max,j});return j
}
function spawnRobot(){
 home=W/2;bot={look:{x:0,y:0},shock:0,dizzy:0,hold:false,flying:false,mode:'idle',loose:0,repair:0,lastBreak:-10,blink:0};
 chest=part('torso',0,-108,0,78,80,2.7);
 head=part('head',0,-217,0,148,148,2.1);
 hinge(chest,head,0,-145,-.83,.83);
 for(let s of [-1,1]){
  let upper=part('arm',53*s,-109,s,25,45,.54),lower=part('wrist',53*s,-67,s,29,42,.56),hand=part('hand',53*s,-33,s,34,34,.4);
  let thigh=part('leg',21*s,-53,s,26,36,.72),boot=part('boot',21*s,-24,s,36,46,1);
  hinge(chest,upper,s*48,-128,-2.98,2.98);hinge(upper,lower,53*s,-88,-2.28,2.28);hinge(lower,hand,53*s,-47,-1.0,1.0);
  hinge(chest,thigh,s*21,-70,-1.52,1.52);hinge(thigh,boot,s*21,-36,-1.5,1.5)
 }
}
function item(k,x,y,a=0,fromRack=false){
 let b=make('dynamic',x,y,k,a);b.on=fromRack;b.prop=true;b.tidy=fromRack;b.radius=(toolByKey[k]?.[2]||116)*.5;
 switch(k){
 case 'snow':case 'slag':shape(b,Circle(47/P),k==='snow'?2.3:1.6,k==='snow'?.86:.59,.27);break;
 case 'ball':shape(b,Circle(41/P),1.1,.89,.26);break;
 case 'bomb':shape(b,Circle(41/P),1.4,.48);b.fuse=1.75;break;
 case 'rocket':box(b,45,100,1.1,.3);b.fuse=2.3;break;
 case 'glove':shape(b,Circle(v(0,-13),43/P),1.45,.62);box(b,53,36,1,.5,.5,0,38);break;
 case 'hammer':box(b,93,50,2.5,.32,.5,0,-36);box(b,23,76,.66,.32,.45,0,25);break;
 case 'crate':box(b,88,88,.72,.16,.63);break;
 case 'barrel':box(b,82,106,1.25,.18,.6);break;
 case 'spring':box(b,105,80,1.5,.1,.84,0,2);break;
 case 'fan':shape(b,Circle(46/P),1.3,.22);box(b,77,14,1,.2,.55,0,39);break;
 case 'magnet':box(b,89,92,1,.42);b.charge=3.8;break;
 default:addGadget(b,k);break;
 case 'wreck':shape(b,Circle(58/P),2.15,.38,.4);break
 }
 props.push(b);return b
}
let bounds;
function makeBounds(){
 bounds=[wall(-50,F/2,100,F+1200),wall(W+50,F/2,100,F+1200),wall(W/2,-50,W+200,100)]
}
function reset(keep=false){
 if(drag)cancelDrag();
 time=0;shake=flash=hitLock=beacon=chain=combo=0;if(!keep){score=0;started=false}points();
 effects=[];arc=activeUntil=lastLaunch=0;world=new World(V(0,gravity()));parts=[];props=[];joints=[];breaking=[];ground=wall(W/2,F+50,W+200,100);
 makeBounds();
 spawnRobot();
 const top=compact?Math.min(F*.36,F-337):Math.max(163,Math.min(F*.32,240));
 press=make('kinematic',compact?87:W*.148,top,'press');press.top=top;press.clock=0;box(press,141,46,0,.35);
 coil={x:W*(compact?.83:.868),y:compact?F-292:(F-66)*.59};
 anchor={x:W*(compact?.86:.767),y:0};let hang=Math.min(F*.45,F-315);
 ball=item('wreck',anchor.x,hang);ball.short=hang;ball.lengthPx=hang;ball.until=0;ball.chain=world.createJoint(new DistanceJoint({length:hang/P},bounds[2],ball,v(anchor.x,0),ball.getPosition()));
 if(compact){
  item('crate',65,F-45);item('barrel',66,F-144);item('spring',W-85,F-43);
  item('ball',168,F-43)
 }else{
  let x=W*.118;item('crate',x-46,F-45);item('crate',x+46,F-45);item('crate',x,F-135);
  item('ball',W*.245,F-43);item('spring',W*.348,F-43);
  item('barrel',W*.832,F-55);item('crate',W*.916,F-45);
  item('hammer',W*.676,F-49,-1.28)
 }
 roomSetup();world.on('pre-solve',collision);cursor={x:W/2+110,y:F-220}
}
function wakeBot(){bot.clearLedge=false;bot.mode='loose';bot.loose=bot.settled=0;for(let b of parts)b.setAwake(true)}
function damage(b,speed){
 if(!b.prop)return;
 // Water cushions impacts from the current. Hard throws and armed tools still work.
 if(roomFX.secret.flood?.swimming&&pos(b).y>waterY(roomFX.secret.flood))speed*=.53;
 if(roomFX.secret.lava&&pos(b).y>magmaY(roomFX.secret.lava,pos(b).x))speed*=.45;
 if(b.k==='mine'&&speed>4.8&&time-b.born>.09)b.destroy=true;
 if((b.k==='crate'&&speed>10.3)||(b.k==='barrel'&&speed>8)||(b.k==='rocket'&&b.on&&speed>7&&time-b.born>.15))b.destroy=true;
 if(b.k==='bomb'&&speed>9)b.fuse=Math.min(b.fuse,.16);
 if(b.k==='glove'&&speed>6)b.pulse=.18
}
function collision(contact){
 let a=contact.getFixtureA().getBody(),b=contact.getFixtureB().getBody();
 // Return through a ledge only when the robot has come to rest above it.
 if((a.robot||b.robot)){
  let block=a.robot?b:a;
  if(roomFX.secret.safeUntil>time&&block.k!=='wall'){contact.setEnabled(false);return}
  if(block.k!=='wall'&&(bot.mode==='repair'||bot.clearLedge)&&!drag?.body?.robot){
   contact.setEnabled(false);return
  }
  if(block.k==='spring'&&block.openUntil>time){contact.setEnabled(false);return}
 }
 if(!started||time>activeUntil&&!drag||!contact.isTouching())return;
 let m=contact.getWorldManifold(null);if(!m.pointCount)return;
 let p=m.points[0],pa=a.getLinearVelocityFromWorldPoint(p),pb=b.getLinearVelocityFromWorldPoint(p);
 let speed=(pa.x-pb.x)*m.normal.x+(pa.y-pb.y)*m.normal.y;
 let spring=a.k==='spring'?a:b.k==='spring'?b:null;
 if(spring&&time<activeUntil&&spring.bursts!==0&&(a.robot||b.robot||a.prop&&b.prop)&&speed>(roomFX.secret.lava?10:1.25))breaking.push({spring,victim:spring===a?b:a});
 if(speed<4.6||a.cool>time||b.cool>time)return;
 if(a.k!=='wall')a.cool=time+.12;if(b.k!=='wall')b.cool=time+.12;
 breaking.push({a,b,speed,x:p.x*P,y:p.y*P})
}
function impulse(b,x,y){let u=b.getLinearVelocity();b.setLinearVelocity(V(clamp(u.x+x,-42,42),clamp(u.y+y,-42,42)));b.setAwake(true)}
function burst(x,y,n=12,type='spark'){
 for(let i=0;i<n;i++){let a=rand(0,TAU),m=rand(90,550),d=rand(.23,.65);
  effects.push({type,x,y,vx:Math.cos(a)*m,vy:Math.sin(a)*m-155,r:rand(2,6),a,d,life:d})
 }
 if(effects.length>240)effects.splice(0,effects.length-240)
}
function award(x,y,value){
 if(!started||time>activeUntil)return;
 combo=chain>0?Math.min(10,combo+1):1;chain=1.35;
 let n=value*combo;points(n);
 const recent=effects.find(f=>f.type==='points'&&f.life>.49);
 if(recent){recent.value+=n;recent.caption='+'+recent.value;return}
 effects.push({type:'points',x:clamp(x,70,W-70),y:clamp(y,184,F-35),vy:-103,vx:rand(-36,36),life:.8,d:.8,value:n,caption:'+'+n})
}
function crack(speed,x,y,b){
 if(drag?.body?.robot||speed<18||time-bot.lastBreak<2||bot.mode==='repair')return;
 let e=joints.find(e=>e.j&&e.b===b&&['hand','boot','wrist','arm'].includes(b.k))||joints.find(e=>e.j&&e.b.k==='wrist'&&e.b.side===(x<pos(chest).x?-1:1));
 if(!e)return;
 world.destroyJoint(e.j);e.j=null;bot.lastBreak=time;bot.dizzy=1.35;
 impulse(e.b,rand(-7,7),-6);burst(x,y,10,'bolt');chirp(730,205,.34,.09,'triangle')
}
function hitEvents(){
 for(let e of breaking){
  if(e.spring){if(e.victim.robot||!e.spring.openUntil||time>e.spring.openUntil)bounce(e.spring,e.victim);continue}
  let {a,b,speed,x,y}=e;
  if(!started)continue;
  if((a===roomFX.duct||b===roomFX.duct)&&speed>5.4)breakVent(x>roomFX.port.x?-5:5,4);
  damage(a,speed);damage(b,speed);
  if(speed>10&&(a.k==='wall'||b.k==='wall'))fracture(x,y,speed>23?2:1);
  let victim=a.robot?a:b.robot?b:null;
  if(victim&&bot.mode==='repair')continue;
  if(victim){
   if(bot.mode==='idle')wakeBot();
   gadgetImpact(a===victim?b:a,victim,x,y);
   if(zone===2&&[a.k,b.k].some(k=>k==='snow'||k==='ball'||k==='wreck'))signalSecret('smash');
   if(zone&&(a===ball||b===ball))pendulumHit(x,y);
   bot.shock=.48;if(speed>12)bot.dizzy=.85;
   if(speed>14)smashMark(x,y);
   crack(speed,x,y,victim);
   let g=[a,b].find(o=>o.k==='glove');if(g){let s=Math.sign(pos(victim).x-pos(g).x)||1;for(let z of parts)impulse(z,s*7,-4)}
  }
  if((victim?hitLock:roomFX.soundLock)<time){
   if(victim)hitLock=time+.073;else roomFX.soundLock=time+.085;
   if(victim){award(x,y,Math.floor(speed*2));shake=Math.min(8,speed*.37)}
   burst(x,y,Math.min(18,Math.round(speed)));clang(clamp(1.45-speed*.025,.6,1.65))
  }
 }
 breaking.length=0
}
function explode(b){
 let p=pos(b),power=b.k==='barrel'?27:21;
 fracture(p.x,p.y,b.k==='salvo'?2:3);
 if(zone===2&&b.k==='barrel')zoneEffect('drift',p,1.6,{s:p.x>W/2?-1:1});
 if(zone===3&&b.k==='barrel')zoneEffect('nova',p,.8);
 if(zone===7&&b.k==='barrel')castPaleo('quake',p);
 else if(zone===6&&b.k==='barrel')castHaunt('hex',p);
 else if(zone>=4&&b.k==='barrel')castWeather(zone===4?'bubble':'thunder',p)
 burst(p.x,p.y,32);burst(p.x,p.y,9,'bolt');
 effects.push({x:p.x,y:p.y,type:'boom',vx:0,vy:0,life:.42,d:.42});
 shake=13;flash=.16;beacon=1;noise(.72,.9,1200);chirp(145,26,.6,.29,'triangle');
 if(zone&&dist(roomFX.light,p)<158)zapLamp();
 if(dist(roomFX.port,p)<212)breakVent(8,-3);
 let near=dist(pos(chest),p)<396;if(near){award(p.x,p.y,120);wakeBot();bot.shock=.72;crack(20,p.x,p.y,chest)}
 for(let target of parts.concat(props)){
  if(target===b||target.destroy)continue;
  let o=pos(target),d=dist(p,o),f=power*Math.max(0,1-d/400),a=Math.atan2(o.y-p.y,o.x-p.x);
  if(d<305&&(target.k==='barrel'||target.k==='mine')&&target.countdown===undefined)target.countdown=.16+d*.0006;
  if(d<215&&target.k==='crate')target.destroy=true;
  if(f>0){impulse(target,Math.cos(a)*f,Math.sin(a)*f-f*.45);target.setAngularVelocity(rand(-11,11))}
 }
}
function remove(b){
 if(drag?.body===b)cancelDrag();world.destroyBody(b);props.splice(props.indexOf(b),1)
}
function recycle(){
 for(let b of [...props])if(b.destroy){
  if(b.k==='crate'){let p=pos(b);burst(p.x,p.y,18,['wood','spark','shard','bolt','shard','spark','shard','wood'][zone]);noise(.24,.45,2100)}
  else explode(b);
  remove(b)
 }
}


const angleWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function robotStep(dt){
 let center=pos(chest);
 bot.shock-=dt;bot.dizzy-=dt;
 bot.hold=!!drag?.body?.robot;bot.flying=Math.abs(chest.getLinearVelocity().y)>4;
 let h=pos(head),k=Math.max(55,dist(cursor,h));bot.look={x:(cursor.x-h.x)/k,y:(cursor.y-h.y)/k};
 if(roomFX.secret.sequence?.grip||roomFX.secret.flood?.swimming||roomFX.secret.lava?.lit&&roomFX.secret.lava.level>.01){bot.loose=bot.settled=0;return}
 if(bot.mode==='idle')bot.clearLedge=parts.some(q=>pos(q).y<F-325);
 if(bot.mode==='loose'){
  if(bot.hold){bot.loose=bot.settled=0;return}
  bot.loose+=dt;
  // Wait for the ragdoll to settle. Crossing the top of a throw isn't a landing.
  const still=chest.getLinearVelocity().length()<2.7&&head.getLinearVelocity().length()<3.3;
  bot.settled=still?(bot.settled||0)+dt:0;
  if(bot.loose>2.65&&(bot.settled>.38||bot.loose>7&&still)){
   bot.mode='repair';bot.repair=0;home=clamp(center.x,113,W-113);
   bot.clearLedge=parts.some(q=>pos(q).y<F-325);
   if(bot.clearLedge)home=clamp(home,compact?210:110,W-110);
   // Stand up at the landing spot. The repair motor nudges loose props aside.
   chirp(240,790,.42,.05,'sine')
  }else return
 }
 const fixing=bot.mode==='repair';
 if(fixing){
  bot.repair+=dt;
  for(let q of props){
   let p=pos(q);
   if(Math.abs(p.x-home)<111&&p.y>F-285&&q!==drag?.body&&q!==ball)
    impulse(q,(p.x>home?1:-1)*dt*46,-dt*8)
  }
 }
 let bob=Math.sin(time*2.8)*2;
 // Motors pull the puppet upright and bring each detached connector back to its socket.
 for(let b of parts){
  let u=b.getLinearVelocity(),p=pos(b);
  let dx=b.rx,dy=b.ry,a=0;
  if(b.k==='head')a=Math.sin(time*2.0)*.045+bot.look.x*.065;
  if(!['leg','boot'].includes(b.k))dy+=bob;
  if(['arm','wrist','hand'].includes(b.k)){
   let s=b.side;
   let wave=s===1 && !started ? .5+.5*Math.sin(time*5):0;
   let arm=-s*(.3+.08*Math.cos(time*3)+(s===1&&!started?.67:0)),fore=arm+s*(.27+.09*Math.cos(time*2.7))-(s===1&&!started?1.93+wave*.52:0);
   let upper=b.k==='arm',hand=b.k==='hand';
   dx=s*49-Math.sin(arm)*(upper?20:40);dy=-128+bob+Math.cos(arm)*(upper?20:40);a=arm;
   if(!upper){dx-=Math.sin(fore)*(hand?55:21);dy+=Math.cos(fore)*(hand?55:21);a=fore}
  }
  let force=fixing?10:19,limit=fixing?23:12;
  let x=clamp((home+dx-p.x)*force/P,-limit,limit),y=clamp((F+dy-p.y)*force/P,-limit,limit);
  let amount=1-Math.exp(-dt*(fixing?30:45));
  b.setLinearVelocity(V(u.x+(x-u.x)*amount,u.y+(y-u.y)*amount-gravity()*dt));b.setAngularVelocity(clamp(angleWrap(a-b.getAngle())*21,-17,17))
 }
 if(fixing&&bot.repair>.58&&(!bot.clearLedge||parts.every(q=>pos(q).y>F-317)||bot.repair>1.45)){
  bot.clearLedge=false;
  for(let e of joints)if(!e.j){
   let anchor=e.a.getWorldPoint(v(e.x-e.a.rx,e.y-e.a.ry));
   e.j=world.createJoint(new RevoluteJoint({localAnchorA:v(e.x-e.a.rx,e.y-e.a.ry),localAnchorB:v(e.x-e.b.rx,e.y-e.b.ry),referenceAngle:0,enableLimit:true,lowerAngle:e.min,upperAngle:e.max},e.a,e.b));
   burst(anchor.x*P,anchor.y*P,7)
  }
  bot.mode='idle';chirp(600,940,.11);
  if(!(bot.untilMood>time))react(['wink','smile','stars'][bot.repairs=(1+(bot.repairs||0))%3],1.15)
 }
}
function gadgets(dt){
 for(let b of props){
  let p=pos(b);
  if(b.pulse>0)b.pulse-=dt;
  if(b.countdown!==undefined&&(b.countdown-=dt)<=0)b.destroy=true;
  if(!b.on||drag?.body===b)continue;
  if(b.k==='bomb'||b.k==='rocket'){
   if((b.fuse-=dt)<=0)b.destroy=true;
   if(b.k==='rocket'){
    let a=b.getAngle();impulse(b,Math.sin(a)*75*dt,-Math.cos(a)*75*dt);
    if(Math.random()<.72)burst(p.x-Math.sin(a)*43,p.y+Math.cos(a)*43,1)
   }
  }
  if(b.k==='magnet'||b.k==='fan'){
   let magnet=b.k==='magnet';
   if((b.charge-=dt)<=0){b.on=false;continue}
   for(let q of [...parts,...props]){
    if(q===b||q===drag?.body||q.k==='crate'&&magnet)continue;
    let dest=pos(q),d=dist(dest,p);
    if(d>405||d<18)continue;
    if(q.robot&&bot.mode==='idle')wakeBot();
    let f=dt*(magnet?60:-68)*(1-d/458)/d;
    impulse(q,(p.x-dest.x)*f,(p.y-dest.y)*f-(magnet?0:dt*14))
   }
  }
 }
}
function physics(dt){
 if(roomFX.secret.flight){stepFlight(dt);return}
 secretStep(dt);
 time+=dt;chain-=dt;
 if(chain<=0&&combo){combo=0;points()}
 if(drag?.joint)drag.joint.setTarget(v(clamp(cursor.x,6,W-6),clamp(cursor.y,8,F)));
 extrasStep(dt);robotStep(dt);gadgets(dt);machinery(dt);
 if(roomFX.secret.flood)floodStep(roomFX.secret.flood,dt);
 if(roomFX.secret.lava)lavaStep(roomFX.secret.lava,dt);
 world.step(dt,10,5);hitEvents();recycle();tidy(dt);
 for(let b of [...parts,...props]){
  let p=pos(b),u=b.getLinearVelocity(),sp=u.length();
  if(sp>45)b.setLinearVelocity(V(u.x*45/sp,u.y*45/sp));
  if(Math.abs(b.getAngularVelocity())>22)b.setAngularVelocity(Math.sign(b.getAngularVelocity())*22);
  if(p.x<0||p.x>W||p.y<0||p.y>F){b.setTransform(v(clamp(p.x,20,W-20),clamp(p.y,25,F-20)),b.getAngle());b.setLinearVelocity(V(0,0))}
 }
 shake*=Math.exp(-9*dt);flash-=dt;beacon-=dt;
 for(let f of effects){
  f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
  if(f.type!=='points'&&f.type!=='boom'){f.vy+=1050*dt;f.a+=dt*10;if(f.y>F){f.y=F;f.vy*=-.46}}
 }
 effects=effects.filter(f=>f.life>0)
}
function scenePoint(e){let r=main.getBoundingClientRect();return {x:(e.clientX-r.left)/S,y:(e.clientY-r.top)/S}}
function pick(p){
 const all=[...props,...parts].reverse();
 return all.find(b=>{for(let f=b.getFixtureList();f;f=f.getNext())if(f.testPoint(v(p.x,p.y)))return true;return false})||
 all.filter(b=>dist(pos(b),p)<b.radius+13).sort((a,b)=>dist(pos(a),p)-dist(pos(b),p))[0]
}
function startDrag(e,key,btn){
 if(!ready||choosing||drag||e.button>0||roomFX.secret.flight)return;
 wake();activeUntil=time+6;cursor=scenePoint(e);let p=cursor;
 if(!key&&zone===7&&dist(p,coil)<54){zap();return}
 const body=key?null:pick(p);
 if(!key&&!body){
  if(dist(p,roomFX.light)<56){started=true;zapLamp();return}
  if(roomFX.duct.isStatic()&&Math.abs(p.x-roomFX.port.x)<86&&Math.abs(p.y-roomFX.port.y)<36){started=true;breakVent(7,2);return}
  if(Math.abs(p.x-pos(press).x)<79&&Math.abs(p.y-pos(press).y)<57){slam();return}
  if(dist(p,coil)<54){zap();return}
  if(Math.abs(p.x-anchor.x)<38&&p.y<pos(ball).y){activate(ball);started=true;return}
  if(p.y<F){started=true;fracture(p.x,p.y,1,true);if(roomFX.secret.flight)return;burst(p.x,p.y,5);chirp(180,95,.11);for(let b of parts)if(dist(pos(b),p)<168){wakeBot();impulse(b,(pos(b).x-p.x)*.08,-6)}}
  return
 }
 e.preventDefault();
 const owner=e.currentTarget||main;
 if(!e.nativeTouch){try{owner.setPointerCapture(e.pointerId)}catch{ /* Window listeners still receive the gesture. */ }}
 started=true;
 drag={id:e.pointerId,body,key,btn,owner,from:p,last:p,samples:[{...p,t:eventTime(e)}],moved:false};
 if(key){btn.classList.add('hot');chirp(410,710,.095);return}
 if(body.robot){
  if(roomFX.secret.sequence?.grip)releaseRex(roomFX.secret.sequence,true);
  wakeBot();for(const s of props)if(s.k==='spring')s.bursts=3
 }
 if(body.k==='spring')body.bursts=2;
 if(body.prop&&body!==ball){body.tidy=true;body.rest=0}
 drag.joint=world.createJoint(new MouseJoint({maxForce:Math.max(1750,body.getMass()*650),frequencyHz:11,dampingRatio:.86},ground,body,v(p.x,p.y)));
 body.setAwake(true);chirp(body.robot?460:250,body.robot?760:420,.075)
}
function eventTime(e){return Number.isFinite(e.timeStamp)?e.timeStamp:performance.now()}
function sampleDrag(p,t){
 const {samples,from,last}=drag;
 if(dist(p,from)>9)drag.moved=true;
 // Repeated coordinates during finger lift must not erase the swipe.
 if(dist(p,last)<1.5)return;
 t=Math.max(t,samples[samples.length-1].t);
 samples.push({...p,t});drag.last=p;
 while(samples.length>2&&samples[1].t<t-85)samples.shift();
 if(samples.length>32)samples.shift()
}
function throwSpeed(d,now){
 const a=d.samples,end=a[a.length-1];
 const fade=clamp((160-(now-end.t))/100,0,1);
 if(a.length<2||!fade)return {vx:0,vy:0};
 // Estimate velocity from the recent path, independent of event rate.
 let first=a.length-2;
 while(first>0&&end.t-a[first].t<72)first--;
 const base=a[first],ms=clamp(end.t-base.t,14,125);
 let vx=(end.x-base.x)*1000/(P*ms),vy=(end.y-base.y)*1000/(P*ms);
 const gain=fade*Math.min(d.body?.robot?1.26:1,36/Math.max(.01,Math.hypot(vx,vy)));
 return {vx:vx*gain,vy:vy*gain}
}
function pointerMove(e){
 if(drag&&e.pointerId!==drag.id)return;
 cursor=scenePoint(e);if(!drag)return;
 activeUntil=time+6;
 sampleDrag(cursor,eventTime(e))
}
function cancelDrag(){
 if(!drag)return;
 if(drag.joint)world.destroyJoint(drag.joint);
 if(drag.btn)drag.btn.classList.remove('hot');
 const {owner,id}=drag;drag=null;
 if(typeof id==='number'&&owner.hasPointerCapture?.(id))owner.releasePointerCapture(id)
}
function activate(b){
 if(b===head)react('wink',.92);
 if(b.toy)return restartToy(b);
 if(b.k==='spring'){b.bursts=3;b.pulse=0;lastLaunch=-1;bounce(b,chest);return}
 if(['fan','magnet'].includes(b.k)){
  b.charge=3.8;b.on=true;chirp(110,640,.5,.05,'triangle')
 }else if(b.k==='bomb'||b.k==='barrel'||b.k==='mine'){b.countdown=.09}
 else if(b.k==='rocket')b.on=true;
 else if(b.k==='wreck'){b.until=time+3;b.swing=time+.25;clang(1.2);if(zone===1)signalSecret('spin')}
 else if(b.robot){wakeBot();bot.shock=.55;for(let q of parts)impulse(q,rand(-2,2),-6.2);impulse(b,rand(-6,6),-12);boing()}
 else{let side=pos(b).x<W/2?1:-1;impulse(b,6*side,-11);b.setAngularVelocity(6*side);boing()}
}
function launch(key,p,manual,vx=0,vy=0){
 if(!ready||roomFX.secret.flight)return;
 if(typeof dailyEvent==='function')dailyEvent('tool',key);
 started=true;activeUntil=time+6;let target=pos(chest),s=target.x<W*.43?-1:1;
 if(target.x>W*.6)s=1;
 if(exclusive.has(key))return activateZone(key,manual?p:null);
 if(guns.has(key))return armGun(key,manual?p:null);
 let x=clamp(manual?p.x:target.x-s*Math.min(295,W*.34),65,W-65),y=clamp(manual?p.y:target.y-135,72,F-68);
 const station=['fan','magnet','spring','crate','barrel','anvil','mine','vortex','bumper'].includes(key);
 if(!manual&&station){x=clamp(target.x-s*(key==='spring'?54:190),62,W-62);y=key==='spring'?F-52:Math.max(88,F-295)}
 if(!manual&&['anvil','mine'].includes(key)){x=clamp(target.x,74,W-74);y=clamp(target.y-405,84,F-85)}
 if(!manual&&key==='spring'){x=clamp(target.x,63,W-63);y=F-48}
 reserveSlot();
 let a=key==='rocket'?Math.atan2(target.y-y,target.x-x)+Math.PI/2:station?0:s*toolByKey[key][4];
 if(manual&&key==='rocket'&&Math.hypot(vx,vy)>2)a=Math.atan2(vy,vx)+Math.PI/2;
 let b=item(key,x,y,a,true);b.charge=3.8;
 if(key==='spring'&&!manual){lastLaunch=-1;b.openUntil=time+.14;bounce(b,chest)}
 if(!manual&&!station){
  let d=Math.max(1,dist({x,y},target)),f=key==='bomb'?8:22;
  b.setLinearVelocity(V((target.x-x)*f/d,(target.y-y)*f/d-2.3));
  b.setAngularVelocity(key==='hammer'?s*14:key==='ball'?s*9:key==='saw'?21:0)
 }else if(manual)b.setLinearVelocity(V(vx,vy));
 if(b.toy)startToy(b,manual);
 if(key==='rocket'){chirp(140,1060,.4,.06,'sawtooth');noise(.45,.17)}
 else if(!station)noise(.12,.14,1800);
 else chirp(490,240,.17,.05,'triangle');
 burst(x,y,6);
 return b
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 let p=scenePoint(e),d=drag;activeUntil=time+6;
 sampleDrag(p,eventTime(e));
 let {vx,vy}=throwSpeed(d,eventTime(e));
 cancelDrag();
 if(d.key){launch(d.key,p,d.moved&&p.y<F,vx,vy);return}
 let b=d.body;if(!d.moved){activate(b);return}
 if(b.robot){wakeBot();bot.shock=.32;bot.firstThrow??=time;
  if(d.onSpring&&props.includes(d.onSpring)&&dist(pos(d.onSpring),p)<124){bounce(d.onSpring,b);return}
 }
 if(Math.hypot(vx,vy)>1.5){
  for(let q of b.robot?parts:[b]){
   let u=q.getLinearVelocity();let f=q===b?.98:.91;q.setLinearVelocity(V(u.x*(1-f)+vx*f,u.y*(1-f)+vy*f))
  }
  noise(.19,.18,1500)
 }
 if(b.k==='fan'||b.k==='magnet')activate(b)
}
// Keep a single touch identifier from first contact through lift on Safari.
// Native touch events retain the original target even outside the canvas.
const nativeTouches='ontouchstart' in window;
function touchInput(e,t){
 return {pointerId:'touch-'+t.identifier,nativeTouch:true,clientX:t.clientX,clientY:t.clientY,
  timeStamp:e.timeStamp,preventDefault:()=>{if(e.cancelable)e.preventDefault()}}
}
function bindGrab(el,key){
 el.addEventListener('pointerdown',e=>{
  if(!nativeTouches||e.pointerType!=='touch')startDrag(e,key,el)
 });
 if(nativeTouches)el.addEventListener('touchstart',e=>{
  if(e.cancelable)e.preventDefault();
  const t=e.changedTouches[0];if(t)startDrag(touchInput(e,t),key,el)
 },{passive:false})
}
bindGrab(canvas);
if(nativeTouches){
 for(const type of ['touchmove','touchend','touchcancel']){
  main.addEventListener(type,e=>{
   if(!drag)return;
   for(let i=0;i<e.changedTouches.length;i++){
    const t=touchInput(e,e.changedTouches[i]);if(drag.id!==t.pointerId)continue;
    t.preventDefault();
    if(type==='touchmove')pointerMove(t);
    else if(type==='touchend')release(t);
    else cancelDrag();
    break
   }
  },{passive:false})
 }
}
window.addEventListener('pointermove',pointerMove);
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
window.addEventListener('blur',cancelDrag);
main.addEventListener('contextmenu',e=>e.preventDefault());
const rackButtons=[];
function switchRack(delta=1){
 if(drag)return;
 wake();rackPage=(rackPage+delta+3)%3;
 for(let i=0;i<rackButtons.length;i++)rackButtons[i].hidden=Math.floor(i/10)!==rackPage;
 $('pageNum').textContent=(rackPage+1)+'/3';
 $('nextRack').classList.toggle('back',rackPage===2);
 $('nextRack').setAttribute('aria-label',rackPage===2?'Back to tools':'More tools');
 chirp(300,775,.14,.055,'triangle');
 msg(rackPage===2?'Toy box - tap or throw':rackPage?'Tap to fire or drag to aim':'Tap a tool or drag it into the room')
}
$('nextRack').onclick=()=>switchRack();
function buildRack(){
 for(const b of rackButtons.splice(0))b.remove();
 if(rackPage){rackPage=0;$('pageNum').textContent='1/3';$('nextRack').classList.remove('back');$('nextRack').setAttribute('aria-label','More tools')}
 for(const [i,tool] of roomTools().entries()){
 let [k,label]=tool,btn=document.createElement('button');
 btn.className='tool';btn.title=label+' ('+((i+1)%10)+') • Tap to use or drag into the room';btn.innerHTML='<canvas width="180" height="144"></canvas><span>'+label+'</span>';
 if(exclusive.has(k)){btn.classList.add('special');btn.style.setProperty('--hue',zones[zone].color)}
 btn.hidden=i>=10;rackButtons.push(btn);
 if(guns.has(k))btn.title=label+' ('+((i+1)%10)+') - Tap to fire or drag to aim';
 $('tray').appendChild(btn);drawToolIcon(btn.firstElementChild,tool);
 bindGrab(btn,k);
 btn.addEventListener('click',e=>{if(e.detail===0){wake();launch(k)}})
}
}
buildRack();
window.addEventListener('keydown',e=>{
 if(choosing)return;
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!ready)return;
 let k=e.key.toLowerCase();
 if(/^\d$/.test(k)){wake();launch(roomTools()[rackPage*10+(+k+9)%10][0])}
 if(k==='arrowright'||k==='arrowleft')switchRack(k==='arrowleft'?-1:1);
 if(k==='p'){wake();slam()}if(k==='z'){wake();zap()}if(k==='r')$('reset').click();if(k==='m')$('sound').click();if(k==='s')$('slow').click()
});


function drawRoom(){
 if(zone)return drawZone();
 let bw=compact?Math.max(W,H*.57):Math.max(W,H*1.19), bh=(F-66)/.748, backdrop=workshopBackground();
 roomFX.pan+=(clamp((pos(chest).x-W/2)*.036,-9,9)-roomFX.pan)*.08;
 const offset=roomFX.pan;
 c.save();c.translate(-offset,0);bw+=22;
 // Keep the edge of the floor behind the robot's feet on every aspect ratio.
 c.drawImage(backdrop,0,0,backdrop.width,backdrop.height*.75,(W-bw)/2,-4,bw,bh*.75+4);
 c.drawImage(backdrop,0,backdrop.height*.75-1,backdrop.width,backdrop.height*.25+1,(W-bw)/2,bh*.75-1,bw,H-bh*.75+4);
 rect(-4,0,W+8,H,0,vgrad(0,H,['#02092658','#010c211f','#020e2305','#0309280a','#040f2755']));
 workshopAir(bw,bh);
 let sy=compact?F-431:bh*.26;
 let logoW=compact?238:Math.min(W*.17,200);
 c.save();c.globalAlpha=.94;
 c.drawImage(brand,(W-logoW)*.5,sy,logoW,logoW*brand.height/brand.width);
 c.restore();
 c.restore();
 // Warm dust motes and flashing factory beacons.
 if(!lessMotion?.matches)for(let i=0;i<24;i++){
  let x=W*(.5+.17*Math.sin(113*i+time*.13)),y=(i*143.73+time*16)%(F*.78);
  dot(x,y,1.2+.55*Math.sin(i),`rgba(255,237,170,${.24+.2*Math.cos(i+time*2)})`)
 }
 if(beacon>0&&!lessMotion?.matches){let p=beacon*(.54+.46*Math.sin(time*22));c.save();c.globalAlpha=p;for(let x of [0,W])dot(x,36,230,rad(x,36,230,'#ff4c00','#ff260000'));c.restore()}
}
function shadow(b,rx){
 let p=pos(b),d=clamp(1-(F-p.y)/F,.09,1);
 at(p.x,F+2,0,()=>dot(0,0,1,rad(0,0,1,'#00091ed9','#02092485','#02091800')),rx*(2-d),rx*.21)
}
function drawChain(){
 if(zone)return tether();
 let p=pos(ball),dx=p.x-anchor.x,dy=p.y-anchor.y,a=Math.atan2(dy,dx)-Math.PI*.5,len=Math.hypot(dx,dy)-50;
 at(anchor.x,anchor.y,a,()=>{
  for(let i=0;i<len;i+=15){
   spriteLink(i);
  }
  function spriteLink(i){at(0,i,0,()=>sprite('chain'+i%2,24,36,()=>{
   let r=i%2?3:7;rect(-r,-12,r*2,24,r,null,ink,7);rect(-r,-12,r*2,24,r,null,hgrad(-8,14,steel),4)
  }))}
  metal(-10,len-13,20,30,steel,4)
 })
}
function botEnergy(){
 return lessMotion?.matches?0:clamp(Math.max(bot.shock*1.4,chest.getLinearVelocity().length()/22),0,1)
}
function drawRobot(){
 const look=activeLook();
 drawEphemera(look,time);
 if(suits[look.suit].id==='legend'){const p=pos(chest);at(p.x,p.y,chest.getAngle(),()=>lionCloak(lessMotion?.matches?0:time,botEnergy()))}
 for(let e of joints)if(e.j){
  let x=e.j.getAnchorA();at(x.x*P,x.y*P,0,()=>sprite('joint',36,36,()=>joint(11)))
 }
 for(let b of [...parts.slice(2),chest,head]){
  let p=pos(b);
  at(p.x,p.y,b.getAngle(),()=>{
   const sway=b===head&&!lessMotion?.matches?clamp(head.getAngularVelocity()*.035,-.52,.52)+(bot.untilMood>time?.27*Math.sin(time*(bot.mood==='chill'?39:16)):0):0;
   suitPart(look,b.k,b.side,bot,time,sway,!started)
  })
 }
 let p=pos(head);
 if(bot.dizzy>0&&!lessMotion?.matches)for(let i=0;i<3;i++){
  let a=TAU*i/3+time*6;star(p.x+Math.cos(a)*85,p.y-72+Math.sin(a)*18,11)
 }
 if(bot.mode==='repair'){
  c.save();c.globalAlpha=.7*(1-bot.repair/.6);
  for(let b of parts){let q=pos(b);line(q.x,q.y,home+b.rx,F+b.ry,'#6cffff',2)}
  c.restore()
 }
}
function drawProp(b){
 if(b.rest>8){c.save();c.globalAlpha=clamp(9-b.rest,0,1);paintProp(b);c.restore()}else paintProp(b)
}
function paintProp(b){
 let p=pos(b);
 if(zone&&b===roomFX.duct)return at(p.x,p.y,b.getAngle(),capsule);
 if(b.k==='vortex')for(let i=0;i<3;i++)at(p.x,p.y,time*5+i*TAU/3,()=>{
  path('M0 -54Q-164 -26 -54 123',null,'#ce96ff99',5);
  path('M-10 -68Q-195 -27 -74 156',null,'#86faffaa',2)
 });
 if(b.k==='spring'&&b.pulse>0){
  at(p.x,p.y,0,()=>{
   let lift=Math.sin(b.pulse/.44*Math.PI)*64;
   for(let i=-1;i<=1;i++)path('M'+(i*29-12)+' -46l12 -14 12 14',null,'#ffe345',6);
   at(0,-lift*.5,0,()=>toolImage('spring',time,false),1,1+lift/84)
  });return
 }
 if(b.on&&['magnet','fan'].includes(b.k)){
  for(let i=0;i<3;i++){
   let j=(time*1.2+i/3)%1,q=b.k==='fan'?j:1-j;
   c.save();c.globalAlpha=.7*(1-j);c.setLineDash([18,12]);dot(p.x,p.y,57+q*165,null,b.k==='fan'?'#c8f4ff':'#39faff',3);c.restore()
  }
 }
 if(b.k==='bomb'||b.countdown>0)dot(p.x,p.y,86,rad(p.x,p.y,86,'#ffc721','#ff601800'));
 at(p.x,p.y,b.getAngle(),()=>toolImage(b.k,time,b.on),1,b.pulse>0?1+.22*Math.sin(b.pulse*26):1)
}
function drawFx(){
 for(let f of effects){
  let p=f.life/f.d;
  c.globalAlpha=Math.min(1,p*2);
  if(f.type==='shard')at(f.x,f.y,f.a,()=>path('M-6 -2L0 -13L5 7Z','#a8fcff','#fff',1.5));
  if(f.type==='ring')dot(f.x,f.y,(1-p)*135,null,'#fff593',p*8);
  if(f.type==='points')textAt(f.caption,f.x,f.y,24+6*p,'#fff36d','#50231c',5);
  if(f.type==='spark'){
   line(f.x,f.y,f.x-f.vx*.04,f.y-f.vy*.04,'#ff8f11',f.r*.85);
   line(f.x,f.y,f.x-f.vx*.026,f.y-f.vy*.026,'#fff782',f.r*.48)
  }
  if(f.type==='bolt')at(f.x,f.y,f.a,()=>{metal(-3,-6,6,13,steel,1);bolt(0,-6,5)});
  if(f.type==='wood')at(f.x,f.y,f.a,()=>rect(-f.r,-f.r*2,f.r*2,f.r*4,1,'#e58d34','#64341a',1.5));
  if(f.type==='boom'){
   let r=35+175*(1-p);
   dot(f.x,f.y,r,rad(f.x,f.y,r,'#ffffe0','#ff9219c9','#ff350000'));dot(f.x,f.y,r,null,'#ffeba1',5*p);
   for(let i=0;i<9;i++)dot(f.x+Math.cos(i*TAU/9)*r*.68,f.y+Math.sin(i*TAU/9)*r*.68,r*.26,'#ffb01880')
  }
 }
 c.globalAlpha=1
}
function guide(){
 let x=W/2-180,y=F-275+Math.sin(time*3)*5;
 at(x,y,-.13,()=>{
  textAt('Grab &',0,-26,34,'white',ink,7);
  textAt('throw!',0,9,45,'#ffdb42',ink,8);
  for(let [color,w] of [[ink,10],['#fff7dc',4]])path('M-20 42 Q-10 87 75 71 M59 61 L76 71 L61 87',null,color,w);
 },compact?.88:1)
}
function render(){
 c.save();
 if(shake>.5&&!lessMotion?.matches){c.translate(rand(-shake,shake),rand(-shake,shake));c.translate(W/2,H/2);c.scale(1+shake*.003,1+shake*.003);c.translate(-W/2,-H/2)}
 drawRoom();drawFittings();
 if(roomFX.secret.flood)floodBack(roomFX.secret.flood);
 if(roomFX.secret.lava)foundryBack(roomFX.secret.lava);
 if(zone===7)paleoScene();else if(zone===6)hauntedChain();else if(zone>=4)chainArt();
 drawToyTrails();drawCastShadows();drawMachinery();
 for(let b of props)shadow(b,b.radius*1.45);
 if(!roomFX.secret.flight){shadow(chest,92);for(let b of parts)if(pos(b).y>F-90)shadow(b,b.radius*1.7)}
 drawChain();drawProp(ball);
 if(roomFX.secret.lava)botFlames(roomFX.secret.lava);
 if(!roomFX.secret.flight)drawRobot();
 if(zone===7)rexForeground();
 for(let b of props)if(b!==ball)drawProp(b);
 if(roomFX.secret.flood)floodFront(roomFX.secret.flood);
 if(roomFX.secret.lava)foundryFront(roomFX.secret.lava);
 if(roomFX.secret.flight)flightScene();else{drawArsenal();if(zone)zoneFront()}
 secretOverlay();
 if(!started&&!zone)guide();
 if(!zone&&started&&typeof stamps!=='undefined'&&!stamps.has('circuit')&&!lessMotion?.matches){
  const steam=roomFX.steam>0;
  if(steam||roomFX.duct.isStatic()&&bot.firstThrow!==undefined&&time-bot.firstThrow<3){
   const a=steam?coil:roomFX.port;
   const u=(time*1.5)%1;c.save();c.globalAlpha=.85*(1-u);dot(a.x,a.y,48+u*38,null,'#83fcff',6);c.restore()
  }
 }
 if(drag?.key&&drag.moved&&cursor.y<F){
  if(guns.has(drag.key)||exclusive.has(drag.key))sight(cursor);
  else{c.globalAlpha=.8;at(cursor.x,cursor.y,0,()=>toolImage(drag.key,time,false));c.globalAlpha=1}
 }
 if(drag?.joint){
  let p=drag.joint.getAnchorB();line(cursor.x,cursor.y,p.x*P,p.y*P,'#bdffffaf',3);
  dot(cursor.x,cursor.y,14,'#66ffff29','#bffcff',2)
 }
 if(!roomFX.secret.flight)drawFx();
 if(flash>0&&!lessMotion?.matches){c.globalAlpha=flash;rect(-10,-10,W+20,H+20,0,'#ffb738');c.globalAlpha=1}
 c.restore()
}
let acc=0,prevTime=0;
function frame(now){
 let dt=prevTime?Math.min((now-prevTime)/1000,.067):.016;prevTime=now;
 if(now-lastCheck>1000){lastCheck=now;updateDate()}
 if(choosing){benchFrame(now);requestAnimationFrame(frame);return}
 acc+=dt*(slow&&!roomFX.secret.flight?.25:1);
 while(acc>=1/90){physics(1/90);acc-=1/90}
 render();requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{prevTime=0;cancelDrag()});
let resizeTimer;
function resizeRoom(){
 if(!ready||!main.clientWidth||!main.clientHeight)return;
 if(Math.abs(W*S-main.clientWidth)<.5&&Math.abs(H*S-main.clientHeight)<.5)return;
 if(drag){resizeTimer=setTimeout(resizeRoom,150);return}
 const oldW=W,oldF=F,wasCompact=compact;
 layout();
 if(!started&&!zone&&(wasCompact!==compact||Math.abs(oldW-W)>.5)){reset(true);return}
 reflow(oldW,oldF,wasCompact)
}
function reflow(oldW,oldF,wasCompact){
 if(W===oldW&&F===oldF&&wasCompact===compact)return;
 const dx=W/oldW,dy=F-oldF,rotate=wasCompact!==compact||Math.abs(oldW-W)>.5;
 // Keep every dynamic body, chain timer and broken fixture. Only rebuild
 // static walls and the pendulum anchor on a change of room width.
 if(rotate){
  for(const wallBody of bounds)world.destroyBody(wallBody);
  makeBounds();world.destroyBody(ground);ground=wall(W/2,F+50,W+200,100);
  const angle=Math.atan2(pos(ball).x-anchor.x,pos(ball).y);
  anchor={x:W*(compact?.86:.767),y:0};
  ball.short=Math.min(F*.45,F-315);
  ball.lengthPx=time<ball.until?F-168:ball.short;
  const swing=clamp(angle,-1.36,Math.asin(clamp((W-anchor.x-58)/ball.lengthPx,0,1)));
  ball.setTransform(v(anchor.x+ball.lengthPx*Math.sin(swing),ball.lengthPx*Math.cos(swing)),ball.getAngle());
  ball.chain=world.createJoint(new DistanceJoint({length:ball.lengthPx/P},bounds[2],ball,v(anchor.x,0),ball.getPosition()));
 }else ground.setTransform(v(W/2,F+50),0);
 const depth=clamp((pos(press).y-press.top)/(oldF-48-press.top),0,1);
 press.top=compact?Math.min(F*.36,F-337):Math.max(163,Math.min(F*.32,240));
 press.setTransform(v(compact?87:W*.148,press.top+(F-48-press.top)*depth),0);
 const center=pos(chest),tx=clamp(center.x*dx,113,W-113)-center.x;
 const ty=clamp(rotate&&bot.mode!=='idle'?center.y*F/oldF:center.y+dy,150,F-100)-center.y;
 home=clamp(home*dx,113,W-113);
 for(const b of [...parts,...props]){
  if(b===ball)continue;
  const p=pos(b),r=b.radius||28;
  const x=b.robot?p.x+tx:clamp(p.x*dx,r,W-r);
  const y=b.robot?p.y+ty:clamp(p.y+dy,r,F-r);
  b.setTransform(v(x,y),b.getAngle());b.setAwake(true)
 }
 for(const fx of [...effects,...roomFX.fields,...roomFX.shots,...roomFX.marks,cursor]){
  if(Number.isFinite(fx.x))fx.x*=dx;
  if(Number.isFinite(fx.y))fx.y=clamp(fx.y+dy,0,F)
 }
 coil={x:W*(compact?.83:.868),y:compact?F-292:(F-66)*.59};
 ball.short=Math.min(F*.45,F-315);placeFittings()
}
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resizeRoom,160)});
function loadWorkshop(vertical){
 const image=vertical?portrait:bg;
 return loadImage(image,vertical?'assets/portrait.png':'assets/workshop.png')
}
function workshopBackground(){
 const image=compact?portrait:bg;
 if(image.naturalWidth&&image.complete)return image;
 if(!image.src)loadWorkshop(compact).catch(()=>{});
 return compact?bg:portrait
}
const vertical=main.clientWidth/main.clientHeight<.91;
Promise.all([loadImage(brand,'assets/tweakfails-wordmark-160h-tm.png'),loadWorkshop(vertical).catch(()=>loadWorkshop(!vertical)),document.fonts.load('32px Lilita'),document.fonts.ready]).then(()=>{
 syncSound();logo();layout();reset();setupRooms();ready=true;render();
 const slug=new URLSearchParams(location.search).get('room');
 const initial=slug?zones.findIndex(z=>z.slug===slug):-1;
 if(initial>0){
  $('choose').click();chooseScene(initial,true)
 }else if(new URLSearchParams(location.search).get('fab')==='1'){$('score').click();openFab()}
 else if(new URLSearchParams(location.search).get('rank')==='1')$('score').click();
 else if(rewardPreview){$('myBot').click();$('equip').focus({preventScroll:true})}
 $('load').remove();requestAnimationFrame(frame)
}).catch(err=>{$('load').textContent='Workshop could not load. Please reload.';console.error(err)});


function slam(){
 if(press.clock>0||roomFX.secret.flight)return;
 if(zone===2)signalSecret('smash');
 started=true;activeUntil=time+6;press.clock=.001;
 chirp(550,80,.33,.07,'triangle');noise(.35,.19,1100)
}
function zap(){
 if((arc>0&&zone!==6)||roomFX.secret.flight)return;
 if(!zone)signalSecret('power');
 started=true;activeUntil=time+6;if(zone)return machineStrike();
 arc=.42;wakeBot();bot.shock=.7;bot.dizzy=1;
 let p=pos(chest);
 for(let q of parts)impulse(q,(W*.5-p.x)*.018+rand(-5,4),rand(-17,-9));
 chest.setAngularVelocity(-12);shake=5;burst(p.x,p.y,24);
 award(p.x,p.y,70);noise(.37,.25,5000);chirp(790,60,.38,.045,'sawtooth');chirp(180,950,.2,.04,'square',.06)
}
function machinery(dt){
 arc-=dt;if(zone)sweep(dt);
 let goal=time<ball.until?F-168:ball.short;
 if(ball.lengthPx!==goal){
  ball.lengthPx+=clamp(goal-ball.lengthPx,-dt*470,dt*Math.max(875,F*2));
  ball.chain.setLength(ball.lengthPx/P);ball.setAwake(true)
 }
 if(ball.swing&&time>=ball.swing){ball.swing=0;impulse(ball,pos(ball).x>pos(chest).x?-19:19,0)}
 if(press.clock<=0)return;
 let t=press.clock, p=pos(press),length=F-48-press.top;
 let depth=t<.3?t/.3:t<.44?1:clamp(1-(t-.44)/.57,0,1);
 let next=press.top+length*depth;
 if(t<.31){
  if(next+28>roomFX.port.y&&Math.abs(p.x-roomFX.port.x)<128)breakVent(13,5);
  for(let b of props){
   let q=pos(b);
   if(Math.abs(q.x-p.x)<100&&q.y>p.y&&q.y<next+74&&['crate','barrel','bomb'].includes(b.k))b.destroy=true
  }
  if(!press.kicked&&parts.some(b=>{let q=pos(b);return Math.abs(q.x-p.x)<85+b.radius&&q.y>p.y&&q.y<next+30+b.radius})){
   press.kicked=true;wakeBot();bot.shock=.6;
   for(let q of parts)impulse(q,21,-1);
   award(p.x+80,p.y,100);burst(p.x,p.y,17,'bolt')
  }
 }
 if(t<.3&&t+dt>=.3){if(zone)dropMachine();shake=8;burst(p.x,F-26,22);clang(.62);noise(.3,.35,350)}
 press.setLinearVelocity(v(0,(next-p.y)/dt));
 press.clock+=dt;
 if(t>=1.03){press.clock=0;press.kicked=false;press.setLinearVelocity(V(0,0))}
}
function drawMachinery(){
 if(zone)return machineArt();
 let p=pos(press);
 at(p.x,p.y,0,()=>{
  for(let x of [-42,42]){
   metal(x-9,-p.y-5,18,p.y-11,steel,1);
   metal(x-16,-p.y-5,32,press.top-41,dark,6);
   metal(x-19,press.top-p.y-67,38,17,yellow,4,true);
   metal(x-16,-36,32,18,dark,4,true)
  }
  metal(-71,-23,142,46,steel,7,true,ink,3);
  rect(-67,-14,134,28,4,ink);
  stripes(-65,-11,130,22);
  metal(-27,-24,54,46,red,10,true);
  for(let y of [-10,1])path('M-12 '+y+' l12 8 12 -8',null,press.clock?'#fff':'#fff4ac',5);
 });
 at(coil.x,coil.y,0,()=>{
  dot(0,0,69+6*Math.cos(4*time),rad(0,0,75,arc>0?'#fff':'#24ebffe6','#0ac8ff00'));
  dot(0,0,42,vgrad(-42,84,steel),ink,4);
  dot(0,0,34,vgrad(-34,68,['#04172f','#0d66bf','#042451']),ink,4);
  dot(0,0,31,null,'#50faff',2);
  path('M1 -23 L-17 4 H-4 L-9 24 L17 -5 H5 L13 -23Z',arc>0?'white':'#fff83d','#ffac25',2)
 });
 if(arc>0){
  let q=pos(chest),ps=[coil];
  for(let i=1;i<15;i++)ps.push({x:coil.x+(q.x-coil.x)*i/15+rand(-15,15),y:coil.y+(q.y-coil.y)*i/15+rand(-34,34)});
  ps.push(q);
  for(let [color,w] of [['#259aff77',17],['#55ffff',7],['white',3]]){
   c.beginPath();for(let a of ps)c.lineTo(a.x,a.y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
 }
}
