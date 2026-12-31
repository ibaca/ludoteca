// The build substitutes the matching release and public files.
const cacheName = 'ludoteca-' + '__BUILD_ID__';
const files = /* @precache */ [];
const root = new URL('./', self.location);
const urls = new Set(files.map(path => new URL(path, root).href));

function immutableArt(path) {
  return path.startsWith('./art/')&&/\.[a-f0-9]{20}\.webp$/.test(path);
}

async function prepareRelease() {
  const cache=await caches.open(cacheName);
  const oldNames=(await caches.keys()).filter(key=>key.startsWith('ludoteca-')&&key!==cacheName);
  const oldCaches=await Promise.all(oldNames.map(key=>caches.open(key)));
  const requests=await Promise.all(files.map(async path=>{
    const url=new URL(path,root);
    if(immutableArt(path)) {
      for(const old of oldCaches) {
        const previous=await old.match(url.href);
        if(previous) {
          await cache.put(url.href,previous);
          return null;
        }
      }
    }
    return new Request(url,{cache:'reload'});
  }));
  await cache.addAll(requests.filter(Boolean));
}

self.addEventListener('install', event => {
  event.waitUntil(prepareRelease());
});
// Activate only on an explicit update from the home screen.
self.addEventListener('message', event => {
  if(event.data?.type==='LUDOTECA_ACTIVATE_UPDATE')self.skipWaiting();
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
    event.respondWith(fetch(request,{cache:new URL(request.url).searchParams.has('fresh')?'reload':'no-cache'}).catch(async()=>{
      const cache=await caches.open(cacheName);
      return await cache.match(root.href) || Response.error();
    }));
  } else if(urls.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(cache=>
      cache.match(request).then(response=>response||fetch(request))));
  }
});
