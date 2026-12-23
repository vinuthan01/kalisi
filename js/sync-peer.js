// No-account sync over WebRTC (PeerJS). The first person in a room relays for the others.
window.createSync=async function(){
  let peer,conn,hub=false,busy=false,full=false,off=0,seat=-1,me,room,last=0,links={},seats={},state=null,game=null,chat=[],cb=()=>{};
  let rtt=0;const now=()=>Date.now()+off, id=()=>'vinu-cinema-'+room, wait=ms=>new Promise(r=>setTimeout(r,ms));
  const all=m=>Object.values(links).forEach(l=>l.c.send(m));
  const showSeats=()=>{cb('seats',{...seats});all({t:'seats',seats})};
  const drop=i=>{delete links[i];delete seats[i];showSeats()};
  const addChat=v=>{chat=[...chat,v].slice(-15);cb('chat',v,false)};
  function apply(m){
    if(m.t==='ev'){cb('ev',m.v);all(m)}
    else if(m.path==='live/game'){game=m.v;cb('game',game);all({t:'game',game})}
    else if(m.t==='chat'){addChat(m.v);all(m)}
    else if(m.path==='live/state'){state=m.v;cb('state',state);all({t:'state',state})}
    else{const i=m.path.split('/')[1];if(seats[i]){seats[i]={...seats[i],ready:m.v};if(+i===seat)me=seats[i];showSeats()}}
  }
  const open=name=>new Promise((ok,no)=>{const p=name?new Peer(name):new Peer();let up=false;
    p.on('open',()=>{up=true;ok(p)});p.on('error',e=>{if(!up){p.destroy();no(e)}})});
  async function lead(){
    peer=await open(id());hub=true;links={};
    if(seat<0)seat=0;
    me.joined=me.joined||now();seats={[seat]:me};cb('seats',{...seats});
    peer.on('disconnected',()=>peer.destroyed||peer.reconnect());
    peer.on('connection',c=>{let i;
      c.on('data',m=>{
        if(m.t==='who')return c.send({t:'who',n:Object.keys(seats).length});
        if(m.t==='hello'){
          i=[m.seat,0,1,2,3,4].find(n=>n>=0&&!seats[n]);
          if(i===undefined)return c.send({t:'full'});
          links[i]={c,seen:Date.now()};seats[i]={...m.me,joined:now()}; // the room sets join order, never the guest
          c.send({t:'welcome',seat:i,seats,state,game,chat,time:now()});return showSeats();
        }
        if(links[i]?.c!==c)return;
        links[i].seen=Date.now();
        if(m.t==='ping')c.send({t:'pong',t0:m.t0,time:now()});
        else if(m.t==='bye')drop(i);else{if(m.path==='live/state'&&state?.lock&&Object.values(seats).some(s=>s.joined<seats[i].joined))return;if(m.t==='ev')m.v={...m.v,s:i*1};if(m.path==='live/game')m.v={...m.v,by:i*1};apply(m)}
      });
      c.on('close',()=>links[i]?.c===c&&drop(i));
    });
  }
  async function follow(){
    peer=await open();hub=false;full=false;
    await new Promise((ok,no)=>{
      setTimeout(()=>no(Error('Could not reach the room. Try again.')),10000);
      peer.on('error',no);
      const c=conn=peer.connect(id(),{reliable:true,serialization:'json'});
      c.on('open',()=>c.send({t:'hello',seat,me}));
      c.on('data',m=>{last=Date.now();
        if(m.t==='full'){full=true;ok()}
        else if(m.t==='welcome'){
          seat=m.seat;off=m.time-Date.now();seats=m.seats;me=seats[seat];
          if(!chat.length)chat=m.chat;if(m.game)cb('game',game=m.game);
          if(m.state&&m.state.at!==state?.at){state=m.state;cb('state',state)}
          cb('seats',seats);ok()}
        else if(m.t==='pong'){rtt=Date.now()-m.t0;off=m.time-(m.t0+Date.now())/2}
        else if(m.t==='seats'){seats=m.seats;me=seats[seat]||me;cb('seats',seats)}
        else if(m.t==='state'){state=m.state;cb('state',state)}
        else if(m.t==='chat')addChat(m.v);else if(m.t==='ev')cb('ev',m.v);else if(m.t==='game'){game=m.game;cb('game',game)}
      });
    });
  }
  async function connect(){
    for(let n=0;;n++){
      try{await lead();return true}catch(e){if(e.type!=='unavailable-id')throw e}
      try{await follow();return !full}catch(e){peer.destroy();if(n>2)throw e}
      await wait(1500);
    }
  }
  async function beat(){ // drop silent guests; take over if the relay leaves
    if(busy)return;
    if(hub){for(const i in links)if(Date.now()-links[i].seen>12000){links[i].c.close();drop(i)}return}
    if(conn.open&&Date.now()-last<12000)return conn.send({t:'ping',t0:Date.now()});
    busy=true;peer.destroy();await wait(seat*1000);
    try{await connect();last=Date.now()}catch(e){console.error(e)}
    busy=false;
  }
  addEventListener('pagehide',()=>peer?.destroy());
  return{now,
    async join(r,name){room=r;me={name,ready:false};
      if(!await connect()){peer.destroy();return -1}
      setInterval(beat,2000);return seat},
    set:(path,v)=>{const m={t:'set',path,v:path==='live/game'&&hub?{...v,by:seat}:v};hub?apply(m):conn.send(m)},
    push:(path,v)=>{const m={t:'chat',v};hub?apply(m):conn.send(m)},
    ping:()=>hub?0:rtt,
    emit:v=>{const m={t:'ev',v:{...v,s:seat}};if(hub)apply(m);else if(conn?.open)conn.send(m)},
    remove:()=>hub?peer.destroy():conn.send({t:'bye'}),
    onRoom(fn){cb=fn;fn('seats',{...seats});if(state)fn('state',state);if(game)fn('game',game);chat.forEach(m=>fn('chat',m,true))}
  };
};
