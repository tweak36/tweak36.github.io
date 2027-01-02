'use strict';
// IDs are permanent. Badges and their clues can move around without losing credit.
const experiments=[
 {id:'circuit',room:0,name:'Short Circuit',hint:'Send a spark through escaping steam.',how:'Break the vent, then tap the lightning button.',color:'#20f8ff',
  art:'<path fill="#1496bc" d="M15 33h18v9H15zm42 15h18v9H57z"/><path fill="#d6fcff" d="M19 28h10v19H19zm42 15h10v19H61z"/><path fill="#ffbf0d" d="M46 13h17L48 38l14-2-30 41 7-28-13 2z"/><path fill="#fff8a7" stroke="none" d="M48 17h8L36 42z"/>'},
 {id:'forge',room:1,name:'Solar Forge',hint:'Heat up a spinning cutter.',how:'Tap the hanging saw and Erupt within 3 seconds.',color:'#ff8c31',
  art:'<path fill="#ff6226" d="M45 10l7 13 16-6-2 16 14 6-12 12 7 14-18-1-5 15-12-12-14 7 1-17-16-6 13-12-6-15 17 2z"/><circle cx="45" cy="45" r="22" fill="#ffb411"/><circle cx="45" cy="45" r="13" fill="#fff8b4"/><path stroke="white" d="M34 33l6-4"/>'},
 {id:'cool',room:1,name:'Lava Emergency',hint:'Can you wake the sprinklers?',how:'Break the left pipe and watch the sprinklers kick in.',color:'#ff5736',
  art:'<path fill="#ff5713" d="M23 53Q21 42 31 33l2 9Q47 31 42 15q21 11 15 30l9-9Q80 69 46 73 24 72 23 53Z"/><path fill="#ffdf35" stroke="none" d="M35 59l6-11 1 9 9-19q14 29-6 31z"/><path fill="#69f5ff" d="M22 15q-14 20 0 19 12 0 0-19zm45 0q-12 16 0 17 12-1 0-17z"/>'},
 {id:'freeze',room:2,name:'Deep Freeze',hint:'Shatter something while it’s frozen.',how:'Tap the snowflake on the right, then Snowball right away.',color:'#77d9ff',
  art:'<g fill="#8cecfe"><path d="M45 10l8 11-4 15 12-10 14 2-5 12-16 5 16 4 6 13-14 2-13-11 4 16-8 11-8-11 4-16-13 11-15-2 6-13 16-4-15-5-6-12 15-2 12 10-4-15Z"/><path fill="#fff" d="M45 30l12 15-12 15-12-15Z"/></g>'},
 {id:'orbit',room:3,name:'Spacewalk',hint:'Look for a weak spot in the middle of the window.',how:'Tap the same spot in the center glass until it breaks.',color:'#d89aff',
  art:'<circle cx="45" cy="45" r="23" fill="#a15afa"/><path stroke="#ebaaff" fill="none" d="M29 40q6-11 17-11"/><path fill="#fdd87b" d="M22 44C-21 97 120 29 65 32c21 3-60 43-43 12Z"/><path fill="#fff" d="M60 11l4 10 11 4-11 3-4 10-4-10-10-3 10-4Z"/>'},
 {id:'kraken',room:4,name:'Kraken Wake',hint:'What can hear a bubble underwater?',how:'Tap Bubble and Sonar within 3 seconds.',color:'#36ecc4',
  art:'<path fill="#da49b5" d="M24 43Q17 9 46 15 72 14 65 45q7 14 11 0 9 26-18 15 5 22-12 9-17 12-13-10Q9 72 12 45q7 14 12-2Z"/><path fill="none" stroke="#ff9ae6" d="M30 31q3-11 15-10"/><path fill="#ffe265" d="M26 37l15 5q-13 12-15-5zm37 0-15 5q13 12 15-5Z"/><path d="M46 57v10m-14-8 2-5m25 6-3-5"/>'},
 {id:'tide',room:4,name:'Reef Rush',hint:'How high can the water reach?',how:'Tap one clear spot on the glass until water rushes in.',color:'#32bfff',
  art:'<path fill="#0783fb" d="M10 56Q23 57 32 32C45 4 75 16 75 40 52 26 51 64 75 56Q51 88 10 56Z"/><path fill="#83faff" d="M12 55C36 51 24 22 52 17Q73 15 75 40L64 35l-2 8-9-4-7 8-3-10Q32 58 12 55Z"/><circle cx="22" cy="29" r="5" fill="#bcfbff"/><path d="M26 60q13 3 21-5" stroke="white"/>'},
 {id:'storm',room:5,name:'Thunder Loop',hint:'Put lightning inside a twister.',how:'Tap Twister and Bolt within 3 seconds.',color:'#ffe041',
  art:'<path fill="#b58cff" d="M12 28Q9 11 58 18q34 5 9 16-53 11-55-6zm8 15q25 4 47-4-3 17-35 14zm12 15 25-2-15 19Z"/><path fill="#ffe435" d="M54 14h15L52 36l12-2-29 34 7-23-12 1Z"/><path d="M21 26l12-2" stroke="white"/>'},
 {id:'midnight',room:6,name:'Midnight Guest',hint:'What happens when the clock strikes twelve?',how:'Tap the clock on the right three times to strike midnight.',color:'#8bffdf',
  art:'<path fill="#72fdd0" d="M17 68V41a28 28 0 0 1 56 0v30L60 62 49 74 36 63 24 73z"/><ellipse cx="35" cy="38" rx="5" ry="8"/><ellipse cx="55" cy="38" rx="5" ry="8"/><path d="M36 51q10 14 19 0z" fill="#582594"/>'},
 {id:'coven',room:6,name:'Bat Ballet',hint:'Enchant the bats before they fly away.',how:'Tap Bats, then Hex within three seconds.',color:'#dd92ff',
  art:'<path fill="#b567fa" d="M35 40Q17 19 8 28l4 28q10-8 16 6l17 9 17-9q6-14 16-6l4-28Q73 19 55 40l2-18-12 10-12-10Z"/><path d="M34 45l7 3m8 0 7-3" stroke="#b1ffce" stroke-width="5"/>'},
 {id:'rex',room:7,name:'Rex Rescue',hint:'Something heard you knock on the window.',how:'Tap the green claw button three times or break the middle glass.',color:'#c0ff56',
  art:'<path fill="#67d349" d="M13 61V28L24 12l15 6 9-5 10 13h13l10 11-4 14H48l20 9-8 12H29Z"/><path fill="#fff4be" d="M49 51l6 9 4-9 7 7 3-7 5 6 2-8"/><circle cx="36" cy="33" r="9" fill="#ffb735"/><circle cx="39" cy="33" r="5"/><path d="M65 36h2"/>'},
 {id:'herd',room:7,name:'Tiny Stampede',hint:'Shake the nest just after you launch an egg.',how:'Tap Hatch, then Quake within three seconds.',color:'#ffb13b',
  art:'<path fill="#ff8720" d="M22 61Q6 16 34 22L45 10l12 12Q85 16 67 60Z"/><path fill="#fff8b1" d="M24 49L11 28 36 45M66 49l13-21-25 17"/><path fill="#7bde47" d="M24 49Q43 18 66 49V66Q47 84 24 66Z"/><circle cx="35" cy="51" r="5"/><circle cx="55" cy="51" r="5"/><path fill="#fff" d="M40 63l5-11 5 11z"/>'}
];
function badge(e,earned){
 // The silver version is a blueprint. Full color and a gold bezel signal completion.
 return '<svg class="medal'+(earned?' earned':'')+'" viewBox="0 0 90 90" aria-hidden="true">'+
 '<path fill="'+(earned?'#f59319':'#486485')+'" stroke="#040f20" stroke-width="3" d="M25 4h40l21 22v38L65 86H25L4 64V26Z"/>'+
 '<path fill="none" stroke="'+(earned?'#fff194':'#91afcd')+'" stroke-width="3" d="M7 54V27L26 7h38l19 20v14"/>'+
 '<circle cx="45" cy="45" r="35" fill="#091b39" stroke="#061020" stroke-width="3"/><circle cx="45" cy="45" r="32" fill="'+e.color+'" fill-opacity=".16" stroke="'+e.color+'" stroke-width="2"/>'+
 '<g stroke="#0c1232" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+e.art+'</g></svg>'
}
const stamps=new Set(),notices=[];
let noticeActive=false,logKey,saveFailed=false;
function loadStamps(){
 logKey=prefix+'experiments.v1.';
 try{for(const e of experiments)if(localStorage.getItem(logKey+e.id)==='1')stamps.add(e.id)}
 catch{saveFailed=true}
}
function stamp(id){
 const e=experiments.find(x=>x.id===id);
 if(!e||stamps.has(id))return false;
 stamps.add(id);
 try{localStorage.setItem(logKey+id,'1')}catch{saveFailed=true}
 return true
}
function updateProgress(){
 const count=stamps.size+'/'+experiments.length;
 $('tally').textContent=count;
 $('logCount').textContent=count;
 $('logNote').textContent=saveFailed?'Storage unavailable • This visit only':stamps.size===experiments.length?'All found! Tap a badge to see how you did it.':'Tap a badge for a clue. Earn the gold rim by experimenting.';
 $('meter').style.width=100*stamps.size/experiments.length+'%';
 if(typeof zones==='undefined')return;
 zones.forEach(({card:el},i)=>{
  if(!el)return;
  const room=experiments.filter(e=>e.room===i);
  el.querySelector('.stars').textContent=room.map(e=>stamps.has(e.id)?'★':'☆').join('');
 })
}
function showDiscovery(){
 if(!notices.length){noticeActive=false;return}
 noticeActive=true;
 const {e,first,count,daily,rank,number,blueprint}=notices.shift(),el=$('message');
 clearTimeout(messageTimer);
 if(rank)rankNotice(el,rank,number);
 else el.innerHTML=badge(e,true)+'<span><small>'+(daily?'DAILY COMPLETE':first?(blueprint?'BOT BLUEPRINT +50 SCRAP':'NEW FIND +50 SCRAP'):'REPLAY')+'</small>'+(daily||e.name)+'</span>';
 el.classList.add('show','prize');
 if(e?.id==='herd')el.classList.add('aboveHerd');
 messageTimer=setTimeout(()=>{
  el.classList.remove('show','prize','aboveHerd');el.textContent='';showDiscovery()
 },rank||first?2600:1450)
}
function logEvent(id){
 const first=stamp(id);
 if(first&&typeof fabLinks==='function')fabLinks();
 updateProgress();
 const e=experiments.find(x=>x.id===id);
 const blueprint=first&&!experiments.some(x=>x.room===e.room&&x.id!==id&&stamps.has(x.id));
 notices.push({e,first,count:stamps.size,blueprint});
 if(typeof dailyEvent==='function')dailyEvent('find',id);
 if(!noticeActive)showDiscovery()
}
function showExperiments(open){
 $('roomList').hidden=open;$('journal').hidden=!open;
 $('logTab').setAttribute('aria-pressed',String(open));$('roomTab').setAttribute('aria-pressed',String(!open));
 $('chooser').scrollTop=0;
 if(!open)return;
 const list=$('badges');list.replaceChildren();
 for(const e of experiments){
  const has=stamps.has(e.id),b=document.createElement('button');
  b.className='entry';b.style.setProperty('--glow',e.color);
  b.innerHTML=badge(e,has)+'<span><small>'+zones[e.room].name+'</small><b>'+(has?e.name:'Mystery')+'</b><em>'+(has?'★ Found':'See clue')+'</em></span>';
  b.onclick=()=>{
   for(const el of list.children)el.setAttribute('aria-pressed',String(el===b));
   $('clue').textContent=has?e.how:e.hint;
   $('goRoom').textContent=zone===e.room?'Resume':'Visit '+zones[e.room].name;
   $('goRoom').onclick=()=>chooseScene(e.room);
   $('goRoom').hidden=false;
   $('clueBox').scrollIntoView({block:'nearest'})
  };
  list.appendChild(b)
 }
 $('clue').textContent=stamps.size===experiments.length?'Workshop complete! Which experiment will you repeat?':'Find every reaction across all eight rooms.';$('goRoom').hidden=true
}
