'use strict';
// Append, never reorder. Older looks identify the original suits by index.
const fabBase=suits.length;
const fabBots=[
 ['Overclock Bot','#19fbcc','#eefff8','#187999','#0b1943','#ffb534'],
 ['Molten Titan','#ff7622','#fffc88','#a62b24','#290d29','#ffae1c'],
 ['Glacier Guardian','#75f8ff','#ffffff','#489eff','#192464','#b8ddff'],
 ['Void Walker','#bc79ff','#ffe1fb','#5030a7','#130f38','#f64de9'],
 ['Kraken Bot','#ff779e','#fff1be','#ba2766','#420b43','#4afee5'],
 ['Thunder King','#ffe944','#fffde1','#2760bc','#100e48','#ffbc00'],
 ['Phantom Knight','#38ffbe','#cefff1','#484285','#1d1047','#afa4ff'],
 ['Apex Predator','#e2ff50','#ffffdd','#00866c','#082537','#ff872b']
];
fabBots.forEach(([name,light,bright,mid,low,trim],room)=>{
 suits.push({name,id:'fab'+room,fabric:room,light,bright,mid,low,trim,metal:[low,mid,light,bright,light,mid,low],tag:'Fabricator series'})
});
const fabEffects=Object.keys(ephemeras),fabPlans=ranks.filter(r=>r.kind==='plan');
const fabKey='fabricator.v1',pointsPerScrap=100000,discoveryScrap=50;
const fabCost={trail:180,suit:360};
function buildCost(k){
 // Teach the bench with a free rank reward and a bot funded by one discovery.
 if(k==='trail'&&!fabSave.effects.length)return 0;
 if(k==='suit'&&!fabSave.bots.length)return discoveryScrap;
 return fabCost[k]
}
let fabSave, fabItem, fabStart=null, fabPaint=-100, fabWeld=0;
function readFabricator(){
 const data=benchRead(fabKey);
 if(!data)return null;
 return {legacy:data.legacy===true,effects:fabEffects.filter(k=>data.effects?.includes?.(k)),bots:fabBots.map((_,i)=>i).filter(i=>data.bots?.includes?.(i)),
  carry:data.carry,spent:data.spent}
}
function loadFabricator(){
 fabSave=readFabricator();
 if(!fabSave){
  // One-time migration. A new player crossing 20M later only gets that rank's plan.
  fabSave={legacy:!rewardPreview&&lifetime>=20000000,effects:[],bots:[],carry:0,spent:0};
  benchSave(fabKey,fabSave)
 }else if(!Number.isSafeInteger(fabSave.spent)){
  // Preserve the old wallet once. Never charge new prices for old builds.
  fabSave.carry=Math.floor(lifetime/10000)-Math.floor(lifetime/pointsPerScrap);
  fabSave.spent=20*fabSave.effects.length+40*fabSave.bots.length;
  benchSave(fabKey,fabSave)
 }
}
function fabSync(){
 if(saveFailed)return;
 fabSave=readFabricator()||fabSave;
 if(!Number.isSafeInteger(fabSave.spent))loadFabricator();
 loadStamps()
}
function roomPlan(room){return experiments.some(e=>e.room===room&&stamps.has(e.id))}
function fabWallet(){
 const earned=Math.floor(lifetime/pointsPerScrap)+discoveryScrap*stamps.size+fabSave.carry;
 const scrap=earned-fabSave.spent;
 const picks=fabSave.legacy?0:fabPlans.filter(r=>lifetime>=r.at).length-fabSave.effects.length;
 return {scrap:Math.max(0,scrap),picks:Math.max(0,picks)}
}
function fabOwned(k,id){
 return rewardPreview||(k==='trail'?fabSave.legacy||fabSave.effects.includes(id):fabSave.bots.includes(id-fabBase))
}
function fabLock(look){
 if(look.suit>=fabBase&&!fabOwned('suit',look.suit))return {k:'suit',id:look.suit};
 if(fabEffects.includes(look.trail)&&!fabOwned('trail',look.trail))return {k:'trail',id:look.trail}
}
function hasPlan(k,id){
 if(k==='trail')return fabEffects.includes(id)&&fabWallet().picks>0;
 return k==='suit'&&Number.isInteger(id)&&suits[id]?.fabric!==undefined&&roomPlan(id-fabBase)
}
function canBuild(k,id){
 return !fabOwned(k,id)&&hasPlan(k,id)&&fabWallet().scrap>=buildCost(k)
}
function buildItem(k,id,quoted=buildCost(k)){
 flushRank();fabSync();
 if(quoted!==buildCost(k)||!canBuild(k,id))return false;
 fabSave.spent+=buildCost(k);
 if(k==='trail')fabSave.effects.push(id);
 else fabSave.bots.push(id-fabBase);
 benchSave(fabKey,fabSave);
 return true
}
function fabReady(){
 if(rewardPreview)return false;
 const {scrap,picks}=fabWallet();
 return (picks>0&&scrap>=buildCost('trail'))||
  (scrap>=buildCost('suit')&&fabBots.some((_,i)=>!fabSave.bots.includes(i)&&roomPlan(i)))
}
function fabLinks(){
 const available=fabReady();
 $('myBot').classList.toggle('plansReady',available);
 for(const key of ['rankFab','kitFab']){
  $(key).textContent='Fabricator'+(rewardPreview?' • Test':available?' • Ready':'')+'  ›';
  $(key).onclick=()=>openFab()
 }
}
function fabList(k){return k==='trail'?fabEffects:fabBots.map((_,i)=>fabBase+i)}
function fabChoose(k){
 const ids=fabList(k);
 return ids.find(id=>!fabOwned(k,id)&&hasPlan(k,id))??ids.find(id=>!fabOwned(k,id))??ids[0]
}
function openFab(k,id){
 flushRank();fabSync();
 if(!k){
  const bot=fabChoose('suit');
  k=canBuild('suit',bot)||(!fabWallet().picks&&!fabOwned('suit',bot)&&hasPlan('suit',bot))?'suit':'trail'
 }
 fabItem={k,id:id??fabChoose(k)};
 benchTab('fab')
}
function fabLook(){
 return {...equipped,[fabItem.k]:fabItem.id}
}
function fabEquip(){
 const look=fabLook();
 if(fabLock(look))return;
 benchTab('look');sample=look;$('equip').click()
}
function fabSelect(k,id){
 fabItem={k,id};wake();chirp(560,730,.07,.025,'triangle');showFab()
}
function showFab(){
 fabStart=null;
 fabLinks();
 const {k,id}=fabItem,trail=k==='trail',owned=fabOwned(k,id),ready=canBuild(k,id);
 const {scrap,picks}=fabWallet(),next=fabPlans.find(r=>r.at>lifetime);
 const title=trail?ephemeras[id]:suits[id].name,room=id-fabBase;
 const cost=buildCost(k),saving=!owned&&!ready&&hasPlan(k,id);
 const tip=trail?'Next choice at '+compactNumber(next?.at||fabPlans.at(-1).at)+' lifetime points':'Find a secret in '+zones[room].name;
 $('fabScrap').textContent=rewardPreview?'TEST • ∞ Scrap':scrap.toLocaleString('en-US')+' Scrap';
 $('fabTitle').textContent=title;
 $('fabInfo').textContent=owned?(rewardPreview?'Test mode • Free replays, separate save':saveFailed?'Built for this visit only':'In your collection • Ready to wear'):ready?(trail?'Choose any effect • '+picks+' choice'+(picks===1?'':'s')+' left':zones[room].name+' blueprint found'):tip;
 $('fabTrail').setAttribute('aria-pressed',String(trail));
 $('fabSuit').setAttribute('aria-pressed',String(!trail));
 $('fabSuit').textContent='Bots  '+(rewardPreview?8:fabSave.bots.length)+'/8';
 $('fabTrail').textContent='Ephemeras  '+(fabSave.legacy||rewardPreview?15:fabSave.effects.length)+'/15';
 $('fabTrail').onclick=()=>fabSelect('trail',fabChoose('trail'));
 $('fabSuit').onclick=()=>fabSelect('suit',fabChoose('suit'));
 $('fabSkip').hidden=true;
 $('fabReplay').hidden=!owned;
 $('fabReplay').onclick=()=>fabRun();
 const act=$('fabGo');
 if(saving)$('fabInfo').textContent='Blueprint ready • '+(cost-scrap)+' more Scrap needed';
 act.textContent=owned?'Equip & play':ready?(cost?'Build • '+cost+' Scrap':'Build first effect free'):saving?'Play to earn Scrap':trail?'View ranks':'Find a clue';
 act.onclick=owned?fabEquip:ready?()=>fabBuild(cost):saving?closePicker:()=>{if(trail)benchTab('rank');else{
  benchTab('log');
  const i=experiments.findIndex(e=>e.room===room);
  $('badges').children[i]?.click()
 }};
 const grid=$('fabGrid');grid.replaceChildren();
 for(const n of fabList(k)){
  const label=trail?ephemeras[n]:suits[n].name,has=fabOwned(k,n),ok=canBuild(k,n);
  const b=document.createElement('button');
  const waiting=!has&&!ok&&hasPlan(k,n);
  b.innerHTML='<canvas width="180" height="180" aria-hidden="true"></canvas><span>'+label+'</span><i>'+(has?'✓':ok?'+':waiting?'◇':'')+'</i>';
  b.setAttribute('aria-pressed',String(n===id));
  b.setAttribute('aria-label',label+(has?', owned':ok?', ready to build':waiting?', more Scrap needed':', blueprint needed'));
  if(trail)iconKit(b.firstChild,()=>ephemeraIcon(n));
  else portraitBot(b.firstChild,{suit:n,eyes:'classic',cap:'orb'},1,true);
  b.onclick=()=>fabSelect(k,n);
  grid.appendChild(b)
 }
 grid.classList.toggle('botPlans',!trail);
 $('fabHelp').textContent=trail?'One choice per Ephemera rank. First free, then '+fabCost.trail+' Scrap each.':'Find a secret in each room. First bot '+discoveryScrap+' Scrap, then '+fabCost.suit+' each.';
 $('fabRate').textContent='1 Scrap per '+pointsPerScrap.toLocaleString('en-US')+' points • +'+discoveryScrap+' per new discovery';
 paintFab(performance.now())
}
async function fabBuild(quoted){
 wake();
 const current=fabItem;
 const commit=()=>{
  if(benchPage!=='fab'||current!==fabItem||fabStart!==null)return;
  if(buildItem(current.k,current.id,quoted))fabRun();
  else showFab()
 };
 // Serialize simultaneous purchases by tabs sharing this browser save.
 if(!navigator.locks)return commit();
 try{await navigator.locks.request(prefix+fabKey,commit)}
 catch(err){if(err.name!=='SecurityError')throw err;commit()}
}
function fabRun(){
 wake();showFab();
 chirp(190,530,.16,.035,'triangle');
 if(lessMotion?.matches){fabFinish();return}
 fabStart=performance.now();fabWeld=0;
 $('fabInfo').textContent=rewardPreview?'Assembly demo • No Scrap spent':saveFailed?'Built for this visit only':'Built! Already saved to My Bot';
 $('fabSkip').hidden=false;$('fabSkip').onclick=fabFinish;
 $('fabReplay').hidden=true;
 paintFab(fabStart)
}
function fabFinish(){
 showFab();
 chirp(660,940,.17,.04,'triangle');chirp(1100,1540,.22,.04,'triangle',.09)
}
function fabFrame(ms){
 if(ms-fabPaint<33||lessMotion?.matches&&fabStart===null)return;
 fabPaint=ms;
 if(fabStart!==null){
  const dt=ms-fabStart;
  if(dt>=3100||lessMotion?.matches){fabFinish();return}
  if(dt>480+fabWeld*340&&fabWeld<6){noise(.11,.034,3800);chirp(330+35*fabWeld,100,.09,.035,'triangle');fabWeld++}
 }
 paintFab(ms)
}

