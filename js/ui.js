// Resizable screen, interactive stage depth, card light, and the tour opening "More"
(()=>{const root=document.documentElement,buttons=[...document.querySelectorAll('[data-theme-toggle]')];
  const applyTheme=dark=>{const theme=dark?'dark':'light';root.dataset.theme=theme;
    for(const button of buttons){button.setAttribute('aria-pressed',String(dark));button.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} mode`);
      button.querySelector('.theme-icon').textContent=dark?'☀':'☾';button.querySelector('.theme-label').textContent=dark?'Light':'Dark'}
  };
  applyTheme(root.dataset.theme==='dark');
  for(const button of buttons)button.addEventListener('click',()=>{const dark=root.dataset.theme!=='dark';applyTheme(dark);
    try{localStorage.setItem('kalisi-theme',dark?'dark':'light')}catch(error){console.warn('Could not save the theme preference.',error)}
  })
})();
(()=>{
  const root=document.documentElement,homeNav=document.querySelector('#home .nav');
  const STYLES={handwritten:'Hand',normal:'Normal',classic:'Classic',typewriter:'Typewriter'},keys=Object.keys(STYLES);
  let style='handwritten';
  try{const saved=localStorage.getItem('kalisi-font-style');if(STYLES[saved])style=saved}catch(error){console.warn('Could not read the saved font style.',error)}
  root.dataset.font=style;
  const fonts=document.createElement('link');fonts.rel='stylesheet';fonts.href='https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=Lora:wght@400;700&display=swap';document.head.append(fonts);
  const buttons=[...document.querySelectorAll('#home .nav,#room .tools')].map(box=>{
    const button=document.createElement('button');button.type='button';button.className='font-toggle';
    button.innerHTML='<span class="font-icon" aria-hidden="true">Aa</span><span class="font-label"></span>';
    box.insertBefore(button,box.querySelector('.theme-toggle'));return button});
  const next=()=>keys[(keys.indexOf(style)+1)%keys.length];
  const apply=()=>{root.dataset.font=style;for(const button of buttons){button.querySelector('.font-label').textContent=STYLES[style];button.title=`Text style: ${STYLES[style]}`;button.setAttribute('aria-label',`Text style ${STYLES[style]}. Switch to ${STYLES[next()]}`)}};
  apply();for(const button of buttons)button.addEventListener('click',()=>{style=next();apply();try{localStorage.setItem('kalisi-font-style',style)}catch(error){console.warn('Could not save the font style.',error)}});
})();
(()=>{const sc=$('screen'),stage=document.querySelector('.home-stage'),copy=document.querySelector('#home .copy'),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
for(const side of['l','r','t','b']){const h=el('i','grip g'+side,sc);h.title='Drag to resize, double-click to reset';h.onclick=e=>e.stopPropagation();h.ondblclick=()=>sc.style.width='';
  h.onpointerdown=e=>h.setPointerCapture(e.pointerId);h.onpointermove=e=>{if(!h.hasPointerCapture(e.pointerId))return;const r=sc.getBoundingClientRect(),w='lr'.includes(side)?Math.abs(e.clientX-r.x-r.width/2)*2:Math.abs(e.clientY-r.y-r.height/2)*32/9;sc.style.width=Math.max(320,Math.min(w,$('stage').clientWidth))+'px'}}
addEventListener('pointermove',e=>{const overCopy=copy&&!reduceMotion&&!$('home').hidden&&e.target.closest?.('#home .copy');
  if(overCopy){copy.classList.add('is-tilting');const r=copy.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    copy.style.setProperty('--copy-tilt-y',x*5+'deg');copy.style.setProperty('--copy-tilt-x',y*-4+'deg')}
  else if(copy?.classList.contains('is-tilting')){copy.classList.remove('is-tilting');copy.style.setProperty('--copy-tilt-x','0deg');copy.style.setProperty('--copy-tilt-y','0deg')}
  if(stage&&!reduceMotion&&!$('home').hidden&&e.target.closest?.('.scene')){const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    stage.style.setProperty('--tilt-y',x*8-2+'deg');stage.style.setProperty('--tilt-x',y*-5+2+'deg')}
  const c=e.target.closest?.('.tile,.halls button');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.x+'px');c.style.setProperty('--y',e.clientY-r.y+'px')});
copy?.addEventListener('pointerleave',()=>{copy.classList.remove('is-tilting');copy.style.setProperty('--copy-tilt-x','0deg');copy.style.setProperty('--copy-tilt-y','0deg')});
const step=tour;tour=i=>{const s=STEPS[i];$('more').open=!!s&&$('more').contains($(s[0]));step(i)};
addEventListener('click',e=>{if(!e.target.closest('details,#tour'))document.querySelectorAll('details').forEach(d=>d.open=false)});
window.lucide?.createIcons()})();

(()=>{
const make=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node};
const makeIcon=playing=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  if(playing){path.setAttribute('d','M8 5h3v14H8zM15 5h3v14h-3z');path.setAttribute('fill','currentColor')}
  else{path.setAttribute('d','M8 5v14l11-7z');path.setAttribute('fill','currentColor')}
  svg.append(path);return svg
};
const scene=document.querySelector('#home .scene'),stage=document.querySelector('.home-stage');
if(scene&&stage){
  scene.removeAttribute('aria-hidden');scene.setAttribute('role','region');scene.setAttribute('aria-label','Interactive watch party preview');
  const screen=stage.querySelector('.stage-screen'),title=screen.querySelector('b'),caption=screen.querySelector('span'),status=screen.querySelector('small');
  const track=make('div','stage-preview-track'),fill=make('span','stage-preview-fill'),control=make('button','stage-preview hot');
  const actions=make('div','stage-preview-actions'),fullscreen=make('button','stage-preview-fullscreen','Full screen');
  const time=make('span','stage-preview-status','00:00 / 01:38');
  stage.querySelector('.stage-head span').textContent='KALISI / WATCH TOGETHER';
  stage.querySelector('.stage-couch>span').textContent='YOUR ROOM // UP TO FIVE';
  title.textContent='YOUR ROOM, IN SYNC';
  caption.textContent='ONE LINK · FIVE SEATS';
  status.textContent='ROOM READY // UP TO 5 PEOPLE';
  fill.setAttribute('aria-hidden','true');track.append(fill);
  control.type='button';control.setAttribute('aria-pressed','false');control.setAttribute('aria-label','Start the interactive watch preview');
  control.append(makeIcon(false),make('span','', 'Start preview'));
  fullscreen.type='button';fullscreen.setAttribute('aria-label','Open preview fullscreen');
  actions.append(control,fullscreen);
  screen.querySelector('div').append(track,time,actions);
  const updateFullscreen=()=>{const active=document.fullscreenElement===stage;fullscreen.textContent=active?'Exit full screen':'Full screen';fullscreen.setAttribute('aria-label',active?'Exit preview fullscreen':'Open preview fullscreen')};
  document.addEventListener('fullscreenchange',updateFullscreen);
  fullscreen.addEventListener('click',async()=>{try{
    if(document.fullscreenElement===stage)await document.exitFullscreen();
    else if(stage.requestFullscreen)await stage.requestFullscreen();
    else throw new Error('Fullscreen is unavailable in this browser.');
  }catch(error){console.warn('Could not toggle preview fullscreen.',error);status.textContent='Fullscreen is unavailable in this browser.'}});
  let current=0,startedAt=0,playing=false,frame=0,shownSecond=-1;const duration=98;
  const formatTime=value=>{const n=Math.floor(value);return`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`};
  const render=(force=false)=>{fill.style.transform=`scaleX(${current/duration})`;const second=Math.floor(current);
    if(force||second!==shownSecond){time.textContent=`${formatTime(current)} / 01:38`;status.textContent=`ROOM ${playing?'LIVE':current?'PAUSED':'READY'} // ${playing?'3 WATCHING':'UP TO 5 PEOPLE'}`;shownSecond=second}};
  const tick=now=>{if(!playing)return;current=Math.min(duration,(now-startedAt)/1000);render();
    if(current===duration){playing=false;render(true);control.setAttribute('aria-pressed','false');control.setAttribute('aria-label','Restart the interactive watch preview');control.replaceChildren(makeIcon(false),make('span','','Replay preview'));return}
    frame=requestAnimationFrame(tick)};
  control.addEventListener('click',()=>{if(!playing&&current>=duration){current=0;fill.style.transform='scaleX(0)'}playing=!playing;control.setAttribute('aria-pressed',String(playing));
    control.setAttribute('aria-label',playing?'Pause the interactive watch preview':'Resume the interactive watch preview');
    control.replaceChildren(makeIcon(playing),make('span','',playing?'Pause preview':'Resume preview'));
    if(playing){startedAt=performance.now()-current*1000;title.textContent='WATCHING TOGETHER';caption.textContent='YOUR ROOM · YOU + 2 FRIENDS';render(true);frame=requestAnimationFrame(tick)}
    else{cancelAnimationFrame(frame);render(true)}
  })
}

const cards=[...document.querySelectorAll('#features .tile')];
if(cards[0]){
  const demo=cards[0].querySelector('.demo'),deck=make('div','preview-deck');
  const back=make('button','','−10'),play=make('button','','Play'),forward=make('button','', '+10');
  const clock=make('span','preview-clock'),track=make('div','preview-track'),fill=make('span','preview-progress-fill');
  back.type=play.type=forward.type='button';back.setAttribute('aria-label','Skip back 10 seconds');forward.setAttribute('aria-label','Skip forward 10 seconds');
  play.dataset.previewPlay='';play.setAttribute('aria-pressed','false');play.prepend(makeIcon(false));
  back.dataset.previewSkip='-10';forward.dataset.previewSkip='10';track.setAttribute('aria-hidden','true');track.append(fill);
  back.dataset.previewSkip='-10';forward.dataset.previewSkip='10';clock.className='preview-clock';track.className='preview-track';
  deck.append(back,play,forward,clock,track);demo.replaceChildren(deck);
  let current=0,base=0,startedAt=0,playing=false,frame=0,shownSecond=-1;const duration=98;
  const formatTime=value=>{const n=Math.floor(value);return`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`};
  const render=(force=false)=>{fill.style.transform=`scaleX(${current/duration})`;const second=Math.floor(current);
    if(force||second!==shownSecond){clock.textContent=`${formatTime(current)} / 01:38`;shownSecond=second}};
  const tick=now=>{if(!playing)return;current=Math.min(duration,base+(now-startedAt)/1000);render();
    if(current===duration){playing=false;render(true);play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Replay preview');play.replaceChildren(makeIcon(false),document.createTextNode('Replay'));return}
    frame=requestAnimationFrame(tick)};
  const setPlaying=value=>{playing=value;play.setAttribute('aria-pressed',String(playing));
    play.setAttribute('aria-label',playing?'Pause preview':'Play preview');play.replaceChildren(makeIcon(playing),document.createTextNode(playing?'Pause':'Play'));
    if(playing){base=current;startedAt=performance.now();frame=requestAnimationFrame(tick)}else{cancelAnimationFrame(frame);render(true)}
  };
  back.addEventListener('click',()=>{current=Math.max(0,current-10);base=current;startedAt=performance.now();render(true)});
  forward.addEventListener('click',()=>{current=Math.min(duration,current+10);base=current;startedAt=performance.now();render(true)});
  play.addEventListener('click',()=>{if(!playing&&current>=duration){current=0;render(true)}setPlaying(!playing)});render(true)
}
if(cards[1]){
  const demo=cards[1].querySelector('.demo'),list=make('div','queue-preview'),queue=[
    ['The First Feature','NOW PLAYING'],['Weekend Matinee','UP NEXT'],['Late Screening','IN THE QUEUE']
  ];
  queue.forEach(([title,label],index)=>{const item=make('button'),name=make('span','',title),state=make('small','',label);
    item.type='button';item.setAttribute('aria-pressed',String(index===0));item.append(name,state);
    item.addEventListener('click',()=>{for(const child of list.children){child.setAttribute('aria-pressed','false');child.lastChild.textContent='IN THE QUEUE'}
      item.setAttribute('aria-pressed','true');state.textContent='NOW PLAYING'});list.append(item)});
  demo.replaceChildren(list)
}
if(cards[2]){
  const demo=cards[2].querySelector('.demo'),reactions=make('div','reaction-preview');
  [['😂','Laugh'],['❤️','Love'],['🍿','Popcorn']].forEach(([emoji,label])=>{let count=0;const button=make('button'),icon=make('span','',emoji),number=make('span','',String(count));
    button.type='button';button.setAttribute('aria-label',`Add ${label} reaction`);button.append(icon,number);
    button.addEventListener('click',()=>{number.textContent=String(++count);button.setAttribute('aria-label',`${label} reaction, ${count}`)});reactions.append(button)});
  demo.replaceChildren(reactions)
}
if(cards[3]){
  const demo=cards[3].querySelector('.demo'),games=make('div','game-preview'),status=make('span','game-preview-status','Select a game to preview the room lobby.');status.setAttribute('aria-live','polite');
  [['Ludo','2–4'],['Tic Tac Toe','2'],['Connect Four','2'],['Dots and Boxes','2–5'],['Reversi','2'],['Snakes and Ladders','2–5'],['Chess','2'],['Minesweeper','1']].forEach(([name,players])=>{const button=make('button','',name);button.type='button';
    button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{for(const item of games.children)item.setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');status.textContent=`Ready to play ${name} · ${players} ${players==='1'?'player':'players'}`});games.append(button)});
  demo.replaceChildren(games,status)
}

const revealTargets=[...document.querySelectorAll('#home .copy,#home .scene,#halls>h2,#halls>p,#halls .halls button,#features .feature-title,#features .tile,#home footer')];
revealTargets.forEach((target,index)=>{target.classList.add('scroll-reveal');target.style.setProperty('--reveal-delay',`${index%4*65}ms`)});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const aboutLink=[...document.querySelectorAll('#home .links a')].find(link=>link.textContent.includes('ABOUT'));
if(aboutLink){aboutLink.href='#';aboutLink.addEventListener('click',event=>{event.preventDefault();document.querySelector('#features')?.scrollIntoView({behavior:reducedMotion?'auto':'smooth'})})}
if(reducedMotion||!('IntersectionObserver'in window))revealTargets.forEach(target=>target.classList.add('is-visible'));
else{const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}},{threshold:.08,rootMargin:'0px 0px -24px'});
  revealTargets.forEach(target=>observer.observe(target))}

if(matchMedia('(pointer:fine)').matches&&!reducedMotion){
  const controls=document.querySelectorAll('#home .acts button,#home .stage-preview,#home .links a,#home .theme-toggle,#features .demo button,#room .theme-toggle,#room .linkbar button,#room .tools button,#room .keys button,#room summary,#glist button');
  for(const control of controls){control.dataset.magnetic='';let frame=0,x=0,y=0;
    control.addEventListener('pointermove',event=>{const rect=control.getBoundingClientRect();x=(event.clientX-(rect.left+rect.width/2))*.08;y=(event.clientY-(rect.top+rect.height/2))*.08;
      x=Math.max(-3,Math.min(3,x));y=Math.max(-3,Math.min(3,y));if(frame)return;
      frame=requestAnimationFrame(()=>{control.style.setProperty('--mag-x',`${x}px`);control.style.setProperty('--mag-y',`${y}px`);frame=0})});
    control.addEventListener('pointerleave',()=>{control.style.removeProperty('--mag-x');control.style.removeProperty('--mag-y')})
  }
}
})();

(()=>{
const make=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node};
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Lakki+Reddy&display=swap';document.head.append(font);
for(const brand of document.querySelectorAll('.brand')){
  const logo=brand.querySelector('.logo');
  if(logo&&!brand.querySelector('.brand-script'))logo.after(make('span','brand-script','కలిసి'));
  const note=brand.querySelector('.brand-note');if(note)note.textContent='SYNCHRONIZED WATCH ROOMS';
}
document.querySelectorAll('.stripe').forEach(stripe=>stripe.remove());
const profileKey='kalisi-profile-name';
let profileName='';
try{profileName=localStorage.getItem(profileKey)||''}catch(error){console.warn('Could not read the saved profile name.',error)}
const profileButtons=[];
const renderProfile=()=>{
  const initial=profileName.trim().charAt(0).toUpperCase()||'P';
  for(const button of profileButtons){button.querySelector('.profile-avatar').textContent=initial;button.querySelector('.profile-label').textContent=profileName||'Profile';button.setAttribute('aria-label',profileName?`Edit profile for ${profileName}`:'Set your profile')}
};
const roomName=document.getElementById('name');
if(roomName&&profileName)roomName.value=profileName;
const saveName=value=>{
  const next=String(value).trim().slice(0,20);profileName=next;
  try{if(next)localStorage.setItem(profileKey,next);else localStorage.removeItem(profileKey)}
  catch(error){console.warn('Could not save the profile name.',error);if(roomName)roomName.value=next;renderProfile();return false}
  if(roomName)roomName.value=next;
  renderProfile();return true
};
window.KalisiProfile={saveName,getName:()=>profileName};
const profileDialog=document.createElement('dialog');profileDialog.id='profileDialog';profileDialog.innerHTML=`
  <form class="profile-panel" method="dialog">
    <div class="profile-panel-head"><div><span class="eyebrow">THIS DEVICE</span><h2 id="profileHeading">Your profile</h2></div><button type="submit" aria-label="Close profile">Close</button></div>
    <label for="profileName">Display name</label>
    <input id="profileName" maxlength="20" autocomplete="nickname" placeholder="Your name">
    <div class="profile-preview"><span class="profile-preview-avatar">P</span><span><strong id="profilePreviewName">Your name</strong><small>Shown to friends in your room</small></span></div>
    <div class="profile-actions"><button type="button" id="clearProfile">Clear saved name</button><button type="button" class="hot" id="saveProfile">Save profile</button></div>
    <p id="profileStatus" role="status" aria-live="polite">Saved only on this device. Used when you join a room.</p>
  </form>`;
profileDialog.setAttribute('aria-labelledby','profileHeading');
document.body.append(profileDialog);
profileDialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();profileDialog.close()}});
const profileInput=profileDialog.querySelector('#profileName'),profilePreviewName=profileDialog.querySelector('#profilePreviewName'),profilePreviewAvatar=profileDialog.querySelector('.profile-preview-avatar'),profileStatus=profileDialog.querySelector('#profileStatus');
const updateProfilePreview=()=>{const value=profileInput.value.trim();profilePreviewName.textContent=value||'Your name';profilePreviewAvatar.textContent=value.charAt(0).toUpperCase()||'P'};
profileInput.value=profileName;updateProfilePreview();profileInput.addEventListener('input',updateProfilePreview);
const openProfile=()=>{profileInput.value=profileName;updateProfilePreview();profileStatus.textContent='Saved only on this device. Used when you join a room.';if(!profileDialog.open)profileDialog.showModal();profileInput.focus()};
const commandShortcut=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
for(const container of [document.querySelector('#home .nav'),document.querySelector('#room .tools')]){
  if(!container)continue;
  const commandButton=make('button','command-toggle');commandButton.type='button';commandButton.setAttribute('aria-label','Open command menu');commandButton.setAttribute('aria-keyshortcuts','Control+K Meta+K');commandButton.innerHTML=`<span>${commandShortcut}</span>`;container.insertBefore(commandButton,container.querySelector('.theme-toggle'));
  const profileButton=make('button','profile-toggle');profileButton.type='button';profileButton.setAttribute('aria-haspopup','dialog');profileButton.setAttribute('aria-controls','profileDialog');profileButton.innerHTML='<span class="profile-avatar">P</span><span class="profile-label">Profile</span>';container.insertBefore(profileButton,container.querySelector('.theme-toggle'));
  profileButton.addEventListener('click',openProfile);profileButtons.push(profileButton);
}
renderProfile();
profileDialog.querySelector('#saveProfile').addEventListener('click',()=>{const value=profileInput.value.trim().slice(0,20);if(!value){profileStatus.textContent='Enter a display name to save.';profileInput.focus();return}
  if(saveName(value)){profileStatus.textContent='Profile saved on this device.';profileDialog.close()}else profileStatus.textContent='Could not save your profile. Check this browser’s storage settings.'});
