// Timed artwork is shared by the cutscene and the six static story frames.
(() => {
'use strict';
const frames = [
  [0,1.15,'Morning in the grove','The waterfall sings. The market is open.'],
  [1.8,2.85,'Meet Zesty','A little lemon with a very big smile.'],
  [4,5.1,'A change in the wind','A violet whirlwind rolls down the valley.'],
  [5.6,6.56,'Swept away','Fruit takes flight. The waterfall falls silent.'],
  [7.85,9.24,'The last leaf','A single leaf lands on Zesty in the quiet.'],
  [10.4,12.95,'One little match','Three strawberries light the way back.'],
];
const times = [0,1.8,4,5.6,7.85,10.4,14];
const quick = [0,.8,1.7,2.5,3.4,4.6,6];
const captions = ['', 'Hi, I’m Zesty!', 'Wait…', 'Oh no!', 'My fruit stand…', 'Can you help me save the orchard?'];
const art = {};
const ready = Promise.all(Object.entries({...window.orchardSheets,faces:'./story/faces.webp'}).map(([k,url])=>
  new Promise(resolve=>{
    const img = art[k] = new Image();
    img.onload=img.onerror=resolve;
    img.src=url;
  })));
const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const noise=i=>Math.abs(sin(i*481.4+7)*143.28)%1;
const fruits=['strawberry','orange','lemon','grape','kiwi'];
const sceneAt=t=>frames.reduce((n,f,i)=>t>=f[0]?i:n,0);
function draw(canvas,t) {
  const c=canvas.getContext('2d',{alpha:false});
  const shot=sceneAt(t), wind=ramp(t,3.8,5.5)*(1-ramp(t,6.8,8.1));
  const calm=ramp(t,7.55,8.35), hope=ramp(t,10.2,11.4);
  const W=480,H=canvas.height*W/canvas.width;
  c.setTransform(canvas.width/W,0,0,canvas.width/W,0,0);
  c.fillStyle='#371a54'; c.fillRect(0,0,W,H);
  function sprite(key,x,y,w,angle=0,frame=-1) {
    const img=art[key]; if(!img?.naturalWidth || w<.1)return;
    const w0=img.naturalWidth/(frame<0?1:2), h0=img.naturalHeight/(frame<0?1:2);
    const h=w*h0/w0;
    c.save();c.translate(x,y); c.rotate(angle);
    c.drawImage(img,frame<0?0:frame%2*w0,frame<0?0:(frame>>1)*h0,w0,h0,-w/2,-h/2,w,h);
    c.restore();
  }
  function glow(x,y,r,color) {
    let g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(x,y,r){
    if (r<=0)return;
    c.fillStyle='#fffce2';c.beginPath();
    c.moveTo(x,y-r);c.quadraticCurveTo(x+1,y-1,x+r*.75,y);
    c.quadraticCurveTo(x+1,y+1,x,y+r);c.quadraticCurveTo(x-1,y+1,x-r*.75,y);
    c.quadraticCurveTo(x-1,y-1,x,y-r);c.fill();
  }
  function leaf(x,y,s,rot) {
    c.save(); c.translate(x,y);c.rotate(rot);c.scale(s,s);
    c.beginPath();c.moveTo(-16,0); c.quadraticCurveTo(-5,-17,17,-2);
    c.quadraticCurveTo(4,14,-16,0);c.fillStyle='#79b329';c.fill();
    c.strokeStyle='#446016';c.lineWidth=1.5;c.stroke();
    c.strokeStyle='#f3fd7c';c.beginPath();c.moveTo(-16,0);c.lineTo(11,-2);c.stroke();c.restore();
  }
  // Keep the central action registered. Give extra height to the sky and foreground.
  const z=1+.055*ramp(t,0,3.8)+.086*wind+.04*hope;
  const h=Math.min(H,790)*z, w=Math.max(W,h*.652), x=(W-w)/2+sin(19*t)*wind*3, y=(H-h)/2;
  const bg=art.revival;
  function valley(stage){
    if(!bg.naturalWidth)return;
    const a=stage%2*512+2,b=(stage>>1)*768+2;
    if(y<=0)c.drawImage(bg,a,b,508,764,x,y,w,h);
    else {
      const edge=h*.25+y;
      c.drawImage(bg,a,b,508,191,x,0,w,edge+.6);
      c.drawImage(bg,a,b+191,508,382,x,edge,w,h*.5+.6);
      c.drawImage(bg,a,b+573,508,191,x,H-edge,w,edge);
    }
  }
  valley(t<6.3?2:0);
  if(t<6.3){
    c.save(); c.beginPath(); c.rect(x+w*.743,y+h*.38,w*.132,h*.133); c.clip();
    for(let i=0;i<45;i++){
      const u=(noise(i+31)+t*(1.1+noise(i)))%1;
      const px=x+w*(.746+.113*noise(i+80)-.024*u),py=y+h*(.387+.132*u);
      c.fillStyle='rgba(226,255,255,'+(.48*sin(u*pi))+')'; c.fillRect(px,py,1.8,6+noise(i)*15);
    }c.restore();
    glow(262, y+.17*h,145,'#fff6a766');
  }
  const tint=wind*.62+calm*(.37-.32*hope);
  c.fillStyle='rgba(38,9,82,'+tint+')';c.fillRect(0,0,W,H);
  for(let i=0;i<27;i++){
    const px=noise(i)*500,py=H*((noise(i+32)+1-t*.035)%1);
    star(px,py,(1+4*noise(i))*Math.max(0,sin(3*t+i))*(1-wind));
  }
  if (t<5 || t>11){
    for(let i=0;i<3;i++){
      c.save(); c.translate(90+i*162+38*cos(t*1.7+i),H*(.63+i*.065)+42*sin(t*2+i*3));c.rotate(.4*sin(t+i));
      c.scale(.35+.64*Math.abs(cos(12*t+i)),1);
      for(let side of [-1,1]){
        c.fillStyle=['#ffe874','#9afeff','#ff9ed5'][i]; c.strokeStyle='#431345'; c.lineWidth=1.4;
        c.beginPath();c.ellipse(6*side,-3,4.7,8,side*.68,0,tau);
        c.ellipse(4*side,4,3.6,5,-side*.7,0,tau);c.stroke();c.fill();
      }c.restore();
    }
  }
  if (wind>0){
    // A tapered vortex with independently moving ribbons and orbiting debris.
    const x0=415-265*ramp(t,4,6.55)+545*ramp(t,6.7,8.25);
    const y0=H*.6, size=.24+.76*ramp(t,3.9,6.35);
    c.save(); c.translate(x0,y0); c.scale(size,size);c.globalAlpha=wind;
    glow(0,-152,260,'#d784ffc9');
    const ribbon=c.createLinearGradient(-112,0,165,0);
    ribbon.addColorStop(0,'#47217d');ribbon.addColorStop(.34,'#af5afa');
    ribbon.addColorStop(.53,'#ffeaff');ribbon.addColorStop(.66,'#d594ff');ribbon.addColorStop(1,'#7127bf');
    for(let i=0;i<52;i++){
      let u=(i/52+t*.6)%1,r=13+u*u*183, v=-u*321, cx=sin(6*u-4*t)*24+u*27;
      c.beginPath();
      let a=i*2.2+t*6;
      c.ellipse(cx,v,r,r*.19+.8,-.13,a,a+4.8);
      c.lineCap='round';c.lineWidth=1+noise(i)*15;
      c.strokeStyle=i%4===0?ribbon:['#6320a5db','#ae62e4d0','#cf97ffcc','#8131cde0','#fff2ffca'][i%5]; c.stroke();
    }
    for(let i=0;i<39;i++){
      const u=(noise(i)+t*.51)%1,a=t*5+i*5.3,r=36+u*225;
      let px=r*cos(a)+22,py=-317*u+r*.22*sin(a),sz=(.6+.26*sin(a)+.5*u)*sin(pi*u);
      if(i%3===0)sprite(fruits[i%5],px,py,sz*57,a);
      else if(i%3===1)leaf(px,py,sz,a);
      else {c.save();c.translate(px,py);c.rotate(a);c.fillStyle='#d68a46';c.fillRect(-20*sz,-5,42*sz,9);c.restore();}
    }c.restore();
    c.fillStyle='rgba(255,228,255,'+(.83*Math.exp(-((t-6.3)**2)/.053))+')';c.fillRect(0,0,W,H);
  }
  // Arc, landing bounce, wind drift and a single falling leaf.
  if (t>1.54){
    const arrival=ramp(t,1.54,2.15), jump=Math.max(0,1-(t-2.15)*.75);
    const dx=323+24*sin(t*2.8)*jump+wind*53-89*hope;
    const dy=H*(.63-.10*hope)+265*(1-arrival)-Math.abs(sin(6*t))*jump*55+sin(3*t)*6-wind*55;
    const scale=156+hope*52+sin(4*t)*4-wind*29;
    c.fillStyle='#491a4261';c.beginPath();c.ellipse(dx,H*.758,54,9,0,0,tau);c.fill();
    if(hope)glow(dx,dy,176*hope,'#ffe777ef');
    const pose=t<2.45?-1:t<3.84?0:t<7.87?1:t<10.45?2:3;
    sprite(pose===-1?'mascot':'faces',dx,dy,scale,.1*sin(3*t)+wind*.31*sin(t*9)-.1*calm,pose);
    if(t>=7.78 && t<11){
      let p=ramp(t,7.78,9.14);
      leaf(dx+sin(12*p)*55,dy-68-(1-p)*H*.62-110*ramp(t,10.3,11),1.35,p*7-1);
    }
  }
  if(t>11.5){
    for(let i=0;i<3;i++){
      const p=ramp(t,11.5+i*.27,11.99+i*.27), a=135+i*100,b=H*.336+(1-i)*44;
      glow(a,b,68*p+.1,'#ffdd40ee');sprite('strawberry',a,b,73*p,.11*sin(t*5+i));
      star(a+31,b-22,p*(9+sin(t*6)*4));
    }
  }
  const shade=c.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#340a464f');shade.addColorStop(.2,'#340a4600');shade.addColorStop(.69,'#340a4600');shade.addColorStop(1,'#22062a9c');
  c.fillStyle=shade;c.fillRect(0,0,W,H);
}
if (document.body.classList.contains('boards')) {
  document.body.innerHTML='<header><div><img alt="Zesty Swap" src="'+art.wordmark.src+'"><h1>Save the Orchard</h1></div><a href="story.html">Play the preview ▶</a></header><main></main>';
  ready.then(()=>frames.forEach(([start,at,title,note],i)=>{
    const f=document.createElement('figure');
    f.innerHTML='<canvas width="480" height="720" aria-label="'+title+'"></canvas><figcaption><small>0'+(i+1)+'　/　'+start.toFixed(1)+' s</small><h2>'+title+'</h2>'+note+'</figcaption>';
    document.querySelector('main').append(f);
    draw(f.querySelector('canvas'),at);
  }));
  return;
}
// Fetch the selected sound while the game bundle boots. The initial play()
// still happens inside the tap so mobile browsers can authorize playback.
const short=new URLSearchParams(location.search).get('cut')==='short';
const src='./story/'+(short?'short':'orchard')+'.wav';
function preload(){
  const audio=new Audio();
  audio.preload='auto';
  audio.src=src;
  return audio;
}
let warm=preload();
window.runOrchardStory=(el,sound,finish)=>{
  const timeline=short?quick:times, duration=timeline[6];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.innerHTML='<canvas aria-hidden="true"></canvas><div class="film-nav"><button class="audio"></button><button class="skip">Skip ›</button></div>'+
    '<div class="film-start"><img alt="Zesty Swap" src="'+art.wordmark.src+'"><h1>Save the Orchard</h1><button class="go">▶ Play story</button><small aria-live="polite"></small></div>'+
    '<div class="film-line" aria-live="polite" hidden></div><div class="film-time"></div>';
  const get=s=>el.querySelector(s), canvas=get('canvas'), line=get('.film-line'), meter=get('.film-time'), launch=get('.film-start');
  const track=warm||preload();
  warm=null;
  const go=get('.go'),audioButton=get('.audio'),note=get('small');
  let alive=true, started=false, artworkReady=false, frame=0,last=-1,previous=-1;
  let audible=sound, position=0, silentOrigin=0, lastMove=0, request=0, blocked=false;
  function controls(){
    audioButton.textContent=audible?'Sound on':'Sound off';
    audioButton.setAttribute('aria-pressed',String(audible));
    go.disabled=!artworkReady || (started && !blocked);
    go.textContent=!artworkReady?'Loading orchard…':blocked?'Retry sound':started?'Loading sound…':'▶ Play story';
    note.textContent=blocked?'Tap Sound off to continue silently.':started?'Sound off plays immediately.':duration+' seconds · Tap to advance';
  }
  function stopAudio(){
    ++request;
    track.pause();
  }
  function unavailable(){
    if(!alive || !audible || !started || document.hidden || blocked)return;
    stopAudio();
    blocked=true;
    launch.hidden=false;
    controls();
  }
  function playAudio(){
    const id=++request;
    blocked=false;
    lastMove=performance.now();
    controls();
    // Preserve the frame on retry, returning from background, or unmuting.
    if(track.error)track.load();
    try{
      if(position>0 || track.currentTime>0)track.currentTime=position;
      track.play().catch(()=>{if(id===request)unavailable();});
    }catch{unavailable();}
  }
  function resize(){
    const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);
    canvas.width=Math.min(840,Math.round(w*Math.min(2,devicePixelRatio)));
    canvas.height=Math.max(1,Math.round(canvas.width*h/w));
    last=-1;
    if(!started || !launch.hidden)draw(canvas,1.15);
  }
  function end(){
    if(!alive)return;
    clean();finish(audible);
  }
  function tick(now){
    if(!alive || document.hidden || blocked)return;
    if(audible){
      if(track.ended)return end();
      // The play promise can resolve while a device is still buffering.
      // Only advance captions and motion when the actual audio clock moves.
      if(!track.paused && !track.seeking && track.readyState>=2 && track.currentTime>position){
        position=track.currentTime;
        lastMove=now;
      }else if(now-lastMove>12000){unavailable();return;}
    }else position=Math.max(0,(now-silentOrigin)/1000);
    if(position>=duration)return end();
    if(position>0 && (!audible || lastMove===now || launch.hidden)){
      if(!launch.hidden){
        launch.hidden=true;
        get('.skip').focus({preventScroll:true});
      }
      const i=timeline.reduce((n,start,j)=>position>=start?j:n,0);
      if(previous!==i || last<0 || (!reduced && now-last>31)){
        const pos=times[i]+(times[i+1]-times[i])*(position-timeline[i])/(timeline[i+1]-timeline[i]);
        if(previous!==i){
          line.textContent=captions[i];line.hidden=!i;
          el.dataset.scene=String(i+1);
        }
        draw(canvas,reduced?frames[i][1]:pos);
        meter.style.transform='scaleX('+(reduced?(i+1)/6:position/duration)+')';
        last=now;previous=i;
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    cancelAnimationFrame(frame);
    if(audible)playAudio();
    else{
      stopAudio();blocked=false;
      silentOrigin=performance.now()-position*1000;
    }
    frame=requestAnimationFrame(tick);
  }
  function start(){
    if(!alive || !artworkReady || (started && !blocked))return;
    started=true;resume();
  }
  function advance(){
    if(!started || previous<0 || blocked || !launch.hidden)return;
    const next=timeline[previous+1];
    if(next>=duration)return end();
    if(audible){
      if(track.seeking)return;
      try{track.currentTime=next;lastMove=performance.now();}catch{unavailable();}
    }else silentOrigin=performance.now()-next*1000;
  }
  function visibility(){
    if(!started || !alive || blocked)return;
    if(document.hidden){cancelAnimationFrame(frame);stopAudio();}
    else resume();
  }
  function key(e){
    if(e.key==='Escape')end();
    else if(e.key==='ArrowRight')advance();
  }
  function clean(){
    alive=false;cancelAnimationFrame(frame);stopAudio();
    track.onerror=null;
    track.removeAttribute('src');track.load();
    window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('keydown',key);el.replaceChildren();
  }
  get('.skip').onclick=end;go.onclick=start;canvas.onclick=advance;
  audioButton.onclick=()=>{
    audible=!audible;
    if(started)resume();
    controls();
  };
  track.onerror=unavailable;
  window.addEventListener('keydown',key);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',visibility);
  controls();resize();
  ready.then(()=>{if(alive){artworkReady=true;resize();controls();}});
  return clean;
};
})();
