// Colour theme picker: changes only the accent colour, saved on this device
(()=>{
const THEMES=[['persimmon','Persimmon','#E85D35'],['chartreuse','Chartreuse','#C8E636'],['teal','Cerulean teal','#1A6B72'],['ochre','Ochre','#D49B2A'],['plum','Plum','#4A2545'],['sage','Sage','#9AB8A3']];
const root=document.documentElement,menu=document.createElement('div');
menu.id='accentMenu';menu.className='accent-menu';menu.popover='auto';menu.setAttribute('aria-label','Colour themes');
const current=()=>root.dataset.accent||'persimmon';
const mark=()=>{for(const b of menu.children)b.setAttribute('aria-pressed',String(b.dataset.accent===current()))};
for(const[id,name,colour]of THEMES){
  const b=document.createElement('button'),dot=document.createElement('i');
  b.type='button';b.dataset.accent=id;dot.style.background=colour;b.append(dot,name);
  b.onclick=()=>{
    if(id==='persimmon')delete root.dataset.accent;else root.dataset.accent=id;
    try{localStorage.setItem('kalisi-accent',id)}catch(error){console.warn('Could not save the colour theme.',error)}
    mark();menu.hidePopover()
  };
  menu.append(b)
}
document.body.append(menu);mark();
for(const theme of document.querySelectorAll('[data-theme-toggle]')){
  const b=document.createElement('button');
  b.type='button';b.className='accent-toggle';b.title='Colour theme';b.setAttribute('aria-label','Choose colour theme');
  b.append(document.createElement('i'));
  b.popoverTargetElement=menu;
  theme.before(b)
}
menu.addEventListener('toggle',e=>{
  if(e.newState!=='open')return;
  mark();
  const b=[...document.querySelectorAll('.accent-toggle')].find(n=>n.offsetParent);if(!b)return;
  const r=b.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight;
  menu.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';
  menu.style.top=(r.bottom+h+8<innerHeight?r.bottom+6:Math.max(8,r.top-h-6))+'px'
})
})();

// Room header: profile, colour, light/dark and text style live in one small "Look" menu
(()=>{
const tools=document.querySelector('#room .tools');if(!tools)return;
const menu=document.createElement('div');menu.id='lookMenu';menu.popover='auto';menu.setAttribute('aria-label','Look and profile');
const open=document.createElement('button');open.type='button';open.id='lookBtn';open.textContent='Aa';open.title='Look and profile';open.setAttribute('aria-label','Look and profile');open.popoverTargetElement=menu;
tools.insertBefore(open,$('invite'));
for(const name of['.profile-toggle','.font-toggle','.accent-toggle','.theme-toggle']){const b=tools.querySelector(name);if(b)menu.append(b)}
tools.append(menu);
menu.addEventListener('toggle',e=>{if(e.newState!=='open')return;const r=open.getBoundingClientRect();
  menu.style.top=r.bottom+6+'px';menu.style.left=Math.max(8,Math.min(r.right-menu.offsetWidth,innerWidth-menu.offsetWidth-8))+'px'});
})();

// Everyone can see who has the mic on
(()=>{
const box=el('div','',$('stage'));box.id='micBadges';box.setAttribute('role','status');box.setAttribute('aria-label','Microphones on');
const on=new Set();
const draw=()=>{const text=[...on].filter(i=>seats[i]).map(i=>'🎤 '+(i===seat?'You':seats[i].name));
  if(box.dataset.text===text.join('|'))return;box.dataset.text=text.join('|');
  box.replaceChildren(...text.map(t=>{const chip=document.createElement('span');chip.textContent=t;return chip}))};
const before=onEvent;onEvent=e=>{before(e);if(e.k!=='pos')return;e.m?on.add(+e.s):on.delete(+e.s);draw()};
const seatsBefore=onSeats;onSeats=()=>{seatsBefore();for(const i of on)if(!seats[i])on.delete(i);draw()};
})();
