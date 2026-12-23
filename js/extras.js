// Queue, vote to skip, host lock, countdown, manual, tour
const order=()=>Object.keys(seats).sort((a,b)=>seats[a].joined-seats[b].joined),need=()=>Math.floor(order().length/2)+1;
function locked(){if(state?.lock&&order()[0]!=seat){toast('Host only mode is on');return true}return false}
const pick=()=>{const u=$('url').value.trim();if(/^https:\/\/\S+\.(mp4|webm|m3u8)(\?\S*)?$/i.test(u))return u;const m=$('url').value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);if(m)return m[1];if(/^https:\/\/\S+$/i.test(u))return u;toast('Paste a full https link')};
const reel=(v,rest)=>sync.set('live/state',{lock:state?.lock,q:state?.q,...rest,v,web:isWeb(v),playing:false,time:0,at:sync.now(),by:name(),votes:[]});
$('load').onclick=()=>{
  if(!$('url').value.trim()){
    if(locked())return;
    sync.set('live/state',{lock:false,q:state?.q||[],v:'',web:false,playing:false,time:0,at:sync.now(),by:name(),votes:[]});
    window.KalisiSharing?.stop?.();
    player?.pauseVideo?.();player?.stopVideo?.();
    $('file').pause?.();$('file').removeAttribute('src');$('file').hidden=true;$('idle').hidden=false;
    toast('Screen cleared');
    return
  }
  const v=pick();if(v&&!locked()){reel(v);$('url').value=''}
};
$('add').onclick=()=>{const v=pick();if(!v)return;if(!state)reel(v);else send({q:[...(state.q||[]),v]});$('url').value=''};
$('skip').onclick=()=>{if(!state?.q?.length)return toast('Nothing in the queue yet');const votes=[...new Set([...(state.votes||[]),seat])];
  if(votes.length>=need())reel(state.q[0],{q:state.q.slice(1)});else sync.set('live/state',{...state,votes,time:player.getCurrentTime()||0,at:sync.now(),by:name()})};
$('lock').onclick=()=>{if(order()[0]!=seat)return toast('Only the host can switch this');if(!state)return toast('Load a video first');send({lock:!state.lock})};
function onReel(s){
  if(!s?.v){$('idle').hidden=false;$('room').classList.remove('playing');$('playLabel').textContent='Play';$('now').textContent='Ready when you are';$('seek').value=0;window.KalisiUpdateSeekTrack?.()}
  else{$('idle').hidden=true;$('room').classList.toggle('playing',s.playing);$('playLabel').textContent=s.playing?'Pause':'Play'}
  $('lockLabel').textContent=s.lock?'Host only':'Everyone';$('lock').classList.toggle('on',!!s.lock);
  $('addLabel').textContent='Queue '+(s.q?.length||'');$('skipLabel').textContent=s.q?.length?`Skip ${'●'.repeat(s.votes?.length||0).padEnd(need(),'○')}`:'Skip'}
function count(n){const c=$('count');if(!c.hidden)return;c.hidden=false;(function tick(){if(n<1)return c.hidden=true;c.textContent=n--;setTimeout(tick,1000)})()}
$('help').onclick=()=>$('manual').showModal();
$('manualTour').onclick=()=>{$('manual').close();startTour()};
$('fade').oninput=e=>$('chat').style.opacity=e.target.value/100;
const STEPS=[['url','Paste a video link, then press Bring it up or Queue'],['play','Play or pause for everyone'],['seek','Drag the timeline to jump'],['sync','Out of step? Re-sync here'],['invite','Invite friends with a ticket']];
function tour(i){document.querySelector('.spot')?.classList.remove('spot');const s=STEPS[i];$('tour').hidden=!s;if(!s)return;$(s[0]).classList.add('spot');$('tip').textContent=s[1];$('next').onclick=()=>tour(i+1)}
function startTour(){try{if(localStorage.cinemaTour)return}catch{}tour(0)}
$('skipTour').onclick=()=>tour(99);$('never').onclick=()=>{tour(99);try{localStorage.cinemaTour=1}catch{}};
window.lucide?.createIcons();
