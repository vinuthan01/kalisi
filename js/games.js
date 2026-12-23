// Kalisi Games: turn-based. The whole match lives in live/game, written by the player whose turn it is.
const LIST={'Classic board games':'ludo|Ludo|2-4;chess|Chess|2;ttt|Tic Tac Toe|2;c4|Connect Four|2;checkers|Checkers|2;dots|Dots and Boxes|2-5;battleship|Battleship|2;reversi|Reversi|2;dominoes|Dominoes|2-4;sl|Snakes and Ladders|2-5',
'Party games':'uno|UNO|2-5;pictionary|Pictionary|2-5;imposter|Imposter word|3-5;character|Guess the character|2-5;quiz|Quiz battle|2-5;hangman|Hangman|2-5;chain|Word chain|2-5;typing|Typing race|2-5;reaction|Reaction test|2-5;truth|Truth or dare|2-5',
'More games':'drawing|Guess the drawing|2-5;pics|Four pics one word|2-5;hilo|Higher or lower|2-5;simon|Simon says|2-5;mancala|Mancala|2;backgammon|Backgammon|2;yahtzee|Yahtzee|2-5;mastermind|Mastermind|2;number|Number guess battle|2-5;song|Guess the song|2-5',
'Solo games':'minesweeper|Minesweeper|1'};
const GAME_COLORS=['var(--p1,#df5423)','var(--te)','var(--ye)','var(--text)','var(--mute)'];
const GAMES={};let G=null,hid=false,chessSelected=null,mineFlagMode=false;
const rnd=n=>Math.floor(Math.random()*n),nx=(G,s)=>G.players[(G.players.indexOf(s)+1)%G.players.length],grid=(w,h)=>[...Array(h)].map(()=>Array(w).fill(null));
const die=d=>d?String.fromCodePoint(9855+d):'🎲',hit=(l,r,c)=>l?.some(([y,x])=>y==r&&x==c);
function run(b,r,c,k){const p=b[r][c];for(const[a,d]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[[r,c]];for(const s of[1,-1])for(let i=1;b[r+a*i*s]?.[c+d*i*s]===p;i++)l.push([r+a*i*s,c+d*i*s]);if(l.length>=k)return l}}

GAMES.ttt={sizes:[3,4,5],init:(G,n)=>({b:grid(n,n),k:n<4?3:4}),
 move(g,m,by){if(g.b[m.r]?.[m.c]!==null)return;g.b[m.r][m.c]=by;g.last=[m.r,m.c];const l=run(g.b,m.r,m.c,g.k);g.line=l;return{g,win:l?by:g.b.flat().includes(null)?undefined:'draw'}},
 draw(e,G,me,play){const g=G.g;e.className='abody tg';e.style.setProperty('--n',g.b.length);
  g.b.forEach((row,r)=>row.forEach((v,c)=>{const b=el('button','cell'+(hit(g.line,r,c)?' w':'')+(g.last&&hit([g.last],r,c)?' new':''),e);b.style.color=GAME_COLORS[v];b.disabled=v!==null||G.win!=null;
   b.setAttribute('aria-label',`Row ${r+1}, column ${c+1}${v===null?', empty':`, occupied by ${G.players.indexOf(v)===0?'X':'O'}`}`);
   if(v!=null)b.innerHTML=G.players.indexOf(v)?'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/></svg>':'<svg viewBox="0 0 40 40"><path d="M10 10L30 30M30 10L10 30"/></svg>';
   b.onclick=()=>play({r,c})}))}};

GAMES.c4={sizes:[7,9],init:(G,n)=>({b:grid(n,n==7?6:7)}),
 move(g,m,by){let r=g.b.length-1;while(r>=0&&g.b[r][m.c]!==null)r--;if(r<0)return;g.b[r][m.c]=by;g.last=[r,m.c];const l=run(g.b,r,m.c,4);g.line=l;return{g,win:l?by:g.b[0].includes(null)?undefined:'draw'}},
 draw(e,G,me,play){const g=G.g;e.className='abody c4';e.style.setProperty('--w',g.b[0].length);
  g.b.forEach((row,r)=>row.forEach((v,c)=>{const b=el('button','slot'+(hit(g.line,r,c)?' w':'')+(g.last&&hit([g.last],r,c)?' new':''),e);b.style.setProperty('--r',r);b.disabled=g.b[0][c]!==null||G.win!=null;
   b.setAttribute('aria-label',`Column ${c+1}, row ${r+1}${v===null?', empty':`, occupied by player ${G.players.indexOf(v)+1}`}; ${g.b[0][c]===null?'drop in this column':'column full'}`);
   if(v!=null)b.style.background=`radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--bg) 30%,transparent),transparent 45%),${GAME_COLORS[v]}`;b.onclick=()=>play({c})}))}};

