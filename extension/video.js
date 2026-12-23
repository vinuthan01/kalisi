// Runs in every frame: syncs the main <video> and shows the chat overlay
const api=globalThis.browser||chrome;let quiet=0,on=true,box,list,input;
const main=()=>[...document.querySelectorAll('video')].filter(v=>v.offsetWidth>200).sort((a,b)=>b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight)[0];
for(const e of['play','pause','seeked','ratechange'])addEventListener(e,ev=>{const v=ev.target;if(Date.now()>quiet&&v===main())api.runtime.sendMessage({t:'ev',playing:!v.paused,time:v.currentTime,rate:v.playbackRate})},true);
const attach=()=>box&&(document.fullscreenElement||document.documentElement).append(box);
document.addEventListener('fullscreenchange',attach);
function ui(){if(box)return;api.storage.local.get('chat').then(o=>{on=o.chat!==false;list.hidden=input.hidden=!on});
  box=document.createElement('div');box.style.cssText='position:fixed;left:12px;bottom:90px;width:min(300px,40vw);z-index:2147483647;pointer-events:none;font:14px system-ui;color:#fff';
  const r=box.attachShadow({mode:'open'});
  r.innerHTML='<style>p{background:#000c;border-radius:10px;padding:6px 10px;margin:4px 0;overflow-wrap:anywhere}input,button{pointer-events:auto;font:inherit;color:#fff;background:#000c;border:1px solid #fff4;border-radius:10px;padding:8px}input{width:100%;box-sizing:border-box}</style><div id=l></div><input placeholder="Chat (Enter)"><button>Chat on/off</button>';
  list=r.getElementById('l');input=r.querySelector('input');
  for(const k of['keydown','keyup','keypress'])input.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Enter'&&input.value.trim()){api.runtime.sendMessage({t:'say',text:input.value.trim()});input.value=''}});
  r.querySelector('button').onclick=()=>{on=!on;list.hidden=input.hidden=!on;api.storage.local.set({chat:on})}}
let watching;const report=()=>{const v=main();if(v)api.runtime.sendMessage({t:'rstate',playing:!v.paused,time:v.currentTime,duration:Number.isFinite(v.duration)?v.duration:0,rate:v.playbackRate})};
api.runtime.onMessage.addListener(m=>{
  if(m.t==='watch'){watching=watching||setInterval(report,1000);return}
  if(m.t==='remote'){const v=main();if(!v)return;quiet=Date.now()+900;if(m.c==='play')v.play().catch(error=>console.warn('Remote play was blocked by the site or browser.',error));else if(m.c==='pause')v.pause();else if(m.c==='seek'&&Number.isFinite(m.time))v.currentTime=Math.min(v.duration||Infinity,Math.max(0,m.time));else if(m.c==='back')v.currentTime=Math.max(0,v.currentTime-10);else if(m.c==='fwd')v.currentTime=Math.min(v.duration||Infinity,v.currentTime+10);setTimeout(report,200);return}
  if(m.t==='chat'){if(!main())return;ui();attach();if(!on)return;const p=document.createElement('p');p.textContent=m.name+': '+m.text;p.style.borderLeft='4px solid '+m.color;list.append(p);setTimeout(()=>p.remove(),8000);return}
  const v=main();if(m.t!=='cmd'||!v)return;ui();attach();
  const seek=Math.abs(v.currentTime-m.time)>1.5,flip=m.playing===v.paused,rate=v.playbackRate!==m.rate;if(!(seek||flip||rate))return;
  quiet=Date.now()+900;if(seek&&Number.isFinite(m.time))v.currentTime=Math.min(v.duration||Infinity,Math.max(0,m.time));if(Number.isFinite(m.rate)&&m.rate>0)v.playbackRate=m.rate;m.playing?v.play().catch(error=>console.warn('Website video playback was blocked by the site or browser.',error)):v.pause()});
