// Any website: bridge to the Kalisi Sync extension. Also: fullscreen chat toggle
let ext=false,idleT,chatHideT,chatOn=true;const isWeb=v=>v.startsWith('https:')&&!/\.(mp4|webm|m3u8)(\?|$)/i.test(v);
// Fullscreen chat: only the message text, gone after 5 seconds, back on mouse move, pause or a new message
const fsChat=document.createElement('div');fsChat.id='fsChat';fsChat.setAttribute('aria-live','polite');$('room').append(fsChat);
document.head.insertAdjacentHTML('beforeend',`<style>
#fsChat{display:none}
#room.fs #fsChat{display:flex;flex-direction:column;gap:6px;position:fixed;right:20px;bottom:clamp(150px,24vh,230px);width:min(340px,70vw);z-index:30;pointer-events:none;text-align:right;color:#fff;font-size:16px;text-shadow:0 1px 3px #000,0 0 8px #000;overflow-wrap:anywhere;opacity:0;transition:opacity .3s}
#room.fs #fsChat.show{opacity:var(--fs-chat,1)}
#room.fs #chatOverlay,#room.fs #chat h3,#room.fs #log,#room.fs #typing{display:none!important}
#room.fs aside,#room.fs #chat{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;pointer-events:none}
#room.fs aside::before,#room.fs aside::after,#room.fs #chat::before,#room.fs #chat::after{display:none!important}
#room.fs aside{opacity:1!important}
#room.fs #chat .send{display:flex!important;gap:8px;position:fixed;right:20px;bottom:clamp(150px,24vh,230px);width:min(340px,70vw);margin:0;z-index:31;opacity:0;pointer-events:none;transition:opacity .3s}
#room.fs #chat .send input{flex:1;min-width:0;background:#000a!important;color:#fff!important}
#room.fs #chat .send button{background:#000a!important;color:#fff!important}
#room.fs:not(.idle) #chat .send,#room.fs #chat .send:has(input:focus:not(:placeholder-shown)){opacity:1;pointer-events:auto}
#room.fs.nochat #fsChat,#room.fs.nochat #chat .send{display:none!important}
#room.fs #fsChat{bottom:calc(clamp(150px,24vh,230px) + 64px)}
</style>`);
let fsChatT;
const resetChatVisibility=()=>{
  clearTimeout(fsChatT);fsChat.classList.add('show');
  fsChatT=setTimeout(()=>fsChat.classList.remove('show'),5000)
};
const baseMessage=message;
message=(m,old)=>{
  baseMessage(m,old);if(m.emoji)return;
  const p=document.createElement('div'),who=document.createElement('strong');who.textContent=m.name+': ';who.style.color=COL[m.seat];
  p.append(who,m.text);fsChat.append(p);while(fsChat.children.length>5)fsChat.firstElementChild.remove();
  if(!old)resetChatVisibility()
};
$('fade').addEventListener('input',e=>fsChat.style.setProperty('--fs-chat',e.target.value/100));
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
let wasPlaying=false;const r3=onReel;onReel=s=>{r3(s);if(wasPlaying&&!s.playing)resetChatVisibility();wasPlaying=!!s.playing;card.hidden=!s.web};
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
  const label=on?'Fullscreen chat on (C)':'Fullscreen chat off (C)';
  if(window.lucide&&window.KalisiControls)window.KalisiControls.setIconControl($('chatBtn'),on?'message-circle':'message-circle-off',label);
  else{$('chatBtnLabel').textContent=on?'Chat on':'Chat off';$('chatBtn').setAttribute('aria-label',label);$('chatBtn').title=label}
  try{localStorage.kalisiChatOn=on?1:0}catch{}};
try{chatOn=localStorage.kalisiChatOn!=='0'}catch{}setChat(chatOn);
$('chatBtn').onclick=()=>{setChat(!chatOn);toast(chatOn?'Fullscreen chat on':'Fullscreen chat off')};
addEventListener('keydown',e=>{if(e.key==='c'&&!e.target.matches('input'))$('chatBtn').click()});
// The timeline and the typing box share the idle class, so they hide together
const wake=()=>{$('room').classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>$('room').classList.add('idle'),3000)};
$('room').addEventListener('mousemove',()=>{wake();resetChatVisibility()});
for(const type of['pointerdown','keydown'])$('room').addEventListener(type,wake);
$('say').addEventListener('focus',wake);
document.addEventListener('fullscreenchange',wake);
$('room').addEventListener('pointerdown',resetChatVisibility);
$('room').addEventListener('keydown',resetChatVisibility);
$('seek').addEventListener('input',resetChatVisibility);
$('seek').addEventListener('change',resetChatVisibility);
$('full').addEventListener('click',()=>setTimeout(resetChatVisibility,0));
$('play').addEventListener('click',resetChatVisibility);
document.addEventListener('fullscreenchange',resetChatVisibility);
// Play the next queued video when one ends. Only the host does it, so it cannot skip twice
let advanced='';
window.KalisiEnded=()=>{
  if(!state?.q?.length||state.web||order()[0]!=seat)return;
  const key=state.v+'|'+state.q.length;if(advanced===key)return;advanced=key;
  if(state.v.startsWith('kalisi-file:'))window.KalisiSharing?.stop?.();
  const[v,...q]=state.q;
  sync.set('live/state',{lock:state.lock,q,v,web:isWeb(v),playing:true,time:0,at:sync.now()+3000,by:name(),votes:[]})
};
$('file').addEventListener('ended',()=>window.KalisiEnded());
// While a tab is shared without the extension, the room buttons cannot control the movie: disable them
let rsFrom=null,controlsOff=false;
const evWeb=onEvent;onEvent=e=>{evWeb(e);if(e.k==='rs')rsFrom=e.s};
setInterval(()=>{
  if(seat<0)return;
  if(liveFrom==null)rsFrom=null;
  const off=liveFrom!=null&&!activeLocalFileId&&!(liveFrom===seat?remote:rsFrom===liveFrom);
  if(off)$('now').textContent=liveFrom===seat?'Sharing: pause or seek on the movie tab':'Only the sharer can control this video';
  else if(controlsOff)$('now').textContent='Ready when you are';
  if(off===controlsOff&&!off)return;controlsOff=off;
  for(const id of['play','back10','fwd10','seek']){$(id).disabled=off;$(id).style.opacity=off?.4:''}
},700);
// Mouse clicks must not leave a button focused, or Enter and Space press it again
$('room').addEventListener('click',e=>{if(e.detail>0)e.target.closest('button,summary')?.blur()});
for(const id of['seek','vol'])$(id).addEventListener('pointerup',e=>e.target.blur());
