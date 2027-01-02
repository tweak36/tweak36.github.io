'use strict';
const eyesList={classic:'Classic',heart:'Heart',pixel:'Pixel',star:'Star',electric:'Electric',moon:'Moon',lens:'Lens'};
const caps={orb:['Beacon'],star:['Star',1],halo:['Halo',0,1],prop:['Propeller',0,3],crown:['Crown',8],bronze:['Bronze'],fossil:['Fossil'],sprout:['Sprout'],viking:['Viking'],tophat:['Dapper']};
// Preview the room suit without changing a saved outfit.
let previewSuit=false;
function activeLook(){return previewSuit?{...equipped,suit:suits.findIndex(s=>s.id===previewSuit)}:equipped}
let equipped={suit:0,cap:'orb',eyes:'classic',trail:'off'},sample,benchPage='room',lastPaint=-100,lastCheck=-1000;
let dayBook={day:null,tools:[],finds:[],wins:[]};
function benchRead(name){
 try{return JSON.parse(localStorage.getItem(prefix+name))}catch{return null}
}
function benchSave(name,data){
 try{localStorage.setItem(prefix+name,JSON.stringify(data))}catch{saveFailed=true}
}
function dayNumber(date=new Date()){
 // Local calendar day. Avoid 23/25-hour days when clocks change.
 return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
}
function dailyPlan(n){
 // Preserve today’s assignments on devices that already started their set before this update.
 const pool=n===dayBook.legacyDay?experiments.slice(0,dayBook.legacyCount||8):experiments;
 const a=pool[n%pool.length],candidates=pool.filter(e=>e.room!==a.room);
 const b=candidates[(Math.floor(n/pool.length)+n*3)%candidates.length];
 return [a,b]
}
function rollDay(n=dayNumber()){
 if(dayBook.day===n)return false;
 dayBook={day:n,tools:[],finds:[],wins:dayBook.wins};
 return true
}
function doneToday(){
 return Number(dayBook.tools.length>=4)+dayBook.finds.length
}
function refreshCounter(){
 const count=doneToday();
 $('dailyCount').textContent=count+'/3';
 $('botProgress').textContent=count===3?'Daily ✓':'Daily '+count+'/3';
 $('myBot').classList.toggle('complete',count===3)
}
function dailyEvent(type,id){
 const rotated=rollDay();
 const tool=type==='tool',items=tool?dayBook.tools:dayBook.finds;
 if((tool?items.length>=4||!Object.hasOwn(toolByKey,id):!dailyPlan(dayBook.day).some(e=>e.id===id))||items.includes(id)){
  if(rotated)refreshCounter();
  return
 }
 items.push(id);
 if(doneToday()===3&&!dayBook.wins.includes(dayBook.day)){
  dayBook.wins.push(dayBook.day);
  const e=dailyPlan(dayBook.day)[1];
  notices.push({e,first:true,daily:dayBook.wins.length===1?'Halo unlocked!':dayBook.wins.length===3?'Propeller unlocked!':'Day '+dayBook.wins.length+' cleared!'});
  if(!noticeActive)showDiscovery()
 }else if(tool&&items.length===4)msg('Tool sampler complete!  •  '+doneToday()+'/3');
 benchSave('daily.v1',{...dayBook,edition:3});refreshCounter()
}
function capLock(id){
 if(typeof rewardPreview!=='undefined'&&rewardPreview)return '';
 const [,finds,days]=caps[id];
 if(finds>stamps.size)return 'Find '+finds+(finds===1?' experiment':' experiments')+'  ·  '+stamps.size+'/'+finds;
 if(days>dayBook.wins.length)return 'Finish '+days+(days===1?' daily set':' daily sets')+'  ·  '+dayBook.wins.length+'/'+days;
 return ''
}
function loadBench(){
 const saved=benchRead('daily.v1');
 if(Array.isArray(saved?.wins)){
  dayBook.wins=[...new Set(saved.wins.filter(Number.isInteger))];
  if(saved.day===dayNumber()&&Array.isArray(saved.tools)&&Array.isArray(saved.finds)){
   dayBook.day=saved.day;
   if(saved.edition!==3||saved.legacyDay===saved.day){
    dayBook.legacyDay=saved.day;
    dayBook.legacyCount=saved.edition===2&&saved.legacyDay!==saved.day||saved.legacyCount===10?10:8
   }
   dayBook.tools=[...new Set(saved.tools.filter(k=>Object.hasOwn(toolByKey,k)))].slice(0,4);
   dayBook.finds=dailyPlan(saved.day).filter(e=>saved.finds.includes(e.id)).map(e=>e.id)
  }
 }
 rollDay();refreshCounter();
 const look=benchRead('look.v1');
 if(!look&&typeof rewardPreview!=='undefined'&&rewardPreview){
  equipped={suit:8,cap:'fossil',eyes:'electric',trail:'solar'}
 }
 if(look){
  if(look.trail==='fire')equipped.trail='orbit';
  else if(typeof ephemeras!=='undefined'&&Object.hasOwn(ephemeras,look.trail))equipped.trail=look.trail;
  if(Number.isInteger(look.suit)&&suits[look.suit])equipped.suit=look.suit;
  if(Object.hasOwn(eyesList,look.eyes))equipped.eyes=look.eyes;
  if(Object.hasOwn(caps,look.cap)&&!capLock(look.cap))equipped.cap=look.cap;
  if(typeof ranks!=='undefined'){
   const defaults={suit:0,cap:'orb',eyes:'classic',trail:'off'};
   for(const r of ranks)if(r.at>lifetime&&wearsPrize(equipped,r))equipped[r.kind]=defaults[r.kind];
   if(typeof fabLock==='function'){
    if(fabLock({suit:equipped.suit}))equipped.suit=0;
    if(fabLock({trail:equipped.trail}))equipped.trail='off'
   }
  }
 }
}
let kitGroup='trail';
function selectKit(group){
 kitGroup=group;
 for(const k of ['trail','suit','eyes','cap']){
  $(k+'Grid').hidden=k!==group;
  $(k+'Pick').setAttribute('aria-pressed',String(k===group))
 }
 $('chooser').scrollTop=0
}
function initBench(){
 fabLinks();
 for(const k of ['trail','suit','eyes','cap'])$(k+'Pick').onclick=()=>{selectKit(k);previewLook()};
 loadBench();
 const make=(group,id,label,draw)=>{
  const button=document.createElement('button');
  button.innerHTML='<canvas width="180" height="180" aria-hidden="true"></canvas><span>'+label+'</span>';
  draw(button.firstElementChild);
  button.dataset.key=id;
  button.onclick=()=>{
   sample[group]=id;previewLook();
   wake();chirp(420,590,.075,.032,'triangle')
  };
  $(group+'Grid').appendChild(button)
 };
 suits.forEach((s,i)=>make('suit',i,s.name,el=>portraitBot(el,{suit:i,cap:'orb',eyes:'classic'},1,true)));
 for(const [key,label] of Object.entries(eyesList))make('eyes',key,label,el=>iconKit(el,()=>{
  for(const side of [-1,1])at(side*23,0,0,()=>{
   oval(0,0,22,26,vgrad(-26,52,['#fff','#dcf9ff','#a9c5e7']),ink,2);
   if(!customPupil(key,0,0,0)){dot(0,0,14,ink);dot(5,-6,4,'white')}
  })
 }));
 for(const [key,[label]] of Object.entries(caps))make('cap',key,label,el=>iconKit(el,()=>{
  if(key==='orb'){metal(-6,0,12,25,steel);dot(0,-6,21,rad(6,-15,27,'#fff','#ffbf00','#b42802'),ink,2)}
  else at(0,94,0,()=>topper(key,0),.9)
 }));
 make('trail','off','Off',el=>iconKit(el,()=>{dot(0,0,24,null,'#aecde5',6);line(-17,-17,17,17,'#aecde5',6)}));
 for(const [key,label] of Object.entries(ephemeras))make('trail',key,label,el=>iconKit(el,()=>ephemeraIcon(key)));
 $('equip').onclick=()=>{
  const plan=fabLock(sample);if(plan){openFab(plan.k,plan.id);return}
  if(lockedRank(sample)){benchTab('rank');return}
  if(capLock(sample.cap)){benchTab(caps[sample.cap][2]?'daily':'log');return}
  previewSuit=false;equipped={...sample};benchSave('look.v1',equipped);
  wake();chirp(385,990,.16,.06,'triangle');closePicker();
  msg(saveFailed?'Equipped for this visit':suits[equipped.suit].name+' equipped!')
 };
 $('reward').onclick=()=>{
  benchTab('look');selectKit('cap');sample.cap=dayBook.wins.length>=3?'prop':'halo';previewLook()
 };
 // Background tabs may miss midnight, so check again on resume and on every action.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDate()})
}
function iconKit(el,draw){
 const old=c;
 try{setup(el.getContext('2d'));c.translate(90,90);c.scale(1.9,1.9);draw()}finally{setup(old)}
}
function previewLook(){
 fabLinks();
 const plan=fabLock(sample);
 const s=suits[sample.suit],prize=lockedRank(sample),lock=plan?'Preview • Build in Fabricator':prize?'Unlock at '+compactNumber(prize.at)+' lifetime points':capLock(sample.cap);
 $('lookPanel').style.setProperty('--tint',s.light);
 $('suitName').textContent=s.name;
 const selection={suit:s.tag,trail:ephemeras[sample.trail]||'Off',eyes:eyesList[sample.eyes],cap:caps[sample.cap][0]};
 $('suitTag').textContent=selection[kitGroup];
 $('kitCount').textContent=({trail:'Ephemeras',suit:'Suits',eyes:'Eyes',cap:'Headgear'})[kitGroup]+'  •  '+($(kitGroup+'Grid').children.length-(kitGroup==='trail'?1:0));
 for(const group of ['suit','eyes','cap','trail'])for(const b of $(group+'Grid').children){
  const id=b.dataset.key,milestone=lockedRank({[group]:group==='suit'?Number(id):id});
  const pending=fabLock({[group]:group==='suit'?Number(id):id});
  const busy=!!pending||!!milestone||group==='cap'&&!!capLock(id);
  b.setAttribute('aria-pressed',String(String(sample[group])===id));
  b.classList.toggle('locked',busy);
  b.setAttribute('aria-label',b.textContent+(pending?', build in Fabricator':milestone?', locked until '+compactNumber(milestone.at)+' lifetime points':busy?', locked. '+capLock(id):''))
 }
 $('lookInfo').textContent=lock||(saveFailed?'Saved for this visit only':rewardPreview?'All rewards unlocked • Separate test save':'Free preview • Cosmetic only');
 $('equip').textContent=plan?'Fabricator ›':prize?'See Rank':lock?(caps[sample.cap][2]?'See Daily':'See Log'):Object.keys(sample).every(k=>sample[k]===equipped[k])?(rewardPreview?'Play':'Equipped  ✓'):'Equip & play';
 portraitBot($('model'),sample,performance.now()/1000)
}
function benchTab(tab){
 requestRoom++;$('statusRoom').textContent='';
 rollDay();refreshCounter();
 benchPage=tab;
 showExperiments(tab==='log');
 $('roomList').hidden=tab!=='room';
 $('lookPanel').hidden=tab!=='look';
 $('dailyPanel').hidden=tab!=='daily';
 $('rankPanel').hidden=tab!=='rank';
 $('fabPanel').hidden=tab!=='fab';
 if(tab==='fab')showFab();
 if(tab==='rank')showRanks();
 for(const k of ['room','log','look','daily','rank'])$(k+'Tab').setAttribute('aria-pressed',String(k===tab));
 if(tab==='look'){sample={...activeLook()};selectKit(kitGroup);previewLook()}
 if(tab==='daily')showDaily();
 $('chooser').scrollTop=0
}
function showDaily(){
 const count=doneToday(),wins=dayBook.wins.length;
 $('dailyTitle').textContent=count===3?'Daily set complete!':'Daily experiments';
 $('dayText').textContent=new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'})+'  •  '+wins+(wins===1?' day':' days')+' complete';
 $('prizeText').textContent=!wins?'Finish all three to unlock the Halo':wins<3?'Halo earned! Propeller '+wins+'/3 days':'Halo and Propeller earned!';
 $('daySave').textContent=saveFailed?'Storage unavailable • This visit only':'New set at local midnight • No streak required';
 const list=$('tasks');list.replaceChildren();
 const n=dayBook.tools.length;
 function task(done,room,name,note,art,info){
  const b=document.createElement('button');
  b.className='task'+(done?' done':'');
  b.innerHTML=art+'<span><small>'+info+'</small><b>'+name+'</b><em>'+note+'</em></span><strong>'+(done?'✓':'›')+'</strong>';
  b.onclick=()=>chooseScene(room);list.appendChild(b)
 }
 task(n===4,zone,'Tool sampler','Use four different tools from any rack.','<canvas width="126" height="126"></canvas>','Any room  •  '+n+'/4');
 iconKit(list.firstChild.firstChild,el=>at(0,0,.57,()=>drawItem('hammer'),.62));
 for(const e of dailyPlan(dayBook.day)){
  const done=dayBook.finds.includes(e.id);
  const needsReset=!done&&zone===e.room&&((e.id==='circuit'&&!roomFX.duct.isStatic()&&roomFX.steam<=0)||(e.id==='cool'&&!roomFX.duct.isStatic())||(['orbit','tide'].includes(e.id)&&roomFX.secret.seal));
  task(done,e.room,e.name,(needsReset?'Reset the room first. ':'')+e.how,badge(e,true),zones[e.room].name+(done?'  •  Complete':'  •  Play'))
 }
 iconKit($('prizeIcon'),()=>at(0,94,0,()=>topper(wins>=3?'prop':'halo',0)))
}
function updateDate(){
 if(!rollDay())return;
 refreshCounter();
 if(choosing&&benchPage==='daily')showDaily()
}
function benchFrame(ms){
 if(benchPage==='fab')return fabFrame(ms);

 if(benchPage==='look'&&ms-lastPaint>40&&!lessMotion?.matches){
  lastPaint=ms;portraitBot($('model'),sample,ms/1000)
 }
}
