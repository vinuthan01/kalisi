// Draw on screen. Points are stored as 0..1 of the video picture, so they match on every screen size.
(()=>{
const screenBox=$('screen'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),strokes=new Map(),LIFE=8000;
canvas.id='drawLayer';screenBox.append(canvas);
let colour=null,size=.004,keep=false,current=null,batch=[],frame=0;
const inks=[...new Set([...COL,'#FFFFFF'])];

// Where the picture really is inside the screen (without the black bars)
function place(){
  const video=!$('live').hidden?$('live').querySelector('video'):!$('file').hidden?$('file'):null;
  const ratio=video?.videoWidth?video.videoWidth/video.videoHeight:16/9,W=screenBox.clientWidth,H=screenBox.clientHeight;
  const w=Math.min(W,H*ratio),h=w/ratio,dpr=devicePixelRatio||1;
  Object.assign(canvas.style,{left:(W-w)/2+'px',top:(H-h)/2+'px',width:w+'px',height:h+'px'});
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
}
function paint(){
  frame=0;place();const W=canvas.width,H=canvas.height,now=Date.now();ctx.clearRect(0,0,W,H);
  for(const[id,s]of strokes){
    const left=s.keep?LIFE:LIFE-(now-s.at);if(left<=0){strokes.delete(id);continue}
    ctx.globalAlpha=Math.min(1,left/1000);ctx.strokeStyle=s.c;ctx.lineWidth=Math.max(2,s.w*W);ctx.lineCap=ctx.lineJoin='round';
    ctx.beginPath();s.pts.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H));
    if(s.pts.length===1)ctx.lineTo(s.pts[0][0]*W+.1,s.pts[0][1]*H);ctx.stroke()
  }
  if(strokes.size)redraw()
}
const redraw=()=>{frame||=requestAnimationFrame(paint)};
new ResizeObserver(redraw).observe(screenBox);

function add(e){
  let s=strokes.get(e.id);if(!s)strokes.set(e.id,s={s:e.s,c:e.c,w:e.w,keep:e.keep,pts:[]});
  if(s.s!==e.s)return;s.pts.push(...e.pts);s.at=Date.now();redraw()
}
const base=onEvent;
onEvent=e=>{base(e);
  if(e.k==='draw'&&e.s!==seat)add(e);
  if(e.k==='dundo'&&strokes.get(e.id)?.s===e.s)strokes.delete(e.id);
  if(e.k==='dclr')for(const[id,s]of strokes)if(s.s===e.s)strokes.delete(id);
  if(e.k==='dall'&&e.s==order()[0])strokes.clear();
  redraw()
};

const point=e=>{const r=canvas.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(n=>Math.round(Math.min(1,Math.max(0,n))*10000)/10000)};
function send(){if(!current||!batch.length)return;sync.emit({k:'draw',...current,pts:batch.splice(0)})}
setInterval(send,80);
const push=e=>{const p=point(e);batch.push(p);add({...current,s:seat,pts:[p]})};
canvas.onpointerdown=e=>{if(!e.isPrimary||e.button)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);
  $('room').classList.add('stroking');$('room').classList.remove('deck-near');
  current={id:seat+'-'+Date.now(),c:colour||COL[seat],w:size,keep};push(e)};
canvas.onpointermove=e=>{if(current){e.stopPropagation();if(e.isPrimary)push(e)}};
canvas.onpointerup=canvas.onpointercancel=()=>{send();current=null;$('room').classList.remove('stroking')};
// Moving or tapping on the picture while drawing must not wake the timeline box or chat
canvas.addEventListener('mousemove',e=>e.stopPropagation());
canvas.addEventListener('pointerdown',e=>e.stopPropagation());
const exit=document.createElement('button');exit.id='drawExit';exit.type='button';exit.textContent='Done drawing';exit.onclick=()=>setDraw(false);$('room').append(exit);
// Drawing must not pause the video or open the file picker
canvas.onclick=canvas.ondblclick=e=>e.stopPropagation();

const button=document.createElement('button');button.id='drawBtn';button.type='button';button.textContent='Draw';
$('emo').closest('details').after(button);
window.KalisiControls?.setIconControl(button,'pencil','Draw on screen (D)');
const bar=document.createElement('div');bar.id='drawBar';bar.hidden=true;$('room').querySelector('.deck').prepend(bar);
const make=(text,fn,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls||'';b.onclick=()=>fn(b);bar.append(b);return b};
const press=(list,one)=>list.forEach(b=>b.setAttribute('aria-pressed',String(b===one)));
const swatches=inks.map((ink,i)=>{const b=make('',b=>{colour=ink;press(swatches,b)},'swatch');b.style.setProperty('--c',ink);b.setAttribute('aria-label','Pen colour '+(i+1));return b});
const pens=[['Thin',.004],['Thick',.012]].map(([name,w])=>make(name,b=>{size=w;press(pens,b)}));press(pens,pens[0]);
make('Keep',b=>{keep=!keep;b.setAttribute('aria-pressed',String(keep))}).setAttribute('aria-pressed','false');
make('Undo',()=>{const id=[...strokes].filter(([,s])=>s.s===seat).pop()?.[0];if(!id)return;strokes.delete(id);sync.emit({k:'dundo',id});redraw()});
make('Clear mine',()=>{for(const[id,s]of strokes)if(s.s===seat)strokes.delete(id);sync.emit({k:'dclr'});redraw()});
make('Clear all',()=>{if(order()[0]!=seat)return toast('Only the host can clear all');strokes.clear();sync.emit({k:'dall'});redraw()});
make('Done',()=>setDraw(false));
function setDraw(on){
  if(seat<0)return;
  $('room').classList.toggle('drawing',on);bar.hidden=!on;button.classList.toggle('on',on);button.setAttribute('aria-pressed',String(on));
  if(on){const i=colour?inks.indexOf(colour):seat;press(swatches,swatches[i]);redraw()}else{send();current=null}
}
button.onclick=()=>setDraw(bar.hidden);
addEventListener('keydown',e=>{if(e.target.matches('input,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key.toLowerCase()==='d')setDraw(bar.hidden);else if(e.key==='Escape'&&!bar.hidden)setDraw(false)});
})();

// While drawing, the chat box comes up when the pointer goes near it
(()=>{const room=$('room'),send=room.querySelector('#chat .send');
room.addEventListener('pointermove',e=>{const r=send.getBoundingClientRect(),gap=40;
  room.classList.toggle('chat-near',e.clientX>r.left-gap&&e.clientX<r.right+gap&&e.clientY>r.top-gap&&e.clientY<r.bottom+gap)})})();
