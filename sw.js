// Do not cache chat data, login details or API responses.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
    if (event.request.mode === 'navigate' && new URL(event.request.url).origin === self.location.origin) {
        event.respondWith(fetch(event.request).catch(() => new Response('<!doctype html><meta name=viewport content="width=device-width"><title>Nexus offline</title><body style="background:#151922;color:white;font:18px system-ui;padding:32px"><h1>Nexus is offline</h1><p>Connect to the internet, then reload to access your chats.</p><button onclick="location.reload()">Retry</button></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 })));
    }
});
