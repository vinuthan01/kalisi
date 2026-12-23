// Any website: bridge to the Kalisi Sync extension. Also: fullscreen chat toggle
let ext=false,idleT,chatHideT,chatOn=true;const isWeb=v=>v.startsWith('https:')&&!/\.(mp4|webm|m3u8)(\?|$)/i.test(v);
const resetChatVisibility=()=>{
  const room=$('room');clearTimeout(chatHideT);room.classList.remove('chat-idle');
  if(!chatOn&&room.classList.contains('fs'))
    chatHideT=setTimeout(()=>room.classList.add('chat-idle'),5000)
};
window.KalisiChatActivity=()=>{
  if(!$('room').classList.contains('fs')||chatOn)return;
  $('room').classList.remove('chat-idle');
  resetChatVisibility();
};
const toExt=m=>postMessage({kalisi:'out',m},'*');
const card=el('div','',$('screen'));card.id='webcard';card.hidden=true;
card.innerHTML='<h2></h2><p></p><div class="webcard-actions"><button id="openWeb">1. Open movie tab</button><button id="shareWeb">2. Share that tab</button></div>';
window.KalisiWebReset=()=>{card.hidden=true};
// The live stream must sit above this card, or the shared video plays hidden behind it
document.head.insertAdjacentHTML('beforeend','<style>#screen:has(#live:not([hidden])) #webcard{display:none}</style>');
$('openWeb').onclick=e=>e.stopPropagation()||open(state.v,'_blank','noopener');
$('shareWeb').onclick=e=>{e.stopPropagation();$('share').click()};
function webApply(){onReel(state);card.hidden=false;card.children[0].textContent='Now showing on '+new URL(state.v).hostname;
  card.children[1].textContent=ext?'The linked video is connected. Any room member can play, pause, or seek; controls follow the site video.':'One person opens the movie, comes back here, shares that tab and turns on tab audio. Friends install nothing.';
  toExt({t:'cmd',url:state.v,playing:state.playing,time:Math.max(0,expected()),rate:state.rate||1})}
const r3=onReel;onReel=s=>{r3(s);card.hidden=!s.web;resetChatVisibility()};
setInterval(()=>{if(state?.web&&ext)webApply()},4000);
function updateWebsiteState(m){
  if(!state?.web||locked())return;
  const next={...state};
  if(typeof m.playing==='boolean')next.playing=m.playing;
  if(Number.isFinite(m.time)&&m.time>=0)next.time=m.time;
  if(Number.isFinite(m.duration)&&m.duration>0)next.duration=m.duration;
  if(Number.isFinite(m.rate)&&m.rate>0)next.rate=m.rate;
  const changed=next.playing!==state.playing||next.rate!==state.rate||
    (Number.isFinite(m.time)&&Math.abs(expected()-next.time)>.75)||
    (Number.isFinite(next.duration)&&next.duration!==state.duration);
  if(changed)sync.set('live/state',{...next,at:sync.now(),by:name()})
}
addEventListener('message',e=>{const d=e.data;if(e.source!==window||!d?.kalisi)return;
  if(d.kalisi==='hello'){ext=true;if(state?.web)webApply()}
  if(d.kalisi==='in'){const m=d.m;
    if(m.t==='ev'||m.t==='rstate')updateWebsiteState(m);
    if(m.t==='say')chat({text:String(m.text).slice(0,200)})}});
postMessage({kalisi:'ping'},'*');
const setChat=on=>{chatOn=on;$('room').classList.toggle('nochat',!on);$('chatBtn').classList.toggle('on',on);$('chatBtn').setAttribute('aria-pressed',String(on));resetChatVisibility();
  const label=on?'Keep chat visible (C)':'Auto-hide chat when idle (C)';
  if(window.lucide&&window.KalisiControls)window.KalisiControls.setIconControl($('chatBtn'),'message-circle',label);
  else{$('chatBtnLabel').textContent=on?'Chat pinned':'Auto-hide chat';$('chatBtn').setAttribute('aria-label',label);$('chatBtn').title=label}
  try{localStorage.kalisiChat=on?1:0}catch{}};
try{chatOn=localStorage.kalisiChat!=='0'}catch{}setChat(chatOn);
$('chatBtn').onclick=()=>setChat(!chatOn);
addEventListener('keydown',e=>{if(e.key==='c'&&!e.target.matches('input'))$('chatBtn').click()});
$('room').addEventListener('mousemove',()=>{$('room').classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>$('room').classList.add('idle'),3000);resetChatVisibility()});
$('room').addEventListener('pointerdown',resetChatVisibility);
$('room').addEventListener('keydown',resetChatVisibility);
$('seek').addEventListener('input',resetChatVisibility);
$('seek').addEventListener('change',resetChatVisibility);
$('full').addEventListener('click',()=>setTimeout(resetChatVisibility,0));
document.addEventListener('fullscreenchange',resetChatVisibility);
