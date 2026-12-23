// Any website: bridge to the Kalisi Sync extension. Also: fullscreen chat toggle
let ext=false,idleT,chatHideT,chatOn=true;const isWeb=v=>v.startsWith('https:')&&!/\.(mp4|webm|m3u8)(\?|$)/i.test(v);
const resetChatVisibility=()=>{
  const room=$('room');clearTimeout(chatHideT);room.classList.remove('chat-idle');
  if(chatOn&&room.classList.contains('fs')&&room.classList.contains('playing'))
    chatHideT=setTimeout(()=>room.classList.add('chat-idle'),5000)
};
const toExt=m=>postMessage({kalisi:'out',m},'*');
const card=el('div','',$('screen'));card.id='webcard';card.hidden=true;card.innerHTML='<h2></h2><p></p><button id="openWeb">Open the page</button>';
$('openWeb').onclick=e=>e.stopPropagation()||open(state.v,'_blank','noopener');
function webApply(){onReel(state);card.hidden=false;card.children[0].textContent='Now showing on '+new URL(state.v).hostname;
  card.children[1].textContent=ext?'Play in the other tab; Kalisi syncs controls when the site exposes its HTML5 video.':'Choose Share screen and select the movie tab; the shared video appears here for everyone. Site capture restrictions may apply.';
  toExt({t:'cmd',url:state.v,playing:state.playing,time:Math.max(0,expected()),rate:state.rate||1})}
const r3=onReel;onReel=s=>{r3(s);card.hidden=!s.web;resetChatVisibility()};
setInterval(()=>{if(state?.web&&ext)webApply()},4000);
addEventListener('message',e=>{const d=e.data;if(e.source!==window||!d?.kalisi)return;
  if(d.kalisi==='hello'){ext=true;if(state?.web)webApply()}
  if(d.kalisi==='in'){const m=d.m;
    if(m.t==='ev'&&state?.web&&!locked())sync.set('live/state',{...state,playing:m.playing,time:m.time,rate:m.rate,at:sync.now(),by:name()});
    if(m.t==='say')chat({text:String(m.text).slice(0,200)})}});
postMessage({kalisi:'ping'},'*');
const setChat=on=>{chatOn=on;$('room').classList.toggle('nochat',!on);$('chatBtn').classList.toggle('on',on);$('chatBtn').setAttribute('aria-pressed',String(on));resetChatVisibility();
  const label=on?'Hide chat (C)':'Show chat (C)';
  if(window.lucide&&window.KalisiControls)window.KalisiControls.setIconControl($('chatBtn'),'message-circle',label);
  else{$('chatBtnLabel').textContent=on?'Chat on':'Chat off';$('chatBtn').setAttribute('aria-label',label);$('chatBtn').title=label}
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
