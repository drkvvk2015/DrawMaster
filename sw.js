const CACHE="drawmaster-studio-v32";
const FILES=["./","./index.html","./styles.css","./app.js","./curriculum.js","./features.js","./experience.js","./experience.css","./vision-assessment.js","./vision-assessment.css","./welcome.css","./studio.css","./homography.js","./procraft-engine.js","./project-model.js","./project-store.js","./project-studio.js","./project-studio.css","./reference-image-studio.js","./reference-image-studio.css","./studio-layers.css","./studio-layers.js","./studio-transform.js","./studio-guides.js","./learner-academy.js","./learner-academy.css","./manifest.webmanifest","./offline.html","./assets/icon.svg"];
const OPTIONAL_FILES=["./procraft-wasm/pkg/drawmaster_procraft_wasm.js","./procraft-wasm/pkg/drawmaster_procraft_wasm_bg.wasm"];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.delete("./studio.css");
 await cache.addAll(FILES);
 // WASM is optional for the static JavaScript fallback build, but cache it when the
 // Vercel preview/release package includes it.
 await Promise.all(OPTIONAL_FILES.map(file=>cache.add(file).catch(()=>null)));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==="navigate"){
  event.respondWith((async()=>{try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE);cache.put("./index.html",response.clone())}return response}catch{return (await caches.match(request))||(await caches.match("./"))||(await caches.match("./offline.html"))}})());
  return;
 }
 event.respondWith((async()=>{const cached=await caches.match(request);if(cached)return cached;try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE);await cache.put(request,response.clone())}return response}catch{return (await caches.match("./offline.html"))||Response.error()}})());
});
