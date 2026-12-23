// Dial, presence, mic meter, ambient glow, status, curtains, tour torch
const flags={};let meterId;
setInterval(()=>{if(!sync||seat<0)return;
  sync.emit({k:'pos',t:ytReady&&state?player.getCurrentTime():0,m:!!mic,q:sync.ping()});
  const muted=ytReady&&player.isMuted(),label=muted?'Unmute':'Mute';
  $('muteLabel').textContent=label;$('mute').setAttribute('aria-pressed',String(muted));
  window.KalisiControls?.setIconControl($('mute'),muted?'volume-x':'volume-2',label+' (M)');
  if(!$('file').hidden)glow($('file'))},2000);
setInterval(()=>sp.hidden=!(state&&ytReady&&player.getPlayerState()===3),400);
const evBase=onEvent;onEvent=e=>{evBase(e);if(e.k!=='pos')return;
  const c=document.querySelector(`#seats [data-i="${e.s}"]`);if(c){const bars=c.querySelector('.signal-bars'),level=e.q<150?'strong':e.q<400?'medium':'weak';
    c.dataset.mic=e.m?'on':'off';if(bars){bars.dataset.level=level;const label=`${level[0].toUpperCase()+level.slice(1)} connection${e.m?', microphone on':''}`;bars.title=label;bars.setAttribute('aria-label',label)}}
  const d=ytReady&&player.getDuration();if(!d)return;const f=flags[e.s]||(flags[e.s]=el('b','flag'));f.style.left=e.t/d*100+'%';f.style.color=COL[e.s];$('marks').append(f)};
const micBase=setMic;setMic=async on=>{await micBase(on);cancelAnimationFrame(meterId);$('mic').style.removeProperty('--mic-level');$('mic').style.removeProperty('--mic-scale');if(!mic)return;
  ac=ac||new AudioContext();ac.resume();const a=ac.createAnalyser();a.fftSize=256;const d=new Uint8Array(256);ac.createMediaStreamSource(mic).connect(a);
  (function f(){a.getByteTimeDomainData(d);const level=Math.min(1,Math.max(0,(Math.max(...d)-128)/24)),button=$('mic');button.style.setProperty('--mic-level',String(level));button.style.setProperty('--mic-scale',String(1+level*.12));meterId=requestAnimationFrame(f)})()};
