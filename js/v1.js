// Mic, cursors, popcorn, typing, host tools, queue board, timeline, themes, sounds
let voice,mic,cameraStream,want=false,ptt=false,known=[],target,ac,tc=0,tt=0;const orbs={},heard={},blockedAudio=new Set(),audioCalls=new Map(),cameraCalls=new Map(),cameraTiles=new Map();
const el=(tag,cls,p)=>{const d=document.createElement(tag);d.className=cls;p?.append(d);return d};
const vid=i=>'vinu-cinema-'+room+'-v'+i;
const cameraTray=el('div','camera-tray');cameraTray.id='cameraTray';cameraTray.hidden=true;cameraTray.setAttribute('role','region');cameraTray.setAttribute('aria-label','Room cameras');$('stage').append(cameraTray);
// Click a friend's camera to make it the big one; click it again (or your own) to go back to yours
cameraTray.onclick=e=>{const t=e.target.closest('.camera-tile');if(!t)return;const pick=!t.classList.contains('big')&&+t.dataset.seat!==seat;
  cameraTray.querySelector('.big')?.classList.remove('big');if(pick)t.classList.add('big')};
const cameraButton=document.createElement('button');cameraButton.id='camera';cameraButton.type='button';cameraButton.setAttribute('aria-pressed','false');$('mic').after(cameraButton);
function updateCameraButton(){const active=!!cameraStream,label=active?'Turn camera off':'Turn camera on';cameraButton.setAttribute('aria-label',label);cameraButton.title=label;cameraButton.setAttribute('aria-pressed',String(active));cameraButton.classList.toggle('on',active);
  if(window.lucide&&window.KalisiControls)window.KalisiControls.setIconControl(cameraButton,active?'video':'video-off',label);else cameraButton.textContent=active?'Camera on':'Camera'}