const SLM={4:14,9:31,21:42,28:84,51:67,72:91,80:99,17:7,54:34,62:19,64:60,87:24,93:73,95:75,98:78};
GAMES.sl={init:G=>({p:Object.fromEntries(G.players.map(s=>[s,1])),d:0}),
 move(g,m,by){const d=1+rnd(6);let q=g.p[by]+d;q=q>100?g.p[by]:SLM[q]||q;g.p[by]=q;g.d=d;return{g,win:q==100?by:undefined,turn:d==6?by:undefined}},
 draw(e,G,me,play){const g=G.g;e.className='abody';const w=el('div','sbw',e),bd=el('div','sbd',w);
  for(let r=0;r<10;r++)for(let c=0;c<10;c++){const f=9-r;el('div','sq'+((r+c)%2?' alt':''),bd).textContent=f*10+(f%2?10-c:c+1)}
  const C=n=>{const f=(n-1)/10|0,i=(n-1)%10,c=f%2?9-i:i;return[(c+.5)*10,(9-f+.5)*10]};let s='';
  for(const[k,v]of Object.entries(SLM)){const[x1,y1]=C(+k),[x2,y2]=C(v),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),px=-dy/L,py=dx/L;
   if(v>k){s+=`<path d="M${x1+px*1.8} ${y1+py*1.8}L${x2+px*1.8} ${y2+py*1.8}M${x1-px*1.8} ${y1-py*1.8}L${x2-px*1.8} ${y2-py*1.8}" stroke="var(--te)" stroke-width="1.2" stroke-linecap="round"/>`;
    for(let t=.08;t<1;t+=.9/Math.round(L/4))s+=`<path d="M${x1+dx*t+px*1.8} ${y1+dy*t+py*1.8}L${x1+dx*t-px*1.8} ${y1+dy*t-py*1.8}" stroke="color-mix(in srgb,var(--te) 70%,var(--text))" stroke-width=".9"/>`}
   else{const h=GAME_COLORS[k%4],d=`M${x1} ${y1}C${x1+px*9} ${y1+dy*.3},${x2-px*9} ${y2-dy*.3},${x2} ${y2}`;
    s+=`<path d="${d}" fill="none" stroke="${h}" stroke-width="2.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--bg)" stroke-width=".8" stroke-dasharray="1.2 2"/><circle cx="${x1}" cy="${y1}" r="2.2" fill="${h}"/><circle cx="${x1-.8}" cy="${y1-.5}" r=".55" fill="var(--text)"/><circle cx="${x1+.8}" cy="${y1-.5}" r=".55" fill="var(--text)"/>`}}
  w.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100">${s}</svg>`);
  G.players.forEach((p,i)=>{const[x,y]=C(g.p[p]),k=el('i','pawn',w);k.style.left=x+i*1.6-2+'%';k.style.top=y+'%';k.style.background=GAME_COLORS[p]});
  const d=el('button','die roll',e);d.type='button';d.setAttribute('aria-label','Roll the die');d.disabled=G.turn!==me||G.win!=null;d.textContent=die(g.d);d.onclick=()=>play({})}};

