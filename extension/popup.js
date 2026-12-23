const api=globalThis.browser||chrome;
api.storage.local.get(['b','h','chat']).then(o=>{s.textContent=o.b?'Linked to your Kalisi tab'+(o.h?'. Watching on '+o.h:''):'Open your Kalisi room in a tab first.';c.checked=o.chat!==false});
c.onchange=()=>api.storage.local.set({chat:c.checked});
go.onclick=async()=>{const[t]=await api.tabs.query({active:true,currentWindow:true});await api.storage.local.set({c:t.id});api.tabs.sendMessage(t.id,{t:'watch'}).then(()=>go.textContent='Controlling this tab',()=>go.textContent='Reload this tab first')};