// Blueprint table in 600 x 354 design units. Render only while the bench is open.
let fabPortrait;
function paintFab(ms){
 const old=c,t=ms/1000,active=fabStart!==null,p=active?Math.min(1,(ms-fabStart)/3100):1;
 const clamp=x=>Math.max(0,Math.min(1,x)),lift=clamp((p-.15)/.65);
 const reach=Math.sin(Math.PI*.5*clamp(Math.min(p,1-p)*5));
 if(!fabPortrait){
  fabPortrait=document.createElement('canvas');
  fabPortrait.width=630;fabPortrait.height=736
 }
 portraitBot(fabPortrait,fabLook(),t);
 try{
  setup($('fabCanvas').getContext('2d'));c.setTransform(2,0,0,2,0,0);
  c.fillStyle=rad(300,173,321,'#126590','#092750','#050f24');c.fillRect(0,0,600,354);
  for(let x=0;x<=600;x+=24)line(x,0,x,354,'#81eaff1c',1);
  for(let y=0;y<=354;y+=24)line(0,y,600,y,'#81eaff1c',1);
  for(let d of [-1,1])at(300,0,0,()=>{
   path('M168 0H300V51H215Z',vgrad(0,52,steel),ink,4);
   path('M191 5H282V37H223Z','#12203c',ink,3);
   for(let i=0;i<3;i++)line(212+18*i,12,228+18*i,29,'#ffbe22',10);
   bolt(290,22,5);
   metal(274,50,27,304,steel,4);line(279,66,279,318,'#54ebff',4);
   path('M137 354L200 304H300V354Z',vgrad(305,50,steel),ink,4);
   line(210,321,278,321,'#001736',14);line(210,321,278,321,'#24ffcd',6)
  },d,1);
  oval(300,334,147,33,'#030d29',ink,5);
  oval(300,323,145,30,'#0d5273','#44e8ff',5);
  oval(300,319,134,27,'#062347',ink,3);
  oval(300,319,115,21,null,'#3dfcff',2);
  for(let i=0;i<18;i++){
   const a=2*Math.PI*i/18+t*.6;oval(300+126*Math.cos(a),320+24*Math.sin(a),5,2,'#8effff')
  }
  const y=304-247*lift;
  if(active){
   c.globalAlpha=.22;c.drawImage(fabPortrait,157,0,286,334);c.globalAlpha=1
  }
  c.save();if(active&&lift<1){c.beginPath();c.rect(0,y,600,354);c.clip()}
  c.drawImage(fabPortrait,157,0,286,334);c.restore();
  if(reach>.1){
   const glow=vgrad(y-26,30,['#37faff00','#55ffff90','#ffffff']);
   rect(173,y-26,254,30,2,glow)
  }
  for(let d of [-1,1])at(300,0,0,()=>{
   const tip=183-reach*(108+24*Math.cos(38*p)),ty=175+(y-175)*reach,ex=205-40*reach,ey=91+reach*(ty*.46-36);
   for(const [x1,y1,x2,y2] of [[287,210,ex,ey],[ex,ey,tip,ty]]){
    const len=Math.hypot(x2-x1,y2-y1);
    at(x1,y1,Math.atan2(y2-y1,x2-x1),()=>{
     metal(0,-10,len,20,steel,4,true);
     metal(0,-18,len*.6,36,['#6f2a0b','#fff194','#ffb217','#c95a06','#73210c'],7,true,ink,4);
     for(let j=0;j<3;j++)line(22+9*j,-8,28+9*j,5,ink,4);
     line(len*.6,-12,len*.6,12,ink,6)
    })
   }
   for(const [x,v] of [[284,210],[ex,ey],[tip,ty]]){
    dot(x,v,20,vgrad(v-19,40,steel),ink,4);dot(x,v,12,ink);dot(x,v,7,'#54ffff')
   }
   if(reach>.8){
    dot(tip-12,ty,36,rad(tip-12,ty,36,'#fff','#4cecff00'));
    for(let i=0;i<11;i++){
     const r=(p*6+i*.17)%1,a=i*2.4;
     line(tip-12+Math.cos(a)*r*54,ty+Math.sin(a)*r*54+r*r*38,tip-12+Math.cos(a)*r*63,ty+Math.sin(a)*r*63+r*r*43,'#ffe457',3)
    }
   }
  },d,1)
 }finally{setup(old)}
}
// Distinct silhouettes and chest emblems for each room, using the live ragdoll rig.
const fabCrests=[
 'M42 -47L62 -54 92 -49 92 -3 65 8Z',
 'M40 -54Q85 -44 87 -97Q112 -43 66 -15Z',
 'M23 -55L45 -103 58 -58 85 -84 74 -18Z',
 'M38 -54Q86 -103 94 -57Q99 -5 59 -3L73 -47Z',
 'M47 -42C114 -93 107 -6 84 -23Q98 -63 60 -15Z',
 'M29 -50L67 -93 63 -62 100 -77 65 -17Z',
 'M30 -53Q77 -60 66 -101Q109 -58 76 -24L86 -2 64 15Z',
 'M34 -51L78 -75 66 -52 100 -43 84 -18 104 7 75 16 88 45 58 33Z'
];
const fabMarks=[
 'M-12 -9L-3 0 -12 9 M2 -9L11 0 2 9',
 'M-11 10L-3 -10 2 -2 6 -8 11 10Z',
 'M0 -13V13 M-11 -6L11 6 M-11 6L11 -6',
 'M-12 1Q0 -14 12 1Q0 13 -12 1 M0 -3V4',
 'M-7 9Q-17 -9 0 -10Q17 -9 7 9 M0 -2V12',
 'M4 -12L-8 1H1L-3 12 9 -2H0Z',
 'M-9 -9H9V4L0 12 -9 4Z M0 -7V4',
 'M-4 -10L-11 6 M4 -10L-3 9 M11 -7L5 10'
];
function fabricatedHelmet(s){
 const i=s.fabric;
 for(const d of [-1,1])at(0,0,0,()=>{
  path(fabCrests[i],vgrad(-93,83,[s.bright,s.trim,s.mid,s.low]),ink,4);
  path('M59 -37L78 -28 74 16 48 45 61 8Z',vgrad(-34,76,s.metal),ink,3);
  for(let j=0;j<3;j++)line(65,-16+j*8,73,-19+j*8,ink,3);
  if(i===0){
   metal(67,-40,31,58,s.metal,10);
   dot(81,-9,18,s.low,s.trim,4);dot(81,-9,9,s.light);
   for(let j=0;j<3;j++)line(37+12*j,-49,44+12*j,-41,s.trim,4)
  }
  if(i===1){
   path('M62 -2L78 16 61 47 27 62 53 26Z',vgrad(0,60,[s.trim,s.mid,s.low]),ink,3);
   path('M65 11L57 27 61 29 47 47',null,s.bright,3);
   path('M57 -50L77 -51 83 -64 92 -50',null,s.bright,3)
  }
  if(i===2){
   path('M49 -94L64 -13 32 -52Z','#e4fcff99');
   path('M55 29L82 6 71 50 50 66Z',vgrad(6,61,[s.bright,s.light,s.mid]),ink,3);
   path('M56 30L81 9 61 48Z',s.bright)
  }
  if(i===3){
   oval(76,-19,18,39,s.low,s.trim,4);oval(76,-19,9,26,ink,s.light,3);
   star(76,-18,9,'#fff');
   path('M0 70Q75 45 61 -31L77 -25Q78 68 0 78Z',s.low,s.trim,2)
  }
  if(i===5){
   path('M61 -24L103 -46 82 -18 101 -21 60 20 73 -10 58 -5Z',vgrad(-45,60,[s.bright,s.light,s.trim]),ink,3);
   line(48,-58,61,-75,'white',3)
  }
  if(i===6){
   path('M57 4L76 -9 67 49 23 67 27 42Z',vgrad(0,60,s.metal),ink,3);
   for(let j=0;j<3;j++)line(38+9*j,38-j*7,37+9*j,51-j*5,s.low,5)
  }
  if(i===7){
   path('M51 -50L73 -50 68 -42 90 -36 70 -32Z',s.low);
   path('M75 7L93 7 68 26Z',s.light,ink,2)
  }
  if(i===4){
   path('M70 7Q98 57 59 61Q40 58 56 40Q51 61 73 43Z',vgrad(7,59,s.metal),ink,3);
   for(let j=0;j<3;j++)dot(78-j*7,44+j*4,3,s.trim)
  }
  if(i===7)for(let j=0;j<3;j++)path('M'+(24+j*12)+' '+(61-j*6)+'l4 -24 7 18Z',s.bright,ink,2)
 },d,1);
 path('M-68 -31Q-39 -92 0 -78Q39 -92 68 -31L27 -48 0 -30 -27 -48Z',vgrad(-82,53,[s.bright,s.mid,s.low]),ink,3);
 dot(0,-57,19,s.low,s.trim,3);
 at(0,-57,0,()=>path(fabMarks[i],null,s.bright,4))
}
function fabricatedChest(s){
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M15 -14L45 -31 43 -10 24 14Z',vgrad(-32,47,s.metal),ink,2);
  line(28,1,39,-17,s.trim,3)
 },d,1);
 dot(0,3,21,s.low,s.trim,3);at(0,3,0,()=>path(fabMarks[s.fabric],null,s.bright,4))
}