const LP=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]],LH=[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]],LC=GAME_COLORS.slice(0,4);
GAMES.ludo={color:(G,s)=>LC[G.np==2?[0,2][G.slot[s]]:G.slot[s]],init:G=>({t:Object.fromEntries(G.players.map(s=>[s,[-1,-1,-1,-1]])),d:0}),
 move(g,m,by,G){const t=g.t[by],off=s=>(G.np==2?[0,26]:[0,13,26,39])[G.slot[s]],ok=d=>t.flatMap((q,i)=>(q<0?d==6:q+d<=56)?[i]:[]);
  if(m.roll){if(g.d)return;g.d=1+rnd(6);if(!ok(g.d).length){const d=g.d;g.d=0;return{g,turn:d==6?by:undefined}}return{g,turn:by}}
  if(!g.d||!ok(g.d).includes(m.k))return;const d=g.d;t[m.k]=t[m.k]<0?0:t[m.k]+d;g.d=0;
  if(t[m.k]<51){const a=(off(by)+t[m.k])%52;if(a%13&&a%13!=8)for(const s of G.players)if(s!=by)g.t[s].forEach((q,i)=>{if(q>=0&&q<51&&(off(s)+q)%52==a)g.t[s][i]=-1})}
  return{g,win:t.every(q=>q==56)?by:undefined,turn:d==6?by:undefined}},
 draw(e,G,me,play){const g=G.g,P=G.players,qd=s=>G.np==2?[0,2][G.slot[s]]:G.slot[s];e.className='abody';const b=el('div','lb',e);
  const cell=(r,c,bg,t)=>{const d=el('div','lcl',b);d.style.gridArea=`${r+1}/${c+1}`;if(bg)d.style.background=bg;if(t)d.textContent=t};
  for(let q=0;q<4;q++){const y=el('div','yd',b);y.style.gridArea=`${q>1?10:1}/${q==1||q==2?10:1}/span 6/span 6`;y.style.background=LC[q];el('i','',y)}
  LP.forEach(([r,c],a)=>cell(r,c,a%13==0?LC[a/13]:'',a%13==8?'★':''));LH.forEach((h,q)=>h.forEach(([r,c])=>cell(r,c,LC[q])));el('div','ctr',b);
  const can=g.d&&G.turn==me&&G.win==null,n={},F=[[6.6,7.5],[7.5,6.6],[8.4,7.5],[7.5,8.4]];
  for(const s of P)g.t[s].forEach((q,i)=>{const o=qd(s);let u;
   if(q<0)u=[(o==1||o==2?9:0)+2.5+(i%2)*2,(o>1?9:0)+2.5+(i>>1)*2];
   else if(q<51){const[r,c]=LP[(o*13+q)%52];u=[c+.5,r+.5]}
   else if(q<56){const[r,c]=LH[o][q-51];u=[c+.5,r+.5]}else u=[F[o][0]+i*.08,F[o][1]+i*.08];
   const k=n[u]=(n[u]||0)+1,t=el('button','tk',b),movable=s===me&&can&&(q<0?g.d==6:q+g.d<=56);t.type='button';t.style.left=(u[0]+(k-1)*.2)/.15+'%';t.style.top=(u[1]-(k-1)*.2)/.15+'%';t.style.setProperty('--c',LC[o]);
   t.setAttribute('aria-label',`${s===me?'Your':`Player ${G.players.indexOf(s)+1}`} token ${i+1}, ${q<0?'at home':`space ${q+1}`}${movable?', move token':''}`);t.disabled=!movable||G.win!=null;
   if(movable){t.classList.add('can');t.onclick=()=>play({k:i})}});
  const d=el('button','die roll',e);d.type='button';d.setAttribute('aria-label',g.d?'Dice rolled '+g.d:'Roll the dice');d.disabled=G.turn!==me||G.win!=null||!!g.d;d.textContent=die(g.d);d.onclick=()=>play({roll:1});
  el('p','hint',e).textContent=G.win!=null?'':G.turn!=me?'Waiting for the roll…':g.d?'Pick a glowing token':'Tap the dice to roll'}};

GAMES.dots={sizes:[3,4,5],init:(G,n)=>({n,h:grid(n,n+1),v:grid(n+1,n),b:grid(n,n)}),
 move(g,m,by){if(m.t!='h'&&m.t!='v')return;const L=g[m.t];if(!L[m.r]||L[m.r][m.c]!==null)return;L[m.r][m.c]=by;let got=0;
  for(let r=0;r<g.n;r++)for(let c=0;c<g.n;c++)if(g.b[r][c]===null&&g.h[r][c]!==null&&g.h[r+1][c]!==null&&g.v[r][c]!==null&&g.v[r][c+1]!==null){g.b[r][c]=by;got++}
  let w;if(!g.b.flat().includes(null)){const n={};g.b.flat().forEach(s=>n[s]=(n[s]||0)+1);const top=Math.max(...Object.values(n)),ws=Object.keys(n).filter(s=>n[s]==top);w=ws.length>1?'draw':+ws[0]}
  return{g,win:w,turn:got?by:undefined}},
 draw(e,G,me,play){const g=G.g,n=g.n;e.className='abody';const d=el('div','dg',e);d.style.setProperty('--k',n);
  for(let y=0;y<=2*n;y++)for(let x=0;x<=2*n;x++){const r=y>>1,c=x>>1;
   if(!(y&1)&&!(x&1))el('i','dot',d);
   else if(!(y&1)){const v=g.h[r][c],b=el('button','eh',d);b.setAttribute('aria-label',`Horizontal edge, row ${r+1}, column ${c+1}${v===null?', unclaimed':', claimed'}`);b.disabled=v!==null||G.win!=null;if(v!==null)b.style.setProperty('--player-color',GAME_COLORS[v]);b.onclick=()=>play({t:'h',r,c})}
   else if(!(x&1)){const v=g.v[r][c],b=el('button','ev',d);b.setAttribute('aria-label',`Vertical edge, row ${r+1}, column ${c+1}${v===null?', unclaimed':', claimed'}`);b.disabled=v!==null||G.win!=null;if(v!==null)b.style.setProperty('--player-color',GAME_COLORS[v]);b.onclick=()=>play({t:'v',r,c})}
   else{const v=g.b[r][c],b=el('i','bx',d);if(v!==null)b.style.setProperty('--player-color',GAME_COLORS[v])}}}};

