// No chat, API response or login data is cached.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.mode !== 'navigate' || new URL(request.url).origin !== self.location.origin) return;

    // GitHub Pages gives HTML a ten-minute cache lifetime. Revalidate the app entry on each visit.
    const appEntry = request.method === 'GET' && nxIsAppEntry(request.url, self.registration.scope);
    const response = appEntry ? fetch(request, {cache: 'no-cache'}) : fetch(request);
    event.respondWith(response.catch(() => new Response('<!doctype html><meta name=viewport content="width=device-width"><title>Nexus offline</title><body style="background:#151922;color:white;font:18px system-ui;padding:32px"><h1>Nexus is offline</h1><p>Reconnect to access your chats.</p><button onclick="location.reload()">Retry</button></body>', {headers: {'Content-Type': 'text/html; charset=utf-8'}, status: 503})));
});
self.addEventListener('push',event=>{event.waitUntil(self.registration.showNotification('Nexus',{body:'You have a new mention. Open Nexus to view it.',icon:'./icon-192.png',badge:'./icon-192.png',tag:'nexus-mention',renotify:true}));});
// Account recovery and verification pages cannot consume nx-open-inbox.
function nxIsAppEntry(url,scope){
    const candidate=new URL(url),root=new URL(scope),app=new URL('./index.html',root);
    return candidate.origin===root.origin&&(candidate.pathname===root.pathname||candidate.pathname===app.pathname);
}
self.addEventListener('notificationclick',event=>{
    event.notification.close();
    event.waitUntil((async()=>{
        const url=new URL('./index.html',self.registration.scope);
        url.searchParams.set('inbox','1');
        const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
        for(const c of windows){
            if(!nxIsAppEntry(c.url,self.registration.scope))continue;
            try{await c.focus();c.postMessage({type:'nx-open-inbox'});return;}catch{}
        }
        await self.clients.openWindow(url.href);
    })());
});
