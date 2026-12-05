// The build substitutes the matching release and public files.
const cacheName = 'ludoteca-' + '__BUILD_ID__';
const files = /* @precache */ [];
const root = new URL('./', self.location);
const urls = new Set(files.map(path => new URL(path, root).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(path=>new Request(new URL(path,root),{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith('ludoteca-')&&key!==cacheName).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method!=='GET'||!request.url.startsWith(root.href))return;
  if(request.mode==='navigate') {
    event.respondWith(fetch(request,{cache:'no-cache'}).catch(async()=>{
      const cache=await caches.open(cacheName);
      return await cache.match(root.href) || Response.error();
    }));
  } else if(urls.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(cache=>
      cache.match(request).then(response=>response||fetch(request))));
  }
});