const DIRS=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
function flips(b,r,c,p){if(b[r][c]!==null)return[];const out=[];for(const[a,d]of DIRS){const l=[];let y=r+a,x=c+d;while(b[y]?.[x]!=null&&b[y][x]!==p){l.push([y,x]);y+=a;x+=d}if(l.length&&b[y]?.[x]===p)out.push(...l)}return out}
GAMES.reversi={init:G=>{const b=grid(8,8),[A,B]=G.players;b[3][3]=B;b[4][4]=B;b[3][4]=A;b[4][3]=A;return{b}},
 move(g,m,by,G){const f=flips(g.b,m.r,m.c,by);if(!f.length)return;g.b[m.r][m.c]=by;f.forEach(([y,x])=>g.b[y][x]=by);g.last=[m.r,m.c];
  const o=nx(G,by),has=p=>g.b.some((row,r)=>row.some((v,c)=>v===null&&flips(g.b,r,c,p).length));
  if(has(o))return{g,turn:o};if(has(by))return{g,turn:by};
  const n=g.b.flat().filter(s=>s===by).length,k=g.b.flat().filter(s=>s===o).length;return{g,win:n==k?'draw':n>k?by:o}},
 draw(e,G,me,play){const g=G.g,my=G.turn==me&&G.win==null;e.className='abody';const b=el('div','rv',e);
  g.b.forEach((row,r)=>row.forEach((v,c)=>{const x=el('button','rc',b),legal=v===null&&my&&flips(g.b,r,c,me).length>0;
   x.setAttribute('aria-label',`Row ${r+1}, column ${c+1}${v===null?(legal?', legal move':', empty'):', occupied by player '+(G.players.indexOf(v)+1)}`);x.disabled=!legal;
   if(v!==null)el('i','dc '+(G.players.indexOf(v)?'wd':'bd')+(g.last&&hit([g.last],r,c)?' new':''),x);else if(my&&flips(g.b,r,c,me).length)el('i','hint-dot',x);x.onclick=()=>play({r,c})}));
  const n=i=>g.b.flat().filter(s=>s===G.players[i]).length;el('p','hint',e).textContent=`Black ${n(0)}  ·  White ${n(1)}`}};

