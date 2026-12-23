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
