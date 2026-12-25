// Share screen: one person streams a browser tab or screen to the room over the voice peers
let shareStream=null,shareCalls=[],liveFrom=null,shareKnown=[],localFileId=null,loadedLocalFileId=null,pendingLocalFileId=null,pendingFileHandlers=null,activeLocalFileId=null,localFileShare=false,fileAudioContext=null,fileAudioSource=null,fileAudioOutput=null,fileAudioResumeBound=false;
const live=el('div','',$('screen'));live.id='live';live.hidden=true;live.innerHTML='<video autoplay playsinline></video><p></p><b>● LIVE TAB SHARE</b>';
const lv=live.querySelector('video');live.onclick=e=>{e.stopPropagation();lv.play().catch(()=>{})};
const fileNotice=el('div','local-file-notice',$('screen'));fileNotice.id='localFileNotice';fileNotice.hidden=true;fileNotice.setAttribute('role','status');
const shareBtn=$('share');
const shareUI=on=>{shareBtn.classList.toggle('live',on);shareBtn.querySelector('span').textContent=on?'Stop sharing':'Share screen'};
shareUI(false);
$('getx').querySelector('ol li:last-child').textContent='Reload the movie tab and this tab. Start sharing and select the movie tab, then open the extension there and press Control this tab.';
const isLocalFile=id=>typeof id==='string'&&id.startsWith('kalisi-file:');
const fileOwner=id=>Number(id?.split(':')[1]);
function includeFileAudio(video,stream){
  if(stream.getAudioTracks().length)return;
  try{
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)throw new Error('Web Audio is not available.');
    fileAudioContext??=new AudioContextClass();
    if(!fileAudioSource){fileAudioSource=fileAudioContext.createMediaElementSource(video);fileAudioSource.connect(fileAudioContext.destination)}
    fileAudioOutput?.disconnect();fileAudioOutput=fileAudioContext.createMediaStreamDestination();
    const track=fileAudioOutput.stream.getAudioTracks()[0];
    if(!track)throw new Error('Web Audio did not create an audio track.');
    fileAudioSource.connect(fileAudioOutput);stream.addTrack(track);
    if(!fileAudioResumeBound){video.addEventListener('play',resumeFileAudio);fileAudioResumeBound=true}
    resumeFileAudio()
  }catch(error){console.error('Could not capture local video audio.',error);toast("Could not share this video's audio. Try Share screen instead.")}
}
function resumeFileAudio(){if(fileAudioContext?.state==='suspended')fileAudioContext.resume().catch(error=>{console.warn('Could not resume local video audio.',error);toast('The browser blocked audio sharing. Try pressing Play in the room.')})}
const updateFileNotice=()=>{
  const owner=isLocalFile(state?.v)?fileOwner(state.v):-1,waiting=owner>=0&&owner!==seat&&!(liveFrom===owner&&activeLocalFileId===state.v&&lv.srcObject);
  fileNotice.hidden=!waiting;
  if(waiting)fileNotice.textContent=`Waiting for ${seats[owner]?.name||'the uploader'} to stream the local video.`
};
window.KalisiFileUI={wait:updateFileNotice};
const filePicker=document.createElement('input');filePicker.type='file';filePicker.accept='video/*';filePicker.hidden=true;filePicker.setAttribute('aria-label','Choose a local video');document.body.append(filePicker);
let screenClickTimer=null;const singleScreenClick=$('screen').onclick;
$('screen').onclick=e=>{clearTimeout(screenClickTimer);if(e.detail>1)return;screenClickTimer=setTimeout(()=>singleScreenClick?.call($('screen'),e),220)};
$('screen').addEventListener('dblclick',e=>{if(e.target.closest?.('button,input,summary'))return;e.preventDefault();e.stopPropagation();clearTimeout(screenClickTimer);filePicker.click()});
function showLive(from,stream,localId=null){
  const peer=Number(from);liveFrom=Number.isInteger(peer)?peer:from;activeLocalFileId=localId;live.hidden=false;lv.muted=liveFrom===seat;
  live.querySelector('b').textContent=localId?'● LIVE LOCAL VIDEO':'● LIVE TAB SHARE';
  live.querySelector('p').textContent=stream?(localId?"Shared from the uploader's local file":''):'You are sharing a tab. Keep this Kalisi tab open.';
  if(stream&&localId&&liveFrom!==seat&&!stream.getAudioTracks().length)toast('The uploader is sharing this video without an audio track');
  if(stream&&lv.srcObject!==stream){lv.srcObject=stream;lv.volume=$('vol').value/100;if(!localId)player?.pauseVideo?.();lv.play().catch(()=>toast('Tap the screen to start the stream'));stream.getVideoTracks()[0]?.addEventListener('ended',()=>{if(liveFrom===peer&&lv.srcObject===stream)hideLive()},{once:true})}
  updateFileNotice()
}
function hideLive(){liveFrom=null;activeLocalFileId=null;live.hidden=true;lv.srcObject=null;updateFileNotice()}
// Share quality picker in the room's gear menu
const QUALITY={
  '480':{label:'480p (smoothest)',height:480,bitrate:1500000,keep:'maintain-framerate'},
  '720':{label:'720p (recommended)',height:720,bitrate:3500000,keep:'maintain-resolution'},
  '1080':{label:'1080p (needs fast upload)',height:1080,bitrate:6000000,keep:'maintain-resolution'}
};
let shareQuality='720';
try{const saved=localStorage.getItem('kalisi-share-quality');if(QUALITY[saved])shareQuality=saved}catch(error){console.warn('Could not read the share quality.',error)}
(()=>{
  const menu=document.querySelector('#more .pop');if(!menu)return;
  const label=document.createElement('label'),pick=document.createElement('select');label.textContent='Share quality ';pick.id='shareQuality';
  for(const[key,q]of Object.entries(QUALITY))pick.add(new Option(q.label,key));
  pick.value=shareQuality;
  pick.onchange=()=>{shareQuality=pick.value;
    try{localStorage.setItem('kalisi-share-quality',shareQuality)}catch(error){console.warn('Could not save the share quality.',error)}
    shareCalls.forEach(call=>call.tune?.())};
  label.append(pick);menu.append(label)
})();
// H.264 can use the laptop's video chip, which leaves more power for frame rate
function preferH264(call){
  const codecs=globalThis.RTCRtpSender?.getCapabilities?.('video')?.codecs;if(!codecs)return;
  const sorted=[...codecs].sort((a,b)=>(b.mimeType==='video/H264')-(a.mimeType==='video/H264'));
  for(const t of call.peerConnection?.getTransceivers()||[])
    if(t.sender.track?.kind==='video')try{t.setCodecPreferences(sorted)}catch(error){console.warn('Could not prefer H.264.',error)}
}
// Keep the picture sharp: if the connection or computer struggles, drop frames before pixels
function smoothVideo(call){
  const pc=call.peerConnection;if(!pc)return;
  const tune=()=>{
    if(pc.connectionState!=='connected')return;
    for(const sender of pc.getSenders()){
      if(sender.track?.kind!=='video')continue;
      const settings=sender.getParameters();if(!settings.encodings?.length)continue;
      const q=QUALITY[shareQuality],height=sender.track.getSettings().height||720;
      settings.encodings[0].maxBitrate=q.bitrate;settings.encodings[0].maxFramerate=30;
      settings.encodings[0].scaleResolutionDownBy=Math.max(1,height/q.height);
      settings.degradationPreference=q.keep;
      sender.setParameters(settings).catch(error=>console.warn('Could not tune the shared video.',error))
    }
  };
  call.tune=tune;pc.addEventListener('connectionstatechange',tune);tune()
}
function callShare(i){
  if(!shareStream||+i===seat||shareCalls.some(call=>call.peer===vid(i)))return;
  const metadata={share:seat};if(localFileShare&&localFileId)metadata.localFile=localFileId;
  try{const c=voice.call(vid(i),shareStream,{metadata});if(c){shareCalls.push(c);preferH264(c);smoothVideo(c);const forget=()=>{shareCalls=shareCalls.filter(call=>call!==c)};c.on('close',forget);c.on('error',error=>{forget();console.warn('Could not send the shared video.',error)})}}
  catch(error){console.error('Could not connect to share the video.',error);toast('Could not connect to share the video. Check your connection.')}
}
function stopShare(){
  if(!shareStream)return;
  shareStream.getTracks().forEach(t=>t.stop());shareStream=null;localFileShare=false;localFileId=null;
  fileAudioOutput?.disconnect();fileAudioOutput=null;
  shareCalls.forEach(c=>c.close());shareCalls=[];sync.emit({k:'share',on:0});hideLive();shareUI(false)
}
window.KalisiSharing={stop:stopShare};
function clearPendingFile(){
  if(!pendingFileHandlers)return;
  const video=$('file');video.removeEventListener('loadedmetadata',pendingFileHandlers.loaded);video.removeEventListener('error',pendingFileHandlers.error);
  if(pendingLocalFileId&&pendingLocalFileId!==loadedLocalFileId)window.KalisiLocalFiles.revoke(pendingLocalFileId);
  pendingFileHandlers=null;pendingLocalFileId=null
}
function streamLocalFile(file){
  if(locked())return;
  if(liveFrom!=null&&liveFrom!==seat)return toast('Someone else is sharing right now');
  if(!file.type.startsWith('video/')&&!/\.(mp4|webm|mov|m4v|ogv|ogg|mkv|avi)$/i.test(file.name))return toast('Choose a video file to watch together');
  if(typeof $('file').captureStream!=='function'&&typeof $('file').mozCaptureStream!=='function')return toast('This browser cannot stream local videos. Use Share screen instead.');
  fileNotice.hidden=true;
  if(shareStream)stopShare();
  clearPendingFile();
  const previousState=state,previousFileId=loadedLocalFileId;
  const id=`kalisi-file:${seat}:${window.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}`;
  const url=window.KalisiLocalFiles.register(id,file),video=$('file');pendingLocalFileId=id;localFileId=id;
  const failed=()=>{
    if(state?.v!==id)return clearPendingFile();
    console.error('The selected local video could not be decoded.',video.error);
    toast('This video format could not be played. Try an MP4 or WebM file.');
    fileNotice.textContent='This video could not be played in this browser. Try another format.';fileNotice.hidden=false;
    const message=fileNotice.textContent;setTimeout(()=>{if(fileNotice.textContent===message)fileNotice.hidden=true},5000);
    clearPendingFile();
    localFileId=loadedLocalFileId;
    if(previousState)sync.set('live/state',previousState);
    else sync.set('live/state',{v:'',web:false,playing:false,time:0,at:sync.now(),by:name()})
  };
  const loaded=()=>{
    if(state?.v!==id)return clearPendingFile();
    if(loadedLocalFileId===id&&localFileShare)return;
    let stream;
    try{
      const capture=video.captureStream||video.mozCaptureStream;stream=capture.call(video);
      if(!stream.getVideoTracks().length)throw new Error('The local video produced no video track.');
    }catch(error){console.error('Could not capture the local video.',error);toast('Could not stream this video. Try Share screen instead.');failed();return}
    video.removeEventListener('error',failed);
    loadedLocalFileId=id;pendingLocalFileId=null;pendingFileHandlers=null;
    if(previousFileId&&previousFileId!==id)window.KalisiLocalFiles.revoke(previousFileId);
    localFileId=id;localFileShare=true;shareStream=stream;
    stream.getVideoTracks()[0].addEventListener('ended',()=>{if(localFileId===id)stopShare()},{once:true});
    video.addEventListener('ended',()=>{if(localFileId===id&&seat===fileOwner(id))send({playing:false,time:video.duration})},{once:true});
    includeFileAudio(video,stream);
    showLive(seat,stream,id);shareUI(true);Object.keys(seats).forEach(callShare);sync.emit({k:'share',on:1});
    const duration=Number.isFinite(video.duration)?video.duration:0;
    if(duration&&state.duration!==duration)sync.set('live/state',{...state,duration})
  };
  pendingFileHandlers={loaded,error:failed};
  video.addEventListener('loadedmetadata',loaded,{once:true});video.addEventListener('error',failed,{once:true});
  sync.set('live/state',{v:id,web:false,playing:false,time:0,at:sync.now(),by:name(),duration:0});
  if(video.readyState>=1&&video.currentSrc===url)loaded()
}
filePicker.addEventListener('change',()=>{const file=filePicker.files?.[0];filePicker.value='';if(file)streamLocalFile(file)});
const openLocalVideo=()=>filePicker.click();
const openFileButton=el('button','',$('more').querySelector('.pop'));openFileButton.id='openLocalVideo';openFileButton.textContent='Open local video';openFileButton.onclick=openLocalVideo;
shareBtn.onclick=async()=>{if(shareStream)return stopShare();
  if(!navigator.mediaDevices?.getDisplayMedia)return toast('Sharing needs a desktop browser');
  if(liveFrom!=null)return toast('Someone is already sharing');
  try{shareStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30,max:60},width:{ideal:1920},height:{ideal:1080}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},preferCurrentTab:false})}
  catch(error){if(error.name==='NotAllowedError'||error.name==='AbortError')return;console.error('Could not start screen sharing.',error);toast('Could not start screen sharing. Check your browser permissions.');return}
  if(!shareStream.getAudioTracks().length)toast('No sound: stop, then share again with “Share tab audio” on');
  shareStream.getVideoTracks()[0].contentHint='motion';shareStream.getVideoTracks()[0].onended=stopShare;if(state?.playing)send({playing:false});player?.pauseVideo?.();
  showLive(seat,shareStream);shareUI(true);Object.keys(seats).forEach(callShare);sync.emit({k:'share',on:1})};