const CHESS_GLYPHS={w:{K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙'},b:{K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟'}};
const chessInside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const chessOpp=s=>s==='w'?'b':'w';
function chessAttacked(b,r,c,by){
  const pawnDir=by==='w'?-1:1,sourceRow=r-pawnDir;
  for(const dc of[-1,1])if(b[sourceRow]?.[c+dc]===by+'P')return true;
  for(const[dr,dc]of[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]])
    if(b[r+dr]?.[c+dc]===by+'N')return true;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&b[r+dr]?.[c+dc]===by+'K')return true;
  for(const[dr,dc]of[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
    let y=r+dr,x=c+dc;
    while(chessInside(y,x)){
      const piece=b[y][x];
      if(piece){const slider=dr&&dc?piece[1]==='B':piece[1]==='R';if(piece[0]===by&&(piece[1]==='Q'||slider))return true;break}
      y+=dr;x+=dc
    }
  }
  return false
}
function chessInCheck(b,side){
  for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(b[r][c]===side+'K')return chessAttacked(b,r,c,chessOpp(side));
  return true
}
function chessApplyBoard(b,m){
  const next=b.map(row=>row.slice()),[fr,fc]=m.from,[tr,tc]=m.to,piece=next[fr][fc];
  next[fr][fc]=null;
  if(m.enPassant)next[fr][tc]=null;
  if(m.castle){const rookFrom=m.castle==='K'?7:0,rookTo=m.castle==='K'?5:3;next[fr][rookTo]=next[fr][rookFrom];next[fr][rookFrom]=null}
  next[tr][tc]=piece[1]==='P'&&(tr===0||tr===7)?piece[0]+'Q':piece;
  return next
}
function chessLegalMoves(g,side){
  const b=g.board,moves=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const piece=b[r][c];if(!piece||piece[0]!==side)continue;
    const kind=piece[1],add=(tr,tc,extra={})=>{
      if(chessInside(tr,tc)&&b[tr][tc]?.[0]!==side)moves.push({from:[r,c],to:[tr,tc],...extra})
    };
    if(kind==='P'){
      const dir=side==='w'?-1:1,start=side==='w'?6:1,next=r+dir;
      if(chessInside(next,c)&&!b[next][c]){
        add(next,c);
        if(r===start&&!b[r+2*dir][c])add(r+2*dir,c,{double:true})
      }
      for(const dc of[-1,1])if(chessInside(next,c+dc)){
        if(b[next][c+dc]?.[0]===chessOpp(side))add(next,c+dc);
        else if(g.ep?.[0]===next&&g.ep?.[1]===c+dc)add(next,c+dc,{enPassant:true})
      }
    }else if(kind==='N'){
      for(const[dr,dc]of[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]])add(r+dr,c+dc)
    }else if(kind==='K'){
      for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if(dr||dc)add(r+dr,c+dc);
      const row=side==='w'?7:0,enemy=chessOpp(side),rights=g.castle||{};
      if(r===row&&c===4&&!chessInCheck(b,side)){
        if(rights[side+'K']&&b[row][7]===side+'R'&&!b[row][5]&&!b[row][6]&&!chessAttacked(b,row,5,enemy)&&!chessAttacked(b,row,6,enemy))add(row,6,{castle:'K'});
        if(rights[side+'Q']&&b[row][0]===side+'R'&&!b[row][1]&&!b[row][2]&&!b[row][3]&&!chessAttacked(b,row,3,enemy)&&!chessAttacked(b,row,2,enemy))add(row,2,{castle:'Q'})
      }
    }else{
      const dirs=kind==='R'?[[0,1],[1,0],[0,-1],[-1,0]]:kind==='B'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
      for(const[dr,dc]of dirs){let y=r+dr,x=c+dc;while(chessInside(y,x)){if(b[y][x]){if(b[y][x][0]!==side)add(y,x);break}add(y,x);y+=dr;x+=dc}}
    }
  }
  return moves.filter(m=>!chessInCheck(chessApplyBoard(b,m),side))
}
function chessInitialBoard(){
  const b=grid(8,8),back=['R','N','B','Q','K','B','N','R'];
  for(let c=0;c<8;c++){b[0][c]='b'+back[c];b[1][c]='bP';b[6][c]='wP';b[7][c]='w'+back[c]}
  return b
}
GAMES.chess={
 init:()=>({board:chessInitialBoard(),castle:{wK:true,wQ:true,bK:true,bQ:true},ep:null,last:null}),
 move(g,m,by,G){
  if(G.players.length!==2||!Array.isArray(m.from)||!Array.isArray(m.to))return;
  const side=G.players.indexOf(by)===0?'w':'b',move=chessLegalMoves(g,side).find(x=>x.from[0]===m.from[0]&&x.from[1]===m.from[1]&&x.to[0]===m.to[0]&&x.to[1]===m.to[1]);
  if(!move)return;
  const [fr,fc]=move.from,[tr,tc]=move.to,piece=g.board[fr][fc],captured=move.enPassant?g.board[fr][tc]:g.board[tr][tc],castle={...g.castle};
  const revoke=(p,r,c)=>{
    if(p==='wK')castle.wK=castle.wQ=false;
    if(p==='bK')castle.bK=castle.bQ=false;
    if(p==='wR'&&r===7&&c===0)castle.wQ=false;
    if(p==='wR'&&r===7&&c===7)castle.wK=false;
    if(p==='bR'&&r===0&&c===0)castle.bQ=false;
    if(p==='bR'&&r===0&&c===7)castle.bK=false
  };
  revoke(piece,fr,fc);revoke(captured,tr,tc);
  const board=chessApplyBoard(g.board,move),nextSide=chessOpp(side);
  const next={...g,board,castle,ep:move.double?[(fr+tr)/2,fc]:null,last:{from:move.from,to:move.to}};
  const replies=chessLegalMoves(next,nextSide);
  if(!replies.length)return{g:next,win:chessInCheck(board,nextSide)?by:'draw',turn:by};
  return{g:next}
 },
 status(G,me){
  if(G.win==='draw')return'Stalemate · Draw';
  if(G.win!=null)return'Checkmate · '+(G.win===G.players[0]?'White':'Black')+' wins';
  const side=G.players.indexOf(G.turn)===0?'w':'b',check=chessInCheck(G.g.board,side);
  return check?(G.turn===me?'Check · your move':'Check · waiting for your opponent'):(G.turn===me?'Your move':'Waiting for your opponent')
 },
 draw(e,G,me,play){
  const g=G.g,side=G.players.indexOf(me)===0?'w':'b',canMove=G.turn===me&&G.win==null;
  if(!canMove||chessSelected&&!g.board[chessSelected[0]][chessSelected[1]]?.startsWith(side))chessSelected=null;
  const moves=canMove?chessLegalMoves(g,side):[],selectedMoves=chessSelected?moves.filter(m=>m.from[0]===chessSelected[0]&&m.from[1]===chessSelected[1]):[];
  const checkedSide=G.players.indexOf(G.turn)===0?'w':'b';let checkedKing=null;
  if(chessInCheck(g.board,checkedSide))for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(g.board[r][c]===checkedSide+'K')checkedKing=[r,c];
  e.className='abody chess-game';const board=el('div','chess-board',e);
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=g.board[r][c],target=selectedMoves.find(m=>m.to[0]===r&&m.to[1]===c),square=String.fromCharCode(97+c)+(8-r);
    const classes=['chess-square',(r+c)%2?'dark':'light'];
    if(chessSelected?.[0]===r&&chessSelected?.[1]===c)classes.push('selected');
    if(target)classes.push(p?'capture':'legal');
    if(g.last&&([g.last.from,g.last.to].some(([y,x])=>y===r&&x===c)))classes.push('last');
    if(checkedKing?.[0]===r&&checkedKing?.[1]===c)classes.push('check');
    const cell=el('button',classes.join(' '),board);cell.type='button';cell.dataset.square=square;
    cell.setAttribute('aria-label',`${p?(p[0]==='w'?'White':'Black')+' '+({K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'}[p[1]]):'Empty'}, ${square}${chessSelected?.[0]===r&&chessSelected?.[1]===c?', selected':''}${target?(p?', capture available':', legal move'):''}`);
    cell.setAttribute('aria-pressed',String(chessSelected?.[0]===r&&chessSelected?.[1]===c));
    if(p){const glyph=el('span','chess-piece '+(p[0]==='w'?'white':'black'),cell);glyph.textContent=CHESS_GLYPHS[p[0]][p[1]]}
    cell.onclick=()=>{
      if(!canMove)return;
      const selectedMove=selectedMoves.find(m=>m.to[0]===r&&m.to[1]===c);
      if(selectedMove){const from=chessSelected;chessSelected=null;play({from,to:[r,c]});return}
      if(p?.[0]===side){chessSelected=[r,c];render();return}
      if(chessSelected){chessSelected=null;render()}
    }
  }
 }
};

