// Runs on the Kalisi page: passes messages between the page and the extension
const api=globalThis.browser||chrome,hello=()=>postMessage({kalisi:'hello'},'*');
api.runtime.sendMessage({t:'bridge'});hello();
addEventListener('message',e=>{if(e.source!==window)return;if(e.data?.kalisi==='ping')hello();if(e.data?.kalisi==='out')api.runtime.sendMessage(e.data.m)});
api.runtime.onMessage.addListener(m=>postMessage({kalisi:'in',m},'*'));
