const CACHE="bd-rail-tracker-v44";
const FILES=["/","/index.html","/styles.css","/app.js","/live-3d.js","/transport-hub.js","/transport-hub.css","/data/transport-directory.json","/railo-routes.js","/route-details.css","/data/verified-routes.json","/data/station-train-index.json","/data/osm-railway-stations-2026-11.geojson","/data/osm-railway-network-manifest.json","/data/railbd-train-details-candidates.json","/manifest.webmanifest","/icons/icon.svg","/robots.txt","/sitemap.xml"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("bd-rail-tracker-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(url.pathname==="/data/transport-directory.json"){
  event.respondWith(fetch(request).then(response=>{if(response.ok)caches.open(CACHE).then(cache=>cache.put(request,response.clone()));return response}).catch(()=>caches.match(request)));
  return;
 }
 if(request.mode==="navigate"){
  event.respondWith(fetch(request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put("/index.html",copy));return response}).catch(()=>caches.match("/index.html")));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok)caches.open(CACHE).then(cache=>cache.put(request,response.clone()));return response})));
});