function recountMines(g){
  for(let r=0;r<g.n;r++)for(let c=0;c<g.n;c++){
    g.cells[r][c].count=0;
    if(g.cells[r][c].mine)continue;
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&g.cells[r+dr]?.[c+dc]?.mine)g.cells[r][c].count++
  }
}
GAMES.minesweeper={
 min:1,max:1,
 init:()=>{mineFlagMode=false;const n=9,mines=10,cells=grid(n,n).map(row=>row.map(()=>({mine:false,revealed:false,flagged:false,count:0})));
  let placed=0;while(placed<mines){const cell=cells[rnd(n)][rnd(n)];if(!cell.mine){cell.mine=true;placed++}}
  const g={n,mines,cells,revealed:0,flags:0,started:false,lost:false,won:false};recountMines(g);return g},
 move(g,m,by){
  const cell=g.cells[m.r]?.[m.c];if(!cell||g.lost||g.won)return;
  if(m.flag){if(cell.revealed||(!cell.flagged&&g.flags>=g.mines))return;cell.flagged=!cell.flagged;g.flags+=cell.flagged?1:-1;return{g,turn:by}}
  if(cell.revealed||cell.flagged)return;
  if(!g.started){
    g.started=true;
    if(cell.mine){
      cell.mine=false;
      const replacement=g.cells.flat().find((other,i)=>!other.mine&&i!==m.r*g.n+m.c);
      replacement.mine=true;recountMines(g)
    }
  }
  if(cell.mine){g.lost=true;g.cells.flat().forEach(x=>{if(x.mine)x.revealed=true});return{g,win:'draw',turn:by}}
  const pending=[[m.r,m.c]];
  while(pending.length){
    const[r,c]=pending.pop(),current=g.cells[r][c];
    if(current.revealed||current.flagged||current.mine)continue;
    current.revealed=true;g.revealed++;
    if(!current.count)for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&g.cells[r+dr]?.[c+dc]&&!g.cells[r+dr][c+dc].revealed)pending.push([r+dr,c+dc])
  }
  if(g.revealed===g.n*g.n-g.mines){g.won=true;return{g,win:by,turn:by}}
  return{g,turn:by}
 },
 status:G=>G.g.lost?'Mine hit · Try another board':G.g.won?'Board cleared · You win':`${G.g.mines-G.g.flags} ${G.g.mines-G.g.flags===1?'mine':'mines'} left · ${G.g.revealed} safe cells revealed`,
 nextLabel:G=>G.g.lost?'Try again':'New board',
 draw(e,G,me,play){
  const g=G.g;e.className='abody mines-game';
  const toolbar=el('div','mines-toolbar',e),mode=el('button','mines-mode',toolbar);
  mode.type='button';mode.setAttribute('aria-pressed',String(mineFlagMode));mode.setAttribute('aria-label',mineFlagMode?'Switch to reveal mode':'Switch to flag mode');mode.textContent=mineFlagMode?'Flag mode':'Reveal mode';
  mode.onclick=()=>{mineFlagMode=!mineFlagMode;render()};
  el('span','mines-count',toolbar).textContent=`${g.mines-g.flags} ${g.mines-g.flags===1?'mine':'mines'}`;
  const board=el('div','mines-board',e);board.style.setProperty('--size',g.n);
  g.cells.forEach((row,r)=>row.forEach((cell,c)=>{
    const classes=['mines-cell'];if(cell.revealed)classes.push('revealed');if(cell.mine)classes.push('mine');if(cell.flagged)classes.push('flagged');
    const button=el('button',classes.join(' '),board);button.type='button';
    button.setAttribute('aria-label',cell.revealed?(cell.mine?'Mine':'Revealed '+cell.count):`Row ${r+1}, column ${c+1}${cell.flagged?', flagged':', hidden'}`);
    if(cell.revealed)button.textContent=cell.mine?'✹':cell.count?String(cell.count):'';
    else if(cell.flagged)button.textContent='⚑';
    if(cell.count)button.dataset.count=cell.count;
    button.disabled=cell.revealed||G.win!=null||(mineFlagMode&&!cell.flagged&&g.flags>=g.mines);
    button.onclick=()=>play(mineFlagMode?{flag:true,r,c}:{r,c});
    button.oncontextmenu=event=>{event.preventDefault();play({flag:true,r,c})}
  }))
 }
};

