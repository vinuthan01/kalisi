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
