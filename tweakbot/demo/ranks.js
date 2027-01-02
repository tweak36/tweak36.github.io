'use strict';
// Only positive score awards advance the track. HUD repaints, reset, undo and
// navigation never replay a previous score. The original game stored one best.
const ranks=[
 {at:2000000,title:'Bronze Antenna',kind:'cap',key:'bronze',color:'#ffad72'},
 {at:5000000,title:'Electric Eyes',kind:'eyes',key:'electric',color:'#60faff'},
 {at:10000000,title:'Golden Armor',kind:'suit',key:7,color:'#ffda55'},
 {at:20000000,title:'Flaming Trail',kind:'trail',key:'fire',color:'#ff8053'},
 {at:35000000,title:'Fossil Crown',kind:'cap',key:'fossil',color:'#aaff91'},
 {at:60000000,title:'Legendary Tweak Bot',kind:'suit',key:8,color:'#e6a5ff'}
];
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
 lifetime=banked=saved??(Number.isSafeInteger(best)&&best>0?best:0);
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
 $('rankLevel').textContent='R'+i;
 $('score').setAttribute('aria-label','Score '+score+'. Lifetime Destruction Rank '+i+'. Open rewards.')
}
function earnRank(n){
 if(!rankLoaded||!Number.isSafeInteger(n)||n<=0)return;
 const before=rankIndex();
 lifetime=Math.min(Number.MAX_SAFE_INTEGER,lifetime+n);
 const after=rankIndex();
 if(after>before){
  flushRank();
  for(let i=before;i<after;i++)notices.push({rank:ranks[i],number:i+1});
  if(!noticeActive)showDiscovery()
 }else if(!rankTimer)rankTimer=setTimeout(flushRank,1200);
 paintRank()
}
function initRank(){
 loadRank();paintRank();
 window.addEventListener('pagehide',flushRank);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flushRank()});
 window.addEventListener('storage',event=>{
  if(event.key!==prefix+rankKey)return;
  const saved=readRank();
  if(saved<=banked)return;
  lifetime=Math.min(Number.MAX_SAFE_INTEGER,saved+(lifetime-banked));banked=saved;
  paintRank();
  if(choosing&&benchPage==='rank')showRanks();
  if(choosing&&benchPage==='look')previewLook()
 })
}
function lockedRank(look){
 return ranks.find(r=>look[r.kind]===r.key&&lifetime<r.at)
}
function prizeIcon(el,r){
 if(r.kind==='suit')return portraitBot(el,{suit:r.key,cap:'orb',eyes:'classic'},1,true);
 iconKit(el,()=>{
  if(r.kind==='eyes')for(const side of [-1,1])customPupil('electric',side*20,0,0);
  else if(r.kind==='trail')at(0,0,.72,fireDrop,1.08);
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
 $('rankNext').textContent=next?num(next.at-lifetime)+' to '+next.title:'All six rewards unlocked!';
 $('progressFill').style.width=rankPercent()+'%';
 $('runStats').textContent='This run '+num(score)+'   •   Best '+num(best);
 $('rankSave').textContent=saveFailed?'Storage unavailable. Progress may only last this visit.':'Saved in this browser on this device. Points are never spent.';
 const list=$('rankList');list.replaceChildren();
 ranks.forEach((r,j)=>{
  const b=document.createElement('button'),open=j<i,on=open&&equipped[r.kind]===r.key;
  b.className='rankItem'+(open?' earned':j===i?' upcoming':'');
  b.style.setProperty('--accent',r.color);
  b.innerHTML='<canvas width="180" height="180" aria-hidden="true"></canvas><span><small>RANK '+(j+1)+' · '+compactNumber(r.at)+'</small><b>'+r.title+'</b><em>'+(open?(on?'Equipped ✓':'Unlocked · Try on'):'Preview ›')+'</em></span>';
  b.onclick=()=>{
   benchTab('look');sample[r.kind]=r.key;previewLook()
  };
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
 const myth=s.id==='legend',gold=suits[7].metal;
 for(let d of [-1,1])at(0,0,0,()=>{
  if(myth){
   path('M44 -46L93 -82 83 -36 97 -46 80 -8 71 -3Z',vgrad(-77,75,gold),ink,3);
   path('M55 -44L86 -68 65 -26Z','#a9fff8',ink,2)
  }
  path('M48 -36L71 -53 81 4 62 38 46 46 61 11Z',vgrad(-49,91,myth?s.metal:gold),ink,3);
  path('M70 -26L75 5 64 20',null,myth?'#56ffff':'#fff6c1',4);
  path('M57 35L33 57 24 47 43 38Z',myth?'#80ffff':'#fff3a4',ink,2)
 },d,1);
 path('M-67 -42Q-50 -73 0 -81Q50 -73 67 -42L41 -48 0 -30 -41 -48Z',vgrad(-82,50,gold),ink,3);
 path('M-29 -64L0 -89 29 -64 0 -32Z',vgrad(-90,57,myth?s.metal:dark),ink,3);
 path('M0 -80L14 -62 0 -43 -14 -62Z',vgrad(-81,40,myth?['#eafffd','#05ffff','#3037ed']:['#fffad0','#ff7600','#bc1116']),ink,2);
 path('M0 -79L-13 -62H0Z','#ffffffad');
 if(myth)path('M-60 -38Q-38 -51 0 -28Q38 -51 60 -38',null,'#b4ffff',3)
}
function trophyChest(s){
 const myth=s.id==='legend';
 for(let d of [-1,1])at(0,0,0,()=>{
  path('M14 -16L44 -34 45 -13 22 12Z',vgrad(-36,47,suits[7].metal),ink,2);
  path('M36 8L30 27 17 34 26 16Z',myth?'#00ffff':'#8b3b0c',ink,2)
 },d,1);
 dot(0,4,20,rad(-4,1,23,'#462479',ink),s.bright,2);
 star(0,4,17,myth?'#60ffff':'#ffdf41');
 dot(0,4,4,'white')
}
function fireDrop(){
 path('M-24 -17Q-18 -10 -15 -11Q-18 -27 -5 -43Q-2 -20 15 -12L21 -23C52 41 -28 46 -24 -17Z',vgrad(-40,73,['#fd1846','#ff5500','#ffbe13']),ink,2);
 path('M-11 -6L-3 2 2 -19Q28 19 2 23Q-14 24 -11 -6Z','#ffef50');
 oval(2,14,6,8,'#ffffdc')
}
let emberBody,embers=[];
function flameRibbon(){
 if(lessMotion?.matches||activeLook().trail!=='fire'){embers.length=0;return}
 if(emberBody!==chest){emberBody=chest;embers.length=0}
 const p=pos(chest),prev=embers.at(-1);
 if(!prev||time-prev.t>.018)embers.push({...p,t:time});
 while(embers.length>24||time-embers[0].t>.45)embers.shift();
 for(let i=1;i<embers.length;i++){
  const a=embers[i-1],b=embers[i],u=1-(time-a.t)/.45;
  const d=dist(a,b);
  if(d>170||d<.85)continue;
  const angle=Math.atan2(b.x-a.x,a.y-b.y)+Math.PI;
  at(a.x,a.y,angle,()=>{
   c.globalAlpha=u*.92;
   line(0,0,0,d,'#ff5217',26);
   line(0,0,0,d,'#ffdb37',12);
   sprite('emberDrop',80,96,fireDrop)
  },Math.sqrt(u)*(1.02+.14*Math.sin(i)));
  if(i%2===0)dot(a.x+36*Math.cos(13*a.t),a.y-72*(1-u),u*6,'#ffe46d','#ff7314',2)
 }
}
function flamePreview(t){
 for(let i=0;i<8;i++){
  const u=(t*1.25+i/8)%1;
  at(-57-u*45,-60-u*128,-.4+u*.52,()=>{c.globalAlpha=1-u;sprite('emberDrop',80,96,fireDrop)},1.05-u*.72)
 }
}