// Engine
const arena=el('div','',$('room'));arena.id='arena';arena.hidden=true;arena.setAttribute('role','dialog');arena.setAttribute('aria-modal','true');
let gameOpener=null;
arena.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();hid=true;render();return}
  if(event.key!=='Tab')return;
  const controls=[...arena.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
  if(!controls.length){event.preventDefault();return}
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});
function put(x,mv){sync.set('live/game',{...x,n:(G?.n||0)+1,mv:mv?1:0})}
function end(x,w,all){const s={...G.scores};if(w!=='draw')s[w]=(s[w]||0)+1;return{...x,scores:s,win:w,done:all||(G.goal&&w!=='draw'&&s[w]>=G.goal)?1:0}}
function play(mv){if(!G||G.closed||G.win!=null||G.turn!==seat)return;const r=GAMES[G.id].move(JSON.parse(JSON.stringify(G.g)),mv,seat,G);if(!r)return;
  const x={...G,g:r.g,turn:r.turn??nx(G,seat)};put(r.win!==undefined?end(x,r.win):x,1)}
function onGame(v){if(G&&v.n!==G.n+1)return;if(G&&v.mv&&(v.by!==G.turn||G.win!=null))return;G=v;render()}
const next=m=>{chessSelected=null;return put({...G,g:GAMES[G.id].init(G,G.size),turn:G.players[(m?0:G.round+1)%G.players.length],win:undefined,done:0,scores:m?{}:G.scores,round:m?0:G.round+1})};
function drop(gone){const ps=G.players.filter(s=>!gone.includes(s));
  if(ps.length<GAMES[G.id].min)put(ps.length?end({...G,players:ps},ps[0],1):{...G,closed:1});else put({...G,players:ps,turn:ps.includes(G.turn)?G.turn:ps[0]})}
