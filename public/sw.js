/* Passe para o Concurso PWA v18.1.3 — atualização resiliente.
 * Cache apenas de recursos públicos; /api/ e dados autenticados nunca são interceptados.
 */
'use strict';
const CACHE = 'passe-multiconcursos-v18-1-3-network-refresh';
const PREFIX = 'passe-multiconcursos-';
const SHELL = [
 '/', '/index.html', '/style.css', '/app.js', '/config.js', '/pwa.js',
 '/demo.json', '/biblioteca.html', '/brand.webp', '/pix-qr.png', '/manifest.webmanifest',
 '/contrato.html', '/privacidade.html',
 '/icons/icon-192.png', '/icons/icon-512.png',
 '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png'
];
const ASSETS = new Set(SHELL);
const NETWORK_FIRST = new Set(['/','/index.html','/style.css','/app.js','/config.js','/pwa.js','/biblioteca.html','/manifest.webmanifest']);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(x => new Request(new URL(x,self.location.origin),{cache:'reload',credentials:'omit'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => { if(event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/premium') || !ASSETS.has(url.pathname)) return;
  const key=new Request(new URL(url.pathname,self.location.origin),{credentials:'omit'});
  if(NETWORK_FIRST.has(url.pathname)) {
    event.respondWith((async()=>{
      try {
        const response=await fetch(req,{cache:'no-store'});
        if(response.ok && response.type==='basic') { const cache=await caches.open(CACHE); await cache.put(key,response.clone()); }
        return response;
      } catch(_) { return (await caches.match(key)) || new Response('Sem conexão. Abra novamente quando estiver online.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}}); }
    })());
    return;
  }
  event.respondWith((async()=>{
    const cached=await caches.match(key); if(cached)return cached;
    const response=await fetch(req);
    if(response.ok && response.type==='basic') { const cache=await caches.open(CACHE); await cache.put(key,response.clone()); }
    return response;
  })());
});