function glow(src){const c=el('canvas','');c.width=c.height=1;const x=c.getContext('2d');try{x.drawImage(src,0,0,1,1);const[r,g,b]=x.getImageData(0,0,1,1).data;$('room').style.setProperty('--glow',`rgb(${r},${g},${b})`)}catch{}}
let tinted;const reel2=onReel;onReel=s=>{reel2(s);
  $('now').textContent=!s?.v?'Ready when you are':s.playing?'Now showing':s.time?'Intermission, paused by '+s.by:'Ready when you are';
  if(!s?.v){tinted='';$('room').style.removeProperty('--glow');return}
  if(tinted!==s.v&&!s.v.startsWith('https:')&&!s.v.startsWith('kalisi-file:')){const id=s.v,i=new Image();i.crossOrigin='anonymous';i.onload=()=>{if(tinted===id)glow(i)};i.src=`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}tinted=s.v};
const seatsBase=onSeats;onSeats=()=>{seatsBase();const a=Object.values(seats);if(a.length>1&&a.every(s=>s.ready))toast('Everyone is ready')};
const sp=el('div','loading-skeleton',$('screen'));sp.id='spin';sp.setAttribute('role','status');sp.setAttribute('aria-live','polite');sp.setAttribute('aria-label','Loading video');
const skeleton=el('div','skeleton-shell',sp);el('span','skeleton-label',skeleton).textContent='PREPARING YOUR SCREEN';
el('div','skeleton-screen',skeleton);el('span','skeleton-line',skeleton);el('span','skeleton-line short',skeleton);sp.hidden=true;
$('send').onclick=()=>$('say').onkeydown({key:'Enter',target:$('say')});
$('enter').addEventListener('click',()=>$('msg').textContent='Threading the film…');
const ticketHeading=el('h2','');ticketHeading.append('Room ',Object.assign(el('span','room-code'),{textContent:room.toUpperCase()}));$('ticket').prepend(ticketHeading);
$('fullLabel').textContent='Full screen';
const updateFullscreenControl=()=>{
  const active=!!document.fullscreenElement||$('room').classList.contains('pseudo')||$('room').classList.contains('fs'),label=active?'Exit full screen (F)':'Full screen (F)';
  $('fullLabel').textContent=label;$('full').setAttribute('aria-pressed',String(active));
  window.KalisiControls?.setIconControl($('full'),active?'minimize':'maximize',label)
};
document.addEventListener('fullscreenchange',()=>{$('room').classList.toggle('fs',!!document.fullscreenElement);updateFullscreenControl()});
const fullBase=$('full').onclick;$('full').onclick=e=>{const result=fullBase?.call($('full'),e);requestAnimationFrame(updateFullscreenControl);return result};
for(const[i,t]of Object.entries({play:'Play or pause (Space)',sync:'Re-sync (R)',mute:'Mute (M)',full:'Full screen (F)',mic:'Voice chat (hold V)'}))$(i).title=t;
STEPS.push(['ready','Tell friends you are ready'],['skip','Vote to skip to the next video'],['lock','Host can lock the controls'],['mic','Talk by voice, or hold V'],['soon','See and reorder the queue'],['mute','Mute the film'],['full','Go full screen'],['leave','Leave the room']);
const torch=el('div','',$('room'));torch.id='torch';torch.hidden=true;
const tourBase=tour;tour=i=>{tourBase(i);const s=STEPS[i];torch.hidden=!s;if(!s)return;const t=$(s[0]);t.scrollIntoView({block:'nearest',inline:'center'});const r=t.getBoundingClientRect();
  torch.style.background=`radial-gradient(circle at ${r.x+r.width/2}px ${r.y+r.height/2}px,#0000 55px,#000c 110px)`};
const setIconControl=(node,icon,label)=>{
  let glyph=node.querySelector('[data-lucide]'),caption=node.querySelector('span')||document.createElement('span'),render=false;
  if(caption.textContent!==label)caption.textContent=label;caption.classList.add('visually-hidden');
  if(!glyph){glyph=document.createElement('i');node.replaceChildren(glyph,caption);render=true}
  else{if(glyph.dataset.lucide!==icon){const replacement=document.createElement('i');glyph.replaceWith(replacement);glyph=replacement;render=true}if(!node.contains(caption))node.append(caption)}
  glyph.dataset.lucide=icon;glyph.setAttribute('aria-hidden','true');node.classList.add('icon-control');
  node.setAttribute('aria-label',label);node.title=label;
  if(render)window.lucide?.createIcons()
};
if(window.lucide){
  window.KalisiControls={setIconControl};
  setIconControl($('getRemote'),'monitor-up','Remote-control setup');
  setIconControl($('invite'),'share-2','Invite friends');
  setIconControl($('help'),'circle-help','Help and keyboard shortcuts');
  setIconControl($('emo').previousElementSibling,'smile','Send a reaction');
  setIconControl($('more').querySelector('summary'),'settings','More room options');
  setIconControl($('mic'),'mic','Microphone (hold V to talk)');
  setIconControl($('camera'),cameraStream?'video':'video-off',cameraStream?'Turn camera off':'Turn camera on');
  setIconControl($('mute'),ytReady&&player.isMuted()?'volume-x':'volume-2',ytReady&&player.isMuted()?'Unmute (M)':'Mute (M)');
  setIconControl($('chatBtn'),'message-circle','Keep chat visible (C)');
  setIconControl($('leave'),'log-out','Leave room');
  $('leave').classList.add('icon-only');
  const syncPlaybackIcon=()=>{const playing=$('playLabel').textContent==='Pause';setIconControl($('play'),playing?'pause':'play',playing?'Pause':'Play');$('play').classList.add('icon-only')};
  new MutationObserver(syncPlaybackIcon).observe($('playLabel'),{childList:true,characterData:true,subtree:true});
  syncPlaybackIcon();
  updateFullscreenControl();
  window.lucide.createIcons()
}
{
  const keys=document.querySelector('.keys'),reactions=$('emo').closest('details');
  const groups=[
    ['transport-controls','Playback controls',['back10','play','fwd10','mute','vol']],
    ['room-controls','Voice and chat controls',['mic','camera',reactions,'chatBtn']],
    ['view-controls','Screen and room actions',['full','more','leave']]
  ];
  keys.querySelectorAll('.sep').forEach(separator=>separator.remove());
  for(const[className,label,items]of groups){
    const group=document.createElement('div');group.className=`control-group ${className}`;group.setAttribute('role','group');group.setAttribute('aria-label',label);
    for(const item of items)group.append(typeof item==='string'?$(item):item);
    keys.append(group)
  }
  $('back10').title='Skip back 10 seconds';$('fwd10').title='Skip forward 10 seconds'
}
