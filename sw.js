// Keeps a copy of the app on the phone so it opens with no signal. Entries are not in here; they live in store.js's database.
// When any file changes, raise this number so phones fetch the new version.
const V='w27-1',FILES=['./','index.html','manifest.webmanifest','data.js','life.js','store.js','volcano.js','forest.js','motion.js','boards.js','views.js','fonts/archivo-latin-wght-normal.woff2','fonts/archivo-latin-ext-wght-normal.woff2','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('w27-')&&n!=V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request.mode=='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