profileDialog.querySelector('#clearProfile').addEventListener('click',()=>{if(saveName('')){profileInput.value='';updateProfilePreview();profileStatus.textContent='Saved name cleared from this device.'}else profileStatus.textContent='Could not clear the saved profile.'});
profileInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();profileDialog.querySelector('#saveProfile').click()}});
const commandDialog=document.createElement('dialog');commandDialog.id='commandMenu';commandDialog.innerHTML=`
  <div class="command-shell">
    <div class="command-heading"><span>QUICK ACTIONS</span><kbd>ESC</kbd></div>
    <input id="commandSearch" type="search" placeholder="Search actions…" aria-label="Search commands" autocomplete="off">
    <div id="commandResults" role="listbox" aria-label="Available actions"></div>
    <div id="commandEmpty" hidden>No matching actions.</div>
    <div class="command-footer"><span>Navigate with ↑ ↓, run with Enter</span><kbd>${commandShortcut}</kbd></div>
  </div>`;
commandDialog.setAttribute('aria-label','Command menu');
document.body.append(commandDialog);
commandDialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();commandDialog.close()}});
const commandSearch=commandDialog.querySelector('#commandSearch'),commandResults=commandDialog.querySelector('#commandResults'),commandEmpty=commandDialog.querySelector('#commandEmpty');
const commandOptions=()=>{
  const home=!document.getElementById('home').hidden;
  const options=[{label:'Edit profile',detail:'Set your display name',key:'P',action:openProfile}];
  if(home)options.push(
    {label:'Create a private room',detail:'Start a new watch party',key:'ENTER',action:()=>document.getElementById('create').click()},
    {label:'Join a room',detail:'Enter a room code',key:'J',action:()=>document.getElementById('joinCode').focus()},
    {label:'Fullscreen preview',detail:'Expand the interactive stage',key:'F',action:()=>document.querySelector('.stage-preview-fullscreen').click()},
    {label:'Browse public rooms',detail:'Find an open room',key:'G',action:()=>document.getElementById('halls').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},
    {label:'About Kalisi',detail:'How watch rooms work',key:'A',action:()=>document.getElementById('features').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
  );
  else options.push(
    {label:'Load a video link',detail:'Focus the video URL field',key:'L',action:()=>document.getElementById('url').focus()},
    {label:'Invite friends',detail:'Share this room',key:'I',action:()=>document.getElementById('invite').click()},
    {label:'Toggle fullscreen',detail:'Expand the watch stage',key:'F',action:()=>document.getElementById('full').click()},
    {label:'Help and shortcuts',detail:'Open the booth manual',key:'?',action:()=>document.getElementById('help').click()}
  );
  return options
};
const renderCommands=()=>{
  commandResults.replaceChildren();
  for(const item of commandOptions()){
    const button=make('button','command-item');button.type='button';button.setAttribute('role','option');
    const text=make('span','command-item-copy');text.append(make('strong','',item.label),make('small','',item.detail));
    button.append(text,make('kbd','',item.key));button.addEventListener('click',()=>{commandDialog.close();setTimeout(item.action,0)});commandResults.append(button)
  }
  filterCommands()
};
const filterCommands=()=>{const query=commandSearch.value.trim().toLowerCase();let count=0;
  for(const button of commandResults.children){button.hidden=!!query&&!button.textContent.toLowerCase().includes(query);if(!button.hidden)count++}
  commandEmpty.hidden=count>0;
};
commandSearch.addEventListener('input',filterCommands);
commandSearch.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();commandResults.querySelector('.command-item:not([hidden])')?.focus()}});
commandResults.addEventListener('keydown',event=>{const items=[...commandResults.querySelectorAll('.command-item:not([hidden])')],index=items.indexOf(document.activeElement);
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();items[(index+(event.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}
  else if(event.key==='Enter'){event.preventDefault();document.activeElement.click()}
});
const openCommands=()=>{if(document.querySelector('dialog[open]'))return;commandSearch.value='';renderCommands();commandDialog.showModal();commandSearch.focus()};
document.querySelectorAll('.command-toggle').forEach(button=>button.addEventListener('click',openCommands));
window.addEventListener('keydown',event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openCommands()}});
})();

// "Near" means over the timeline box or within 30px of it
(()=>{const room=$('room'),deck=room.querySelector('.deck');
room.addEventListener('pointermove',e=>{const r=deck.getBoundingClientRect(),gap=30;
  room.classList.toggle('deck-near',e.clientX>r.left-gap&&e.clientX<r.right+gap&&e.clientY>r.top-gap)});
room.addEventListener('pointerleave',()=>room.classList.remove('deck-near'))})();