const evShare=onEvent;onEvent=e=>{evShare(e);if(e.k!=='share'||e.s===seat)return;if(e.on){liveFrom=e.s;toast((seats[e.s]?.name||'A friend')+(isLocalFile(state?.v)&&fileOwner(state.v)===e.s?' started sharing a local video':' started sharing a tab'))}else if(e.s===liveFrom)hideLive()};
const seatShare=onSeats;onSeats=()=>{seatShare();const now=Object.keys(seats);now.filter(i=>!shareKnown.includes(i)).forEach(i=>setTimeout(()=>callShare(i),2000));shareKnown=now;if(liveFrom!=null&&!seats[liveFrom])hideLive()};
$('vol').addEventListener('input',e=>lv.volume=e.target.value/100);$('mute').addEventListener('click',()=>lv.muted=liveFrom===seat||!lv.muted);
// Remote control: friends' buttons drive the shared tab through the sharer's extension
let remote=false,rPlaying=true,rSent=0;
const WANT={play:'play',pause:'pause',back:'go back 10s',fwd:'skip ahead 10s',seek:'seek'},mayControl=who=>!state?.lock||order()[0]==who;
function doRc(c,from,time){
  if(!mayControl(from))return;
  if(localFileShare&&shareStream&&state?.v===localFileId){
    if(c==='play')send({playing:true});else if(c==='pause')send({playing:false});
    else if(c==='back')send({time:Math.max(0,expected()-10)});else if(c==='fwd')send({time:expected()+10});
    else if(c==='seek'&&Number.isFinite(time))send({time:Math.max(0,time)});
    return
  }
  if(remote)postMessage({kalisi:'out',m:{t:'remote',c,time}},'*');
  else toast((seats[from]?.name||'A friend')+' wants to '+WANT[c])
}
function rc(c){
  if(!mayControl(seat))return toast('Host only mode is on');
  if(isLocalFile(state?.v)){
    const owner=fileOwner(state.v);
    if(owner===seat&&localFileShare&&shareStream)return doRc(c,seat);
    if(owner!==seat){if(liveFrom!==owner||activeLocalFileId!==state.v)return toast('Waiting for the uploader to share the video');return sync.emit({k:'rc',c})}
  }
  if(liveFrom===seat)doRc(c,seat);else if(liveFrom!=null)sync.emit({k:'rc',c})
}
const playBase=$('play').onclick;$('play').onclick=()=>{
  if(isLocalFile(state?.v)){const action=state.playing?'pause':'play';if(fileOwner(state.v)!==seat||localFileShare)return rc(action);return playBase()}
  return liveFrom!=null?rc(rPlaying?'pause':'play'):playBase()
};
const jumpShared=amount=>{
  if(state?.web){
    sync.set('live/state',{...state,time:Math.max(0,expected()+amount),at:sync.now(),by:name()});
    return
  }
  if(isLocalFile(state?.v)){if(fileOwner(state.v)===seat&&!localFileShare)return jump(amount);return rc(amount<0?'back':'fwd')}
  return liveFrom!=null?rc(amount<0?'back':'fwd'):jump(amount)
};
$('back10').onclick=()=>jumpShared(-10);$('fwd10').onclick=()=>jumpShared(10);
const setPlaying=p=>{rPlaying=p;$('playLabel').textContent=p?'Pause':'Play'};
const evRc=onEvent;onEvent=e=>{evRc(e);if(e.k==='rc'&&shareStream)doRc(e.c,e.s,e.time);if(e.k==='rs'&&e.s===liveFrom)setPlaying(e.playing)};
addEventListener('message',e=>{const d=e.data;if(e.source!==window)return;if(d?.kalisi==='hello'){const button=$('getRemote');button.setAttribute('aria-label','Remote control connected');button.title='Remote control connected';button.classList.add('connected');const caption=button.querySelector('.visually-hidden');if(caption)caption.textContent='Remote control connected';else button.textContent='Remote connected'}
  if(d?.kalisi!=='in'||d.m.t!=='rstate'||!shareStream)return;remote=true;if(d.m.playing!==rPlaying||Date.now()-rSent>3000){rSent=Date.now();sync.emit({k:'rs',playing:d.m.playing})}setPlaying(d.m.playing)});
$('getRemote').onclick=()=>$('getx').showModal();
addEventListener('pagehide',()=>{shareStream?.getTracks().forEach(track=>track.stop());shareStream=null;clearPendingFile();if(loadedLocalFileId)window.KalisiLocalFiles.revoke(loadedLocalFileId);fileAudioOutput?.disconnect();fileAudioSource?.disconnect();if(fileAudioContext&&fileAudioContext.state!=='closed')fileAudioContext.close().catch(error=>console.warn('Could not close the local audio context.',error))});