const sb=onSeats;onSeats=()=>{sb();if(!G||G.closed)return;const live=G.players.filter(s=>seats[s]);if(live.length<G.players.length&&seat===Math.min(...live))drop(G.players.filter(s=>!seats[s]))};
function render(){document.querySelectorAll('#glist button').forEach(b=>b.classList.toggle('on',!!G&&!G.closed&&b.dataset.g===G.id));if(!G||G.closed||hid){const wasOpen=!arena.hidden;arena.hidden=true;if(wasOpen&&gameOpener?.isConnected)gameOpener.focus();if(wasOpen)gameOpener=null;return}
  const wasHidden=arena.hidden,hadFocus=arena.contains(document.activeElement),focusedLabel=hadFocus?document.activeElement.getAttribute('aria-label'):null;arena.hidden=false;const d=GAMES[G.id],name=s=>seats[s]?.name||'Player';
  arena.innerHTML='<div class="acard"><div class="ahead"><h2></h2><div class="score"></div></div><div class="abody"></div><div class="afoot"><p></p><div></div></div></div>';
  const q=s=>arena.querySelector(s);q('h2').id='game-title';q('h2').tabIndex=-1;q('h2').textContent=d.name;arena.setAttribute('aria-labelledby','game-title');
  for(const s of G.players){const c=el('span','pl'+(G.turn==s&&G.win==null?' turn':''),q('.score'));c.style.setProperty('--c',d.color?.(G,s)||GAME_COLORS[s]);c.textContent=name(s)+'  '+(G.scores[s]||0)}
  q('p').textContent=d.status?.(G,seat,name)||(G.win!=null?(G.win==='draw'?'Draw':name(G.win)+(G.done?' wins the match':' wins the round')):G.turn==seat?'Your turn':name(G.turn)+'’s turn');
  const f=q('.afoot div'),btn=(t,fn)=>{const b=el('button','',f);b.textContent=t;b.onclick=fn};
  if(G.win!=null)btn(d.nextLabel?.(G)||(G.done?'New match':'Next round'),()=>next(G.done));
  btn('Hide',()=>{hid=true;render()});if(G.players.includes(seat))btn('Leave',()=>{hid=true;drop([seat])});if(G.players.length>1)btn('End for all',()=>put({...G,closed:1}));
  d.draw(q('.abody'),G,seat,play);
  const controls=[...arena.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
  if(wasHidden)controls[0]?.focus();
  else if(hadFocus)(controls.find(control=>focusedLabel&&control.getAttribute('aria-label')===focusedLabel)||controls[0])?.focus()}
function start(id){if(G&&!G.closed&&!G.done){if(G.id!==id)toast('End the current match first');hid=false;render();return}chessSelected=null;if(id==='minesweeper')mineFlagMode=false;const d=GAMES[id],P=Object.keys(seats).map(Number).sort((a,b)=>a-b);
  if(P.length<d.min||P.length>d.max)return toast(`${d.name} needs ${d.min} to ${d.max} players`);
  gameOpener=document.activeElement;const size=d.sizes?.[0],x={id,players:P,np:P.length,slot:Object.fromEntries(P.map((s,i)=>[s,i])),scores:{},size,round:0,turn:P[0]};
  x.g=d.init(x,size);hid=false;put(x)}
// Games panel under the chat: only games that have rules are listed
for(const t of Object.values(LIST))for(const it of t.split(';')){const[id,name,p]=it.split('|'),[min,max]=p.split('-').map(Number),d=GAMES[id]||(GAMES[id]={});Object.assign(d,{name,min,max:max||min});
  if(!d.move)continue;
  const b=el('button','',$('glist'));b.dataset.g=id;
  const title=el('strong','',b);title.textContent=name;
  const players=el('span','',b);players.textContent=`${p} ${p==='1'?'player':'players'}`;
  b.setAttribute('aria-label',`Play ${name}, ${p} ${p==='1'?'player':'players'}`);
  b.onclick=()=>start(id)}
