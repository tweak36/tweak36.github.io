// Both opening cuts have their soundtrack muxed into the video. Reduced
// motion uses the same six scene boundaries with stills and a separate WAV.
(() => {
'use strict';
const frames = [
  ['Morning in the grove','A bright morning at the fruit stand.',''],
  ['Meet Zesty','A little lemon with a very big smile.','Hi, I’m Zesty!'],
  ['A change in the wind','A violet whirlwind rolls down the valley.','Wait…'],
  ['Swept away','The wind rips the roof off the fruit stand.','Oh no!'],
  ['The last leaf','Zesty sheds a tear beside the ruined stand.','My fruit stand…'],
  ['One little match','Three strawberries light the way back.','Can you help me save the orchard?'],
];
const short=new URLSearchParams(location.search).get('cut')==='short';
const timeline=short?[0,.8,1.7,2.5,3.4,4.6,6]:[0,1.8,4,5.6,7.85,10.4,14];
const cut=short?'short':'orchard';
const still=i=>'./story/scene'+(i+1)+'.jpg';
if(document.body.classList.contains('boards')){
  document.body.innerHTML='<header><div><img alt="Zesty Swap" src="'+window.orchardSheets.wordmark+'"><h1>Save the Orchard</h1></div><a href="story.html?replay=1">Play the preview ▶</a></header><main></main>';
  frames.forEach(([title,note],i)=>{
    const f=document.createElement('figure');
    f.innerHTML='<img src="'+still(i)+'" alt="'+title+'"><figcaption><small>0'+(i+1)+'　/　'+timeline[i].toFixed(1)+' s</small><h2>'+title+'</h2>'+note+'</figcaption>';
    document.querySelector('main').append(f);
  });
  return;
}
window.runOrchardStory=(el,sound,finish)=>{
  el.innerHTML='<div class="movie-screen"><img class="poster" alt="" src="'+still(1)+'"></div>'+
    '<div class="film-nav"><button class="audio"></button><button class="skip">Skip ›</button></div>'+
    '<div class="film-start"><img alt="Zesty Swap" src="'+window.orchardSheets.wordmark+'"><h1>Save the Orchard</h1><button class="go">▶ Play story</button><small aria-live="polite"></small></div>'+
    '<div class="film-line" hidden></div><div class="film-time"></div>';
  const get=s=>el.querySelector(s), screen=get('.movie-screen'), poster=get('.poster'), line=get('.film-line');
  const meter=get('.film-time'), launch=get('.film-start'), go=get('.go'), audioButton=get('.audio');
  let alive=true, started=false, blocked=false, audible=sound, frame=0, request=0, lastMove=0;
  let previous=-1, position=0, stillMode=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let media;
  function prepare(){
    media=document.createElement(stillMode?'audio':'video');
    media.preload='auto';
    media.muted=!audible;
    if(stillMode){
      frames.forEach((_,i)=>{new Image().src=still(i);});
    }else{
      media.playsInline=true;
      media.disablePictureInPicture=true;
      media.setAttribute('aria-hidden','true');
      screen.prepend(media);
    }
    media.onerror=unavailable;
    media.src='./story/'+cut+(stillMode?'.wav':'-v1.mp4');
  }
  function dispose(){
    ++request;
    media.onerror=null;
    media.pause();
    media.removeAttribute('src');
    media.load();
    media.remove();
  }
  function controls(){
    audioButton.textContent=audible?'Sound on':'Sound off';
    audioButton.setAttribute('aria-pressed',String(audible));
    go.disabled=started && !blocked;
    go.textContent=blocked?'Retry story':started?'Loading story…':'▶ Play story';
    get('small').textContent=blocked?'Unable to play. Retry or skip to the game.':timeline[6]+' seconds · Tap to advance';
  }
  function unavailable(){
    if(!alive || !started || blocked || document.hidden)return;
    cancelAnimationFrame(frame);
    if(!stillMode && media.error){
      dispose();stillMode=true;previous=-1;
      poster.hidden=false;
      prepare();
      resume();
      return;
    }
    ++request;media.pause();blocked=true;launch.hidden=false;controls();
  }
  function end(){
    if(!alive)return;
    clean();finish(audible);
  }
  function tick(now){
    if(!alive || document.hidden || blocked)return;
    if(media.ended)return end();
    if(!media.paused && !media.seeking && media.readyState>=2 && media.currentTime>position){
      lastMove=now;
      position=media.currentTime;
      if(!launch.hidden){
        launch.hidden=true;
        poster.hidden=!stillMode;
        get('.skip').focus({preventScroll:true});
      }
      const i=frames.reduce((n,_,j)=>position>=timeline[j]?j:n,0);
      if(previous!==i){
        if(stillMode)poster.src=still(i);
        line.textContent=frames[i][2];line.hidden=!i;
        el.dataset.scene=String(i+1);
        previous=i;
      }
      meter.style.transform='scaleX('+(stillMode?(i+1)/6:Math.min(1,position/timeline[6]))+')';
    }else if(now-lastMove>12000){unavailable();return;}
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    cancelAnimationFrame(frame);
    lastMove=performance.now();blocked=false;controls();
    const id=++request;
    if(media.error){unavailable();return;}
    try{
      if(position && media.currentTime<position)media.currentTime=position;
      media.play().catch(()=>{if(id===request)unavailable();});
      frame=requestAnimationFrame(tick);
    }catch{unavailable();}
  }
  function start(){
    if(!alive || (started && !blocked))return;
    if(blocked && media.error)media.load();
    started=true;resume();
  }
  function advance(){
    if(!started || previous<0 || blocked || !launch.hidden || media.seeking)return;
    if(previous===5)return end();
    media.currentTime=timeline[previous+1];lastMove=performance.now();
  }
  function visibility(){
    if(!started || !alive || blocked)return;
    if(document.hidden){++request;cancelAnimationFrame(frame);media.pause();}
    else resume();
  }
  function key(e){
    if(e.key==='Escape')end();
    else if(e.key==='ArrowRight')advance();
  }
  function clean(){
    alive=false;cancelAnimationFrame(frame);dispose();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('keydown',key);
    el.replaceChildren();
  }
  get('.skip').onclick=end;go.onclick=start;screen.onclick=advance;
  audioButton.onclick=()=>{
    audible=!audible;media.muted=!audible;
    if(started && !blocked && media.paused)resume();
    controls();
  };
  window.addEventListener('keydown',key);
  document.addEventListener('visibilitychange',visibility);
  prepare();controls();
  return clean;
};
})();