function showCamera(i,stream){
  const key=String(i);let tile=cameraTiles.get(key);
  if(!tile){tile=el('div','camera-tile',cameraTray);tile.dataset.seat=key;const video=el('video','',tile);video.autoplay=true;video.playsInline=true;video.muted=true;
    video.setAttribute('aria-label',+i===seat?'Your camera preview':`${seats[i]?.name||'Guest'} camera`);
    el('span','camera-name',tile).textContent=+i===seat?'You':seats[i]?.name||'Guest';cameraTiles.set(key,tile)}
  const video=tile.querySelector('video');if(video.srcObject!==stream)video.srcObject=stream;cameraTray.hidden=false;$('stage').classList.add('with-cameras');
  video.play().catch(error=>{if(error.name!=='AbortError')console.warn('Could not play a camera stream.',error)})
}
function removeCamera(i){const key=String(i),tile=cameraTiles.get(key);if(!tile)return;tile.querySelector('video').srcObject=null;tile.remove();cameraTiles.delete(key);cameraTray.hidden=!cameraTiles.size;$('stage').classList.toggle('with-cameras',cameraTiles.size>0)}
const sendMedia=(i,stream,metadata,calls)=>{
  const key=String(i);if(!stream||!voice||+i===seat||calls.has(key))return;
  let connection;
  try{connection=metadata?voice.call(vid(key),stream,{metadata}):voice.call(vid(key),stream)}
  catch(error){console.warn(metadata?'Could not start a camera connection.':'Could not start a voice connection.',error);if(!metadata)toast('Could not start voice. Check your connection and try again.');return}
  if(!connection)return;
  const forget=()=>{if(calls.get(key)===connection)calls.delete(key)};
  calls.set(key,connection);connection.on('close',forget);
  connection.on('error',error=>{forget();console.warn(metadata?'Camera connection failed.':'Voice connection failed.',error);if(!metadata)toast('Voice connection failed. Check your connection and microphone permission.')})
};
const callAudio=i=>sendMedia(i,mic,null,audioCalls),callCamera=i=>sendMedia(i,cameraStream,{camera:seat},cameraCalls);
const call=i=>{callAudio(i);callCamera(i)};
function playIncomingAudio(peer,stream){
  const audio=heard[peer]||(heard[peer]=new Audio());
  audio.autoplay=true;audio.playsInline=true;audio.muted=false;audio.volume=1;
  if(audio.srcObject!==stream)audio.srcObject=stream;
  audio.play().then(()=>blockedAudio.delete(peer)).catch(error=>{
    if(error.name==='NotAllowedError'){blockedAudio.add(peer);toast('Incoming voice is blocked by the browser. Click once to enable audio.')}
    else console.warn('Could not play incoming voice audio.',error)
  })
}
function resumeBlockedAudio(){
  for(const peer of blockedAudio){const audio=heard[peer];if(audio)audio.play().then(()=>blockedAudio.delete(peer)).catch(error=>{
    if(error.name!=='NotAllowedError')console.warn('Could not resume incoming voice audio.',error)
  })}
}
addEventListener('pointerdown',resumeBlockedAudio,{capture:true});
addEventListener('keydown',resumeBlockedAudio,{capture:true});
function startVoice(){voice=new Peer(vid(seat));
  voice.on('open',()=>{Object.keys(seats).forEach(call);if(typeof callShare==='function')Object.keys(seats).forEach(callShare)});
  voice.on('call',c=>{
    const from=Object.keys(seats).find(i=>c.peer===vid(i));if(from===undefined)return c.close();c.answer();
    if(c.metadata&&'share'in c.metadata){if(+c.metadata.share!==+from)return c.close();c.on('stream',s=>showLive(from,s,c.metadata.localFile||null));c.on('close',()=>{if(liveFrom===+from)hideLive()});return}
    if(c.metadata&&'camera'in c.metadata){if(+c.metadata.camera!==+from)return c.close();c.on('stream',s=>showCamera(from,s));c.on('close',()=>removeCamera(from));return}
    c.on('stream',s=>playIncomingAudio(c.peer,s));
    c.on('close',()=>{const audio=heard[c.peer];audio?.pause();if(audio)audio.srcObject=null;delete heard[c.peer];blockedAudio.delete(c.peer)})
  });
  voice.on('error',error=>{if(error.type==='unavailable-id'){audioCalls.forEach(c=>c.close());cameraCalls.forEach(c=>c.close());audioCalls.clear();cameraCalls.clear();voice.destroy();setTimeout(startVoice,3000)}
    else console.warn('Voice connection failed.',error)})
}
let cameraStarting=false;
function stopCamera(){
  if(!cameraStream)return;
  const stream=cameraStream;cameraStream=null;cameraCalls.forEach(c=>c.close());cameraCalls.clear();
  stream.getTracks().forEach(track=>track.stop());removeCamera(seat);updateCameraButton()
}
async function setCamera(on){
  if(!on){stopCamera();return}
  if(cameraStream||cameraStarting)return;
  if(!navigator.mediaDevices?.getUserMedia){toast('Camera access needs a secure browser connection.');return}
  cameraStarting=true;cameraButton.disabled=true;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:360},frameRate:{ideal:20,max:24}},audio:false});
    if(!stream.getVideoTracks().length){stream.getTracks().forEach(track=>track.stop());throw new Error('No camera track was returned.')}
    cameraStream=stream;showCamera(seat,stream);
    stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(cameraStream===stream)stopCamera()},{once:true}));
    Object.keys(seats).forEach(callCamera)
  }catch(error){console.error('Could not start the camera.',error);toast(error.name==='NotAllowedError'?'Camera permission was denied.':'Could not start the camera. Check browser permissions and the device.')}
  finally{cameraStarting=false;cameraButton.disabled=false;updateCameraButton()}
}
cameraButton.onclick=()=>setCamera(!cameraStream);updateCameraButton();addEventListener('pagehide',stopCamera);
async function setMic(on){want=on;
  if(on&&!mic){
    if(!navigator.mediaDevices?.getUserMedia){want=false;return toast('Microphone access needs HTTPS or localhost in a supported browser.')}
    try{
      mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
      const tracks=mic.getAudioTracks();
      if(!tracks.length)throw new Error('The browser returned no microphone audio track.');
      tracks.forEach(track=>{track.enabled=true});
    }catch(error){mic?.getTracks().forEach(track=>track.stop());mic=null;console.error('Could not start the microphone.',error);want=false;return toast(error.name==='NotAllowedError'?'Microphone permission was denied. Check the browser site permission.':error.name==='NotFoundError'?'No microphone was found. Check your device.':'Could not start the microphone. Check your device and browser permission.')}
    const stream=mic;
    stream.getAudioTracks().forEach(track=>track.addEventListener('ended',()=>{if(mic===stream){mic=null;want=false;audioCalls.forEach(c=>c.close());audioCalls.clear();$('mic').classList.remove('on');toast('Microphone disconnected')}},{once:true}));
    Object.keys(seats).forEach(callAudio);toast('Microphone is live')
  }
  if(!want&&mic){const stream=mic;mic=null;audioCalls.forEach(c=>c.close());audioCalls.clear();stream.getTracks().forEach(t=>t.stop())}
  $('mic').classList.toggle('on',!!mic)}
