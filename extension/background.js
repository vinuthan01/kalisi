// Relays between your Kalisi tab and the tab that plays the video
const api=globalThis.browser||chrome,S=api.storage.local,host=u=>{try{return new URL(u).hostname}catch{return''}};
api.runtime.onMessage.addListener((m,s)=>{(async()=>{
  const o=await S.get(['b','h']);
  if(m.t==='bridge')return S.set({b:s.tab.id});
  if(m.t==='rstate'){const{c}=await S.get('c');if(s.tab?.id===c&&o.b)api.tabs.sendMessage(o.b,m).catch(()=>{});return}
  if(m.t==='remote'){const{c}=await S.get('c');if(s.tab?.id===o.b&&c)api.tabs.sendMessage(c,m).catch(()=>{});return}
  if(s.tab?.id===o.b){ // from Kalisi: command or chat for the video tabs
    if(m.url)await S.set({h:host(m.url)});const h=m.url?host(m.url):o.h;
    (await api.tabs.query({})).filter(t=>t.id!==o.b&&host(t.url)===h).forEach(t=>api.tabs.sendMessage(t.id,m).catch(()=>{}));
  }else if(o.b&&host(s.tab?.url)===o.h)api.tabs.sendMessage(o.b,m).catch(()=>{}); // from the video tab
})()});
