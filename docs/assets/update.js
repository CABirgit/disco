(()=>{'use strict';let updating=false;
async function refresh(target='home'){
 if(updating)return;updating=true;
 let notice=document.getElementById('app-update-notice');if(!notice){notice=document.createElement('div');notice.id='app-update-notice';notice.className='app-update-notice';document.body.append(notice);}notice.textContent='Disco wird aktualisiert. Dein Lernfortschritt bleibt erhalten.';
 try{await window.DiscoCloud?.sync();}catch{}
 try{const root=new URL('./',document.baseURI);if('serviceWorker'in navigator){const regs=await navigator.serviceWorker.getRegistrations();for(const r of regs)if(r.scope===root.href)await r.unregister();}if('caches'in window){for(const key of await caches.keys())if(key.startsWith('disco-core:'+root.pathname+':'))await caches.delete(key);}root.searchParams.delete('view');root.searchParams.set('update',Date.now().toString());location.replace(root.href);}catch{location.reload();}
}
document.addEventListener('click',event=>{const button=event.target.closest('button[data-view="grammar"]');if(button&&window.Disco&&!window.Disco.features?.grammar){event.preventDefault();event.stopImmediatePropagation();refresh('home');}},true);
window.addEventListener('disco:login',()=>{const url=new URL(location.href);if(url.searchParams.has('view')||url.searchParams.has('update')){url.searchParams.delete('view');url.searchParams.delete('update');history.replaceState(null,'',url.pathname+url.search+url.hash);}window.Disco?.showView('home');});
if('serviceWorker'in navigator){let controller=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!controller){controller=navigator.serviceWorker.controller;return;}if(document.getElementById('app-update-notice'))return;const box=document.createElement('div');box.id='app-update-notice';box.className='app-update-notice';const text=document.createElement('span');text.textContent='Eine neue Disco-Version ist bereit.';const button=document.createElement('button');button.className='button secondary';button.textContent='Jetzt aktualisieren';button.onclick=()=>refresh(new URLSearchParams(location.search).get('view')||'home');box.append(text,button);document.body.append(box);});}
window.DiscoUpdate={refresh};
})();
