// Phone-only extras. Does nothing on desktop.
(()=>{
if(!matchMedia('(max-width:760px),(hover:none) and (pointer:coarse)').matches)return;
if(!navigator.mediaDevices?.getDisplayMedia)document.documentElement.classList.add('no-share');

// Small full screen button on the home page (hidden where the browser can't do it, e.g. iPhone)
const page=document.documentElement,theme=document.querySelector('#home .theme-toggle');
if(theme&&page.requestFullscreen){
  const b=document.createElement('button');
  b.type='button';b.className='m-full';b.textContent='⛶';b.setAttribute('aria-label','Full screen');
  b.onclick=()=>(document.fullscreenElement?document.exitFullscreen():page.requestFullscreen()).catch(e=>console.warn(e));
  theme.after(b)
}

// Room full screen: turn sideways automatically where the phone allows it
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement?.id==='room')screen.orientation?.lock?.('landscape').catch(()=>{});
  else if(!document.fullscreenElement)screen.orientation?.unlock?.()
});
})();

// Phones: controls sit on the video and show when you tap it. Chat sits under the video.
addEventListener('load',()=>{
  if(!matchMedia('(hover:none) and (pointer:coarse)').matches)return;
  const room=$('room'),stage=$('stage'),deck=room.querySelector('.deck'),bar=$('drawBar');
  room.classList.add('ph');stage.append(deck);if(bar)stage.after(bar);
  let timer;
  const hide=()=>{room.classList.remove('ctl');deck.querySelectorAll('details[open]').forEach(d=>d.open=false)};
  const show=()=>{room.classList.add('ctl');clearTimeout(timer);
    timer=setTimeout(()=>deck.querySelector('details[open]')||(deck.contains(document.activeElement)&&document.activeElement.matches('input'))||document.activeElement===$('say')?show():hide(),4000)};
  // Two quick taps on the video (or any empty spot in full screen) open the local video picker
  let lastTap=0;
  room.addEventListener('click',e=>{
    const full=room.classList.contains('fs');
    if((stage.contains(e.target)||(full&&!e.target.closest('aside,#drawExit')))&&!room.classList.contains('drawing')&&!e.target.closest('button,a,input,select,label,summary,.pop,.camera-tray')){
      const now=Date.now();
      if(now-lastTap<400){lastTap=0;e.stopPropagation();show();openLocalVideo();return}
      lastTap=now
    }else lastTap=0;
    if(deck.contains(e.target)){show();return}
    // In full screen any empty spot counts, not only the video
    if(!stage.contains(e.target)&&!(room.classList.contains('fs')&&!e.target.closest('aside,#drawExit')))return;
    if(room.classList.contains('drawing')||e.target.closest('button,a,input,.camera-tray'))return;
    e.stopPropagation();room.classList.contains('ctl')?hide():show()
  },true);
  deck.addEventListener('input',show);
  // The full screen message box sits on top of the timeline box and hides with it
  new ResizeObserver(()=>room.style.setProperty('--deck-h',deck.offsetHeight+'px')).observe(deck);
  const send=room.querySelector('#chat .send');
  for(const type of['click','input','focusin'])send.addEventListener(type,show);
  stage.addEventListener('dblclick',e=>e.stopPropagation(),true);
  show()
});
