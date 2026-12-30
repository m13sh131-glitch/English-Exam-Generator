const cacheName='eth-student-v6-1'
const resources=['./?student','./app.js?v=6','./style.css?v=6','./engine.js','./bank.js','./pdf.js','./student.webmanifest','./icon192.png','./icon512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(resources))))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&resources.some(p=>new URL(p,self.location).href===event.request.url))
 event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)))
})