function onSeats(){const now=Object.keys(seats);now.filter(i=>!known.includes(i)).forEach(i=>setTimeout(()=>call(i),1500));
  for(const key of cameraTiles.keys())if(+key!==seat&&!seats[key])removeCamera(key);
  known=now}
$('mic').onclick=()=>setMic(!mic);
addEventListener('keydown',e=>{if(e.key==='v'&&!e.repeat&&!mic&&voice&&!e.target.matches('input')){ptt=true;setMic(true)}});
addEventListener('keyup',e=>{if(e.key==='v'&&ptt){ptt=false;setMic(false)}});

function pop(x,power){const s=$('stage');for(let n=0;n<5+power*12;n++){const d=el('i','kernel',s);d.textContent='🍿';
  let px=s.clientWidth*x,py=s.clientHeight-20,vx=(Math.random()-.5)*9,vy=-(8+power*9+Math.random()*4),life=110;
  (function f(){vy+=.45;px+=vx;py+=vy;if(py>s.clientHeight-20){py=s.clientHeight-20;vy*=-.4;vx*=.8}d.style.transform=`translate(${px}px,${py}px)`;--life?requestAnimationFrame(f):d.remove()})()}}
$('stage').onpointermove=e=>{if(!sync||Date.now()-tc<100)return;tc=Date.now();const r=$('stage').getBoundingClientRect();sync.emit({k:'cur',x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height})};
$('say').addEventListener('input',()=>{if(Date.now()-tt>1500){tt=Date.now();sync.emit({k:'type'})}});

function onEvent(e){const host=e.s==order()[0];
  if(e.k==='pop')pop(e.x,e.p);
  if(e.k==='cur'&&e.s!==seat){const o=orbs[e.s]||(orbs[e.s]=el('i','orb',$('stage')));o.hidden=false;o.style.cssText=`left:${e.x*100}%;top:${e.y*100}%;background:${COL[e.s]};color:${COL[e.s]}`;clearTimeout(o.t);o.t=setTimeout(()=>o.hidden=true,3000)}
  if(e.k==='type'&&e.s!==seat){const t=$('typing');t.textContent=(seats[e.s]?.name||'Someone')+' is typing…';t.style.color=COL[e.s];clearTimeout(t.t);t.t=setTimeout(()=>t.textContent='',2000)}
  if(host&&e.to===seat){if(e.k==='mute'){setMic(false);toast('The host muted your mic')}if(e.k==='kick'){toast('The host removed you from the room');sync.remove();setTimeout(()=>location.href='./',2000)}}}
$('seats').onclick=e=>{const i=e.target.dataset.i;if(i===undefined||+i===seat||order()[0]!=seat)return;target=+i;$('who').textContent=seats[i].name;$('usher').showModal()};
for(const k of['mute','kick'])$('do-'+k).onclick=()=>sync.emit({k,to:target});

const move=(a,b)=>{const q=[...state.q];q.splice(b,0,...q.splice(a,1));send({q})};
function board(){const l=$('posters');l.textContent=state?.q?.length?'':'Nothing queued yet';
  (state?.q||[]).forEach((id,i)=>{const b=el('button','poster',l),yt=!id.startsWith('https:');b.draggable=true;
    if(yt)el('img','',b).src=`https://i.ytimg.com/vi/${id}/mqdefault.jpg`;b.append(`${i+1}. ${yt?'YouTube video':id.split('/').pop()}`);
    b.onclick=()=>move(i,0);b.ondragstart=e=>e.dataTransfer.setData('text',i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();move(+e.dataTransfer.getData('text'),i)}})}
$('soon').onclick=()=>{board();$('board').showModal()};

let shown;const reelBase=onReel;
onReel=s=>{reelBase(s);if($('board').open)board();if(shown===s.v)return;shown=s.v;const m=$('marks');m.textContent='';
  m.style.backgroundImage=!s.v||s.v.startsWith('https:')||s.v.startsWith('kalisi-file:')?'none':[1,2,3].map(n=>`url(https://i.ytimg.com/vi/${s.v}/${n}.jpg)`).join()};
function mark(s){const d=ytReady&&player.getDuration();if(!d)return;const i=el('i','',$('marks'));i.style.left=player.getCurrentTime()/d*100+'%';i.style.background=COL[s]}

addEventListener('click',e=>{if(!e.target.closest('button,summary'))return;navigator.vibrate?.(10);if($('quiet').checked)return;
  ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=520;g.gain.value=.03;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.05)});
