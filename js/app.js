const $=id=>document.getElementById(id),COL=['#FF5A5F','#FFB547','#3DFFB0','#3DD6FF','#A66BFF'],EMO=['❤️','😂','😮','👏','🍿'];
let sync,seat=-1,seats={},state=null,player,ytReady=false;
const room=location.hash.slice(1).replace(/[^\w-]/g,'');
$('code').textContent=room;
$('roomCode').textContent=room;
window.onhashchange=()=>location.reload();
const hasYouTubeVideo=()=>Boolean(state?.v&&!state.web&&!state.v.startsWith('kalisi-file:'));
function onYouTubeError(e){
  if(!hasYouTubeVideo())return;
  toast(e?.data===153?'YouTube needs an HTTP(S) page referrer to embed this video.':`YouTube could not load this video${e?.data==null?'':` (error ${e.data})`}. Try another link.`);
}
window.onYouTubeIframeAPIReady=()=>{player=new YT.Player('yt',{playerVars:{controls:0,fs:0,disablekb:1,playsinline:1,rel:0},events:{onReady:()=>{player=dual(player);ytReady=true;apply()},onError:onYouTubeError,onStateChange:e=>{if(e.data===1)$('screen').classList.remove('tap');if(e.data===0&&player.getVideoData()?.video_id===state?.v)window.KalisiEnded?.()}}})};
const name=()=>seats[seat]?.name||'Someone';
const toast=t=>{if($('toasts').lastChild?.textContent===t)return;const d=document.createElement('div');d.textContent=t;$('toasts').append(d);setTimeout(()=>d.remove(),3500)};
const expected=()=>state.time+(state.playing?(sync.now()-state.at)/1000:0);
function send(change){if(!state||(!ytReady&&!state.web&&!state.v?.startsWith('kalisi-file:'))||locked())return;const t=Math.max(0,expected());sync.set('live/state',{...state,time:t,at:sync.now()+(change.playing&&t<1?3000:0),by:name(),...change})}
function apply(){
  if(!state?.v){
    onReel(state||{});
    $('idle').hidden=false;$('idle').removeAttribute('aria-hidden');
    $('file').hidden=true;$('file').removeAttribute('src');$('file').load?.();
    player?.pauseVideo?.();player?.stopVideo?.();
    $('screen').classList.remove('tap');
    window.KalisiWebReset?.();
    liveFrom!=null&&window.KalisiSharing?.stop?.();
    $('seek').value=0;updateSeekTrack();$('now').textContent='Ready when you are';
    return
  }
  if(state?.web)return webApply();
  if(state?.v?.startsWith('kalisi-file:')&&Number(state.v.split(':')[1])!==seat){
    onReel(state);
    player?.pauseVideo?.();$('idle').hidden=true;$('file').hidden=true;window.KalisiFileUI?.wait(state);return
  }
  if(!state||!ytReady)return;
  onReel(state);const w=state.at-sync.now();if(state.playing&&w>500){player.pauseVideo();count(Math.ceil(w/1000));setTimeout(apply,w);return}
  const t=Math.max(0,expected());
  if(player.getVideoData()?.video_id!==state.v){player[state.playing?'loadVideoById':'cueVideoById'](state.v,t)}
  else{player.seekTo(t,true);player[state.playing?'playVideo':'pauseVideo']()}
  
  Room3D.update([0,1,2,3,4].map(i=>seats[i]),state.playing,state.by);
  setTimeout(()=>{const blocked=state.playing&&![1,3].includes(player.getPlayerState());$('screen').classList.toggle('tap',blocked);if(blocked)toast('Tap the video once to start')},2500);
}
function drawSeats(){
  $('seats').innerHTML='';const first=Object.entries(seats).sort((a,b)=>a[1].joined-b[1].joined)[0]?.[0];
  $('watchCount').textContent=Object.keys(seats).length+' WATCHING';
  for(const[i,s]of Object.entries(seats)){const d=document.createElement('span');d.style.borderColor=COL[i];d.dataset.i=i;d.textContent=s.name+(i==first?' · Host':'')+(s.ready?' · ready':'');d.dataset.a=s.name[0].toUpperCase();d.className=s.ready?'ok':'';const signal=document.createElement('i');signal.className='signal-bars';signal.dataset.level='pending';signal.title='Signal check pending';signal.setAttribute('role','img');signal.setAttribute('aria-label','Signal check pending');for(let n=0;n<3;n++)signal.append(document.createElement('i'));d.append(signal);$('seats').append(d)}
  for(let n=Object.keys(seats).length;n<5;n++){const d=document.createElement('span');d.className='free';d.textContent='Empty';$('seats').append(d)}
  Room3D.update([0,1,2,3,4].map(i=>seats[i]),state?.playing,state?.by);
}
function float(e){const d=document.createElement('b');d.textContent=e;d.style.left=10+Math.random()*75+'%';$('stage').append(d);setTimeout(()=>d.remove(),3000)}
const chatOverlay=Object.assign(document.createElement('div'),{id:'chatOverlay'});
chatOverlay.setAttribute('aria-live','polite');$('screen').append(chatOverlay);
function message(m,old){
  if(!old)window.KalisiChatActivity?.();
  if(!old&&state?.web)postMessage({kalisi:'out',m:{t:'chat',name:m.name,text:m.text||m.emoji,color:COL[m.seat]}},'*');
  if(m.emoji){if(!old){float(m.emoji);mark(m.seat)}return}
  const transient=!old&&state?.playing&&$('room').classList.contains('fs')&&!$('room').classList.contains('nochat');
  const d=document.createElement('p'),b=document.createElement('strong');b.textContent=m.name+': ';b.style.color=COL[m.seat];d.append(b,m.text);$('log').append(d);
  $('log').scrollTop=1e9;
  if(transient){
    setTimeout(()=>{d.classList.add('fade-out');setTimeout(()=>d.remove(),300)},4700);
    const overlayMessage=document.createElement('div');overlayMessage.className='screen-chat-message';
    const overlayName=document.createElement('strong');overlayName.textContent=m.name+': ';
    overlayMessage.append(overlayName,document.createTextNode(m.text));chatOverlay.append(overlayMessage);
    while(chatOverlay.children.length>4)chatOverlay.firstElementChild.remove();
    setTimeout(()=>overlayMessage.remove(),5000);
  }else setTimeout(()=>d.classList.add('old'),old?0:8000);
}
const chat=o=>sync.push('live/chat',{seat,name:name(),at:sync.now(),...o});
$('enter').onclick=async()=>{
  const n=$('name').value.trim().slice(0,20);if(!n)return $('name').focus();
  $('enter').disabled=true;
  try{
    sync=await createSync(CONFIG.firebase);seat=await sync.join(room,n);
    if(seat<0){$('msg').textContent='Cinema full. All 5 seats are taken.';return}
    window.KalisiProfile?.saveName(n);
    $('door').classList.add('tear');setTimeout(()=>$('door').hidden=true,700);startVoice();
    sync.onRoom((type,val,old)=>{
      if(type==='seats'){for(const i in val)if(!seats[i]&&i!=seat)toast(val[i].name+' joined');for(const i in seats)if(!val[i])toast(seats[i].name+' left');seats=val;drawSeats();onSeats()}
      else if(type==='state'){if(state&&val.by!==name())toast(state.playing===val.playing?val.by+' changed the reel':val.by+(val.playing?' played':' paused'));state=val;apply()}
      else if(type==='game')onGame(val);else if(type==='ev')onEvent(val);else message(val,old);
    });
  }catch(e){console.error(e);$('msg').textContent='The projector jammed: '+(Object.values(window.CONFIG?.firebase||{}).join().includes('PASTE')?'js/config.js still has PASTE values.':e.code||e.message);$('enter').disabled=false}
};
$('load').onclick=()=>{const m=$('url').value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);if(!m)return toast('Paste a YouTube video link');sync.set('live/state',{v:m[1],playing:false,time:0,at:sync.now(),by:name()})};
$('play').onclick=()=>state&&send({playing:!state.playing});
const jump=s=>state?.web?send({time:Math.max(0,expected()+s)}):ytReady&&send({time:Math.max(0,player.getCurrentTime()+s)});
function updateSeekTrack(){
  const seek=$('seek'),max=Number(seek.max)||1000;
  seek.style.setProperty('--seek-progress',`${Math.max(0,Math.min(100,Number(seek.value)/max*100))}%`)
}
window.KalisiUpdateSeekTrack=updateSeekTrack;
$('seek').addEventListener('input',updateSeekTrack);
updateSeekTrack();
$('seek').onchange=e=>{
  if(state?.web){
    const duration=Number(state.duration);
    if(!duration)return toast('The website video timeline is still loading');
    sync.set('live/state',{...state,time:e.target.value/1000*duration,at:sync.now(),by:name()});return
  }
  if(state?.v?.startsWith('kalisi-file:')&&Number(state.v.split(':')[1])!==seat){
    if(!state.duration)return toast('The shared video is still loading');
    sync.emit({k:'rc',c:'seek',time:e.target.value/1000*state.duration});return
  }
  if(ytReady)send({time:e.target.value/1000*player.getDuration()})
};
$('vol').oninput=e=>ytReady&&player.setVolume(+e.target.value);
const mute=()=>ytReady&&(player.isMuted()?player.unMute():player.mute());
$('mute').onclick=mute;$('sync').onclick=apply;
$('ready').onclick=()=>sync.set('seats/'+seat+'/ready',!seats[seat]?.ready);
function full(){const r=$('room');if(document.fullscreenElement)document.exitFullscreen();else if(r.requestFullscreen)r.requestFullscreen();else{r.classList.toggle('pseudo');r.classList.toggle('fs')}}
$('full').onclick=full;
$('invite').onclick=()=>{$('qr').innerHTML='';new QRCode($('qr'),{text:location.href,width:180,height:180});$('wa').href='https://wa.me/?text='+encodeURIComponent('Join my Kalisi: '+location.href);$('ticket').showModal()};
$('copy').onclick=()=>navigator.clipboard.writeText(location.href).then(()=>toast('Link copied'));
$('leave').onclick=()=>{sync.remove();location.href='./'};
EMO.forEach(e=>{const b=document.createElement('button');b.textContent=e;b.onclick=()=>chat({emoji:e});$('emo').append(b)});
$('say').onkeydown=e=>{if(e.key==='Enter'&&e.target.value.trim()){chat({text:e.target.value.trim().slice(0,200)});e.target.value=''}if(e.key==='Escape')e.target.blur()};
document.onkeydown=e=>{
  if(seat<0||e.target.matches('input,button'))return;const k=e.key.toLowerCase();
  if(k===' '){e.preventDefault();$('play').click()}else if(k==='f')full();else if(k==='m')mute();else if(k==='r')apply();
  else if(k==='enter')$('say').focus();else if(k==='arrowleft')jump(-5);else if(k==='arrowright')jump(5);else if(EMO[k-1])chat({emoji:EMO[k-1]});
};
setInterval(()=>{
  if(!state)return;
  if(state.web){const duration=Number(state.duration);if(duration&&document.activeElement!==$('seek'))$('seek').value=Math.min(1000,Math.max(0,expected()/duration*1000));updateSeekTrack();$('drift').textContent='';return}
  if(!ytReady||!player.getDuration)return;
  if(state.v?.startsWith('kalisi-file:')&&Number(state.v.split(':')[1])!==seat){
    if(state.duration&&document.activeElement!==$('seek'))$('seek').value=Math.min(1000,Math.max(0,expected()/state.duration*1000));
    updateSeekTrack();$('drift').textContent='';return
  }
  if(state.web||liveFrom!=null){$('drift').textContent='';return}
  const d=player.getCurrentTime()-expected(),len=player.getDuration();
  if(len&&document.activeElement!==$('seek'))$('seek').value=player.getCurrentTime()/len*1000;
  updateSeekTrack();
  $('drift').style.color=Math.abs(d)<.5?'#3DFFB0':Math.abs(d)<1.5?'#FFB547':'#FF5A5F';$('drift').textContent=(d>=0?'+':'')+d.toFixed(1)+'s';
  if(state.playing&&player.getPlayerState()===1&&Math.abs(d)>CONFIG.maxDrift)player.seekTo(expected(),true);
},2000);
