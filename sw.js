/* T-Home service worker: app shell offline cache (network first for API calls) */
const V='thome-v21';
const SHELL=['./','index.html','css/th.css','js/core.js','js/changelog.js','js/home.js','js/sys.js','js/widgets.js','js/batguide.js','js/cloud.js','js/apps/store.js','js/apps/settings.js','js/apps/help.js','js/apps/photos.js','js/apps/camera.js','js/apps/contacts.js','js/apps/reminders.js','js/apps/files.js','js/apps/passwords.js','js/apps/translate.js','js/apps/voice.js','js/apps/maps.js','js/apps/weather.js','js/apps/remote.js','lib/leaflet/leaflet.js','lib/leaflet/leaflet.css','img/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))}});
