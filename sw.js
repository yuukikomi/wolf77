const v='wolf-77-34'
self.oninstall=e=>e.waitUntil(caches.open(v).then(c=>c.addAll(['./','./index.html','./app.webmanifest','./wolf.svg','./app.js?v=34','./board.js','./worker.min.js','./tesseract.min.js','./tesseract-core-lstm.wasm.js','./chi_tra.traineddata'].map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(()=>caches.open(v).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('./'):Response.error())))))}
