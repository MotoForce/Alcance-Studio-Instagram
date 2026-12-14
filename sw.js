/* Passe para o Concurso — GitHub Pages PWA 18.2.1.
 * Cache relativo ao escopo; não intercepta APIs externas nem requisições não GET.
 */
'use strict';
const CACHE='passe-pages-v18-2-1-counter';
const BASE=self.registration.scope;
const FILES=['./','./index.html','./style.css','./app.js','./config.js','./pwa.js','./access-counter.js','./demo.json','./biblioteca.html','./brand.webp','./pix-qr.png','./manifest.webmanifest','./contrato.html','./privacidade.html','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
const URLS=FILES.map(x=>new URL(x,BASE).href);
const NETWORK_FIRST=new Set(['./','./index.html','./style.css','./app.js','./config.js','./pwa.js','./access-counter.js','./biblioteca.html','./manifest.webmanifest'].map(x=>new URL(x,BASE).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(URLS.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('passe-pages-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||!u.href.startsWith(BASE)||u.pathname.includes('/api/'))return;const key=URLS.find(x=>new URL(x).pathname===u.pathname);if(!key)return;if(NETWORK_FIRST.has(key)){e.respondWith((async()=>{try{const fresh=await fetch(r,{cache:'no-store'});if(fresh.ok){const c=await caches.open(CACHE);await c.put(key,fresh.clone());}return fresh;}catch(_){return (await caches.match(key))||new Response('Sem conexão. Conecte-se para carregar esta página.',{status:503});}})());}else{e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(key);if(hit)return hit;const fresh=await fetch(r);if(fresh.ok)await c.put(key,fresh.clone());return fresh;})());}});
