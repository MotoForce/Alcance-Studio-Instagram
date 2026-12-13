/* Passe para o Concurso PWA v18.0 • Firebase — © 2026 Nailson Rodrigues de Lima.
 * Cache estritamente publico. NUNCA interceptar /api/, tokens ou Premium.
 */
'use strict';
const CACHE = 'passe-public-v18-0-audit-20261213';
const PREFIX = 'passe-public-';
const SHELL = [
 '/', '/index.html', '/style.css', '/app.js', '/config.js', '/pwa.js',
 '/demo.json', '/biblioteca.html',
 '/expansao/lote-01-pcc-2001-2052.json', '/expansao/lote-02-pcc-2053-3045.json',
 '/expansao/lote-03-pcc-3046-4038.json', '/expansao/lote-04-final-pcc-4039-5000.json', '/brand.webp', '/pix-qr.png', '/manifest.webmanifest',
 '/contrato.html', '/privacidade.html',
 '/icons/icon-192.png', '/icons/icon-512.png',
 '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png'
];
const ASSETS = new Set(SHELL);
const PUBLIC_HTML = new Set(['/', '/index.html', '/contrato.html', '/privacidade.html']);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(x => new Request(new URL(x,self.location.origin),{cache:'reload',credentials:'omit'})));
    // A primeira instalacao assume controle; atualizacoes aguardam comando da tela.
    if(!self.registration.active) await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if(event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;
  // /api/ (inclusive status, Kiwify e Premium) jamais passa pelo cache.
  if(url.pathname.startsWith('/api/') || url.pathname.startsWith('/premium') || !ASSETS.has(url.pathname)) return;
  const key = new Request(new URL(url.pathname,self.location.origin), {credentials:'omit'});
  // Configuracao Firebase: preferir rede para evitar identidade do projeto desatualizada.
  if(PUBLIC_HTML.has(url.pathname) || url.pathname === '/config.js') {
    event.respondWith((async () => {
      try {
        const response = await fetch(req);
        if(response.ok && response.type === 'basic') {
          const cache=await caches.open(CACHE);
          await cache.put(key,response.clone());
        }
        return response;
      } catch (_) {
        const cached = await caches.match(key);
        return cached || new Response('Sem conexão. Abra novamente quando estiver online.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(key);
    if(cached) return cached;
    const response = await fetch(req);
    if(response.ok && response.type === 'basic') {
      const cache=await caches.open(CACHE);
      await cache.put(key,response.clone());
    }
    return response;
  })());
});
