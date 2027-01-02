'use strict';
// Only positive score awards advance the track. HUD repaints, reset, undo and
// navigation never replay a previous score. The original game stored one best.
const ranks=[
 {at:2000000,title:'Bronze Antenna',kind:'cap',key:'bronze',color:'#ffad72'},
 {at:5000000,title:'Electric Eyes',kind:'eyes',key:'electric',color:'#60faff'},
 {at:10000000,title:'Golden Armor',kind:'suit',key:7,color:'#ffda55'},
 ...[.25,.75,1.5,3,4,6,8,12,16,20,25,30,40,48,55].map((n,i)=>({at:n*1e6,title:'Ephemera choice '+(i+1),kind:'plan',key:i,color:'#80edff'})),
 {at:35000000,title:'Fossil Crown',kind:'cap',key:'fossil',color:'#aaff91'},
 {at:60000000,title:'Legendary Tweak Bot',kind:'suit',key:8,color:'#e6a5ff'}
].sort((a,b)=>a.at-b.at);
const rankKey='destruction.v1';
let lifetime=0,banked=0,rankTimer=null,rankLoaded=false;
const rankIndex=()=>ranks.filter(r=>lifetime>=r.at).length;
const compactNumber=n=>n<1000000?n.toLocaleString('en-US'):
 n>=1e9?Math.floor(n/1e7)/100+'B':Math.floor(n/1e4)/100+'M';
function readRank(){
 const n=benchRead(rankKey);
 return Number.isSafeInteger(n)&&n>=0?n:null
}
function loadRank(){
 if(rankLoaded)return;
 const saved=readRank();
 const prior=Number.isSafeInteger(best)&&best>0?best:0;
 lifetime=banked=Math.max(saved??prior,typeof rewardPreview!=='undefined'&&rewardPreview?ranks.at(-1).at:0);
 rankLoaded=true;
 if(saved===null)benchSave(rankKey,lifetime)
}
function flushRank(){
 clearTimeout(rankTimer);rankTimer=null;
 if(!rankLoaded||banked===lifetime)return;
 // Merge the uncommitted delta when returning from another open game tab.
 lifetime=Math.min(Number.MAX_SAFE_INTEGER,Math.max(readRank()||0,banked)+(lifetime-banked));
 benchSave(rankKey,lifetime);banked=lifetime;
 paintRank()
}
function rankPercent(){
 const i=rankIndex(),start=i?ranks[i-1].at:0;
 return i===ranks.length?100:100*(lifetime-start)/(ranks[i].at-start)
}
function paintRank(){
 const i=rankIndex();
 $('rankFill').style.width=rankPercent()+'%';
 $('rankLevel').textContent=typeof rewardPreview!=='undefined'&&rewardPreview?'TEST':'R'+i;
 $('score').setAttribute('aria-label','Score '+score+'. Lifetime Destruction Rank '+i+'. Open rewards.')
}
function earnRank(n){
 if(!rankLoaded||!Number.isSafeInteger(n)||n<=0)return;
 const previous=lifetime;
 const before=rankIndex();
 lifetime=Math.min(Number.MAX_SAFE_INTEGER,lifetime+n);
 const after=rankIndex();
 if(after>before){
  flushRank();
  if(typeof fabLinks==='function')fabLinks();
  for(let i=before;i<after;i++)notices.push({rank:ranks[i],number:i+1});
  if(!noticeActive)showDiscovery()
 }else{
  if(!rankTimer)rankTimer=setTimeout(flushRank,1200);
  if(typeof fabLinks==='function'&&Math.floor(previous/pointsPerScrap)!==Math.floor(lifetime/pointsPerScrap))fabLinks()
 }
 paintRank()
}
function initRank(){
 loadRank();loadFabricator();paintRank();
 if(rewardPreview||scrapPreview){
  document.title=(rewardPreview?'Rewards':'Scrap')+' test • Tweak Bot';
  document.body.classList.add('rewardPreview');
  $('identity').querySelector('small').textContent='Test mode';
 }
 window.addEventListener('pagehide',flushRank);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flushRank()});
 window.addEventListener('storage',event=>{
  if(event.key===prefix+fabKey||event.key?.startsWith(prefix+'experiments.v1.')){
   fabSync();if(choosing&&benchPage==='fab')showFab();
   fabLinks();
   if(choosing&&benchPage==='look')previewLook();
   if(choosing&&benchPage==='rank')showRanks();
   return
  }
  if(event.key!==prefix+rankKey)return;
  const saved=readRank();
  if(saved<=banked)return;
  lifetime=Math.min(Number.MAX_SAFE_INTEGER,saved+(lifetime-banked));banked=saved;
  fabLinks();
  paintRank();
  if(choosing&&benchPage==='rank')showRanks();
  if(choosing&&benchPage==='fab')showFab();
  if(choosing&&benchPage==='look')previewLook()
 })
}
function wearsPrize(look,r){
 return r.kind!=='plan'&&look[r.kind]===r.key
}
function lockedRank(look){
 return ranks.find(r=>lifetime<r.at&&wearsPrize(look,r))
}
function prizeIcon(el,r){
 if(r.kind==='suit')return portraitBot(el,{suit:r.key,cap:'orb',eyes:'classic'},1,true);
 iconKit(el,()=>{
  if(r.kind==='eyes')for(const side of [-1,1])customPupil('electric',side*20,0,0);
  else if(r.kind==='plan'){
   rect(-28,-35,56,70,6,'#09559a','#89ffff',3);
   for(let n=-20;n<=20;n+=10){line(n,-32,n,32,'#86eaff55',1);line(-25,n,25,n,'#86eaff55',1)}
   at(0,0,-.45,()=>{oval(0,0,21,10,null,'#fff',3);dot(18,5,5,'#ffce42')});
   star(0,-1,9,'#7effff')
  }
  else at(0,92,0,()=>topper(r.key,0),.94)
 })
}
function rankNotice(el,r,i){
 el.innerHTML='<canvas width="180" height="180"></canvas><span><small>RANK '+i+' UNLOCKED</small>'+r.title+'</span>';
 prizeIcon(el.firstElementChild,r);
 chirp(560,1120,.22,.06,'triangle');chirp(990,1580,.23,.04,'triangle',.13)
}
function showRanks(){
 flushRank();
 const i=rankIndex(),next=ranks[i],num=n=>n.toLocaleString('en-US');
 $('rankScore').textContent=num(lifetime);
 $('rankBadge').textContent=i;
 $('rankNext').textContent=next?num(next.at-lifetime)+' to '+next.title:'All 20 ranks reached!';
 $('progressFill').style.width=rankPercent()+'%';
 $('runStats').textContent='This run '+num(score)+'   •   Best '+num(best);
 $('rankSave').textContent=rewardPreview||scrapPreview?'Test mode • Separate score and outfit. Your regular save is untouched.':saveFailed?'Storage unavailable. Progress may only last this visit.':'Saved in this browser on this device. Points are never spent.';
 fabLinks();
 const list=$('rankList');list.replaceChildren();
 ranks.forEach((r,j)=>{
  const b=document.createElement('button'),open=j<i,on=open&&wearsPrize(equipped,r);
  b.className='rankItem'+(open?' earned':j===i?' upcoming':'');
  b.style.setProperty('--accent',r.color);
  b.innerHTML='<canvas width="180" height="180" aria-hidden="true"></canvas><span><small>RANK '+(j+1)+' · '+compactNumber(r.at)+'</small><b>'+r.title+'</b><em>'+(open?(on?'Equipped ✓':'Unlocked · Try on'):'Preview ›')+'</em></span>';
  b.onclick=()=>{
   benchTab('look');selectKit(r.kind);if(!wearsPrize(sample,r))sample[r.kind]=r.key;previewLook()
  };
  if(r.kind==='plan'){
   const claimed=rewardPreview||fabSave.legacy||r.key<fabSave.effects.length;
   b.querySelector('em').textContent=claimed?'Collected ✓':open?'Choose effect ›':'Preview choices ›';
   b.onclick=()=>openFab('trail')
  }
  list.appendChild(b);prizeIcon(b.firstElementChild,r)
 })
}

