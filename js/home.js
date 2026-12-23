// Home page, public rooms, direct video files
const localFileSources=new Map();
window.KalisiLocalFiles={
  register:(id,file)=>{const url=URL.createObjectURL(file);localFileSources.set(id,url);return url},
  resolve:id=>localFileSources.get(id)||null,
  revoke:id=>{const url=localFileSources.get(id);if(url){URL.revokeObjectURL(url);localFileSources.delete(id)}}
};
function dual(yt){
  const v=$('file');let url='',cur=yt,hls;
  const file={getVideoData:()=>({video_id:url}),seekTo:t=>v.currentTime=t,playVideo:()=>v.play().catch(()=>{}),pauseVideo:()=>v.pause(),stopVideo:()=>{v.pause();v.removeAttribute('src');v.load();hls?.destroy();hls=null;url='';yt.stopVideo?.()},getCurrentTime:()=>v.currentTime,getDuration:()=>v.duration||0,getPlayerState:()=>v.paused?2:v.readyState<3?3:1,setVolume:n=>v.volume=n/100,isMuted:()=>v.muted,mute:()=>v.muted=true,unMute:()=>v.muted=false};
  const load=go=>(id,t)=>{const previous=cur,local=window.KalisiLocalFiles.resolve(id),remoteFile=id.startsWith('kalisi-file:')&&!local,f=id.startsWith('https:')||!!local||remoteFile;previous.pauseVideo();cur=f?file:yt;v.hidden=!f;
    if(!f)return yt[go?'loadVideoById':'cueVideoById'](id,t);
    url=id;hls?.destroy();
    if(remoteFile){v.pause();v.removeAttribute('src');return}
    if(id.includes('.m3u8')&&window.Hls?.isSupported()){hls=new Hls();hls.loadSource(id);hls.attachMedia(v)}else v.src=local||id;
    v.currentTime=t;if(go)file.playVideo()};
  const o={loadVideoById:load(true),cueVideoById:load(false)};
  for(const k in file)o[k]=(...a)=>cur[k](...a);
  return o;
}
$('screen').onclick=()=>{if(!state||!ytReady)return;if(state.playing&&player.getPlayerState()!==1)return apply();send({playing:!state.playing})};
const HALLS=[['hall-comedy','Room 1'],['hall-music','Room 2'],['hall-movies','Room 3'],['hall-study','Room 4']];
const go=c=>{c=c.replace(/[^\w-]/g,'');if(c)location.hash=c};
const setHallCount=(code,count)=>document.querySelectorAll(`[data-h="${code}"] .hall-count`).forEach(node=>{node.textContent=`${count} of 5 joined`});
const setHallStatus=(code,status)=>document.querySelectorAll(`[data-h="${code}"] .hall-count`).forEach(node=>{node.textContent=status});
for(const box of document.querySelectorAll('.halls'))for(const[c,n]of HALLS){
  const b=document.createElement('button'),title=document.createElement('strong'),count=document.createElement('span');
  b.dataset.h=c;title.textContent=n;count.className='hall-count';count.textContent='0 of 5 joined';
  b.append(title,count);b.onclick=()=>go(c);box.append(b)
}
const probe=room||!window.Peer?null:new Peer(),pendingCounts=new Map();
const queryHallCount=code=>{
  if(!probe?.open||pendingCounts.has(code))return;
  const connection=probe.connect('vinu-cinema-'+code,{serialization:'json'});
  let finished=false;
  const finish=()=>{finished=true;clearTimeout(timeout);pendingCounts.delete(code)};
  const timeout=setTimeout(()=>{if(finished)return;finish();setHallStatus(code,'Count unavailable');connection.close()},5000);
  pendingCounts.set(code,{finish,connection});
  connection.on('open',()=>connection.send({t:'who'}));
  connection.on('data',message=>{
    if(message.t!=='who')return;
    const count=Number(message.n);
    if(!Number.isInteger(count)||count<0||count>5){
      finish();setHallStatus(code,'Count unavailable');console.warn('Invalid public hall count response.',message);connection.close();return
    }
    finish();setHallCount(code,count);connection.close()
  });
  connection.on('error',error=>{
    if(finished)return;
    finish();
    if(error.type==='peer-unavailable')setHallCount(code,0);
    else{setHallStatus(code,'Count unavailable');console.warn('Public hall count lookup failed.',error)}
    connection.close()
  });
  connection.on('close',()=>{if(finished)return;finish();setHallStatus(code,'Count unavailable')})
};
probe?.on('error',error=>{
  if(error.type==='peer-unavailable'){
    const hall=HALLS.find(([code])=>error.message?.includes('vinu-cinema-'+code));
    if(hall){const pending=pendingCounts.get(hall[0]);pending?.finish();setHallCount(hall[0],0);pending?.connection.close()}
    return
  }
  console.warn('Public hall count probe failed.',error);
  for(const[code]of HALLS){const pending=pendingCounts.get(code);pending?.finish();pending?.connection.close();setHallStatus(code,'Count unavailable')}
});
probe?.on('open',()=>{
  const refresh=()=>{if(document.hidden)return;for(const[c]of HALLS)queryHallCount(c)};
  refresh();setInterval(refresh,10000)
});
if(!room){$('door').hidden=true;$('create').onclick=()=>go(Math.random().toString(36).slice(2,8));$('join').onclick=()=>go($('joinCode').value.trim());
  document.querySelector('[data-go]').onclick=e=>{e.preventDefault();$('halls').scrollIntoView({behavior:'smooth'})}}
else{$('home').hidden=true;$('room').hidden=false}