// Painted pieces share the articulated Tweak Bot rig and the workshop preview.
function bronzeAntenna(t){
 at(0,-72,.1*Math.sin(3*t),()=>{
  metal(-5,-29,10,32,steel,3);
  for(let j=0;j<3;j++)metal(-10,-9-6*j,20,7,copper,3);
  dot(0,-31,16,rad(-5,-37,25,'#fffccd','#ffa260','#c05c23','#702115'),ink,3);
  dot(0,-31,10,'#64291c','#ffddb1',2);
  path('M1 -39L-6 -30H-1L-3 -23L6 -33H2L5 -39Z','#ffe68c')
 })
}
const copper=['#6d220e','#e6753a','#ffefba','#ffaa68','#b84b29','#592115'];
function fossilTop(){
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M17 -82Q38 -91 44 -114Q50 -84 30 -72Z',vgrad(-115,45,['#fffadc','#e8c583','#b37242']),ink,3);
  path('M13 -87L23 -113L32 -86Z','#fff3c3',ink,2)
 },d,1);
 path('M-31 -77L-31 -91Q-3 -99 31 -91L31 -77Q0 -69 -31 -77Z',vgrad(-96,23,['#ddff80','#18997b','#0a4b40']),ink,3);
 path('M-14 -88Q-24 -109 0 -112Q24 -109 14 -88L10 -84V-78H-10V-84Z',vgrad(-110,32,['#ffffec','#ffdd95','#a35b38']),ink,2);
 for(let d of [-1,1]){dot(7*d,-96,5,ink);dot(7*d,-96,2,'#7aff75');dot(24*d,-84,3,'#fff57c')}
 path('M-3 -79V-85M3 -79V-85',null,ink,2)
}
function trophyArmor(s){
 const gold=suits[7].metal;
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M48 -36L71 -53 81 4 62 38 46 46 61 11Z',vgrad(-49,91,gold),ink,3);
  path('M70 -26L75 5 64 20',null,'#fff6c1',4);
  path('M57 35L33 57 24 47 43 38Z','#fff3a4',ink,2)
 },d,1);
 path('M-67 -42Q-50 -73 0 -81Q50 -73 67 -42L41 -48 0 -30 -41 -48Z',vgrad(-82,50,gold),ink,3);
 path('M-29 -64L0 -89 29 -64 0 -32Z',vgrad(-90,57,dark),ink,3);
 path('M0 -80L14 -62 0 -43 -14 -62Z',vgrad(-81,40,['#fffad0','#ff7600','#bc1116']),ink,2);
 path('M0 -79L-13 -62H0Z','#ffffffad');
}
function trophyChest(s){
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M14 -16L44 -34 45 -13 22 12Z',vgrad(-36,47,suits[7].metal),ink,2);
  path('M36 8L30 27 17 34 26 16Z','#8b3b0c',ink,2)
 },d,1);
 dot(0,4,20,rad(-4,1,23,'#462479',ink),s.bright,2);
 star(0,4,17,'#ffdf41');
 dot(0,4,4,'white')
}
