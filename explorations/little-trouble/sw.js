const prefix='little-trouble:'+self.registration.scope+':'
const name=prefix+'826f5abf76c48c'
const files=["./assets/band-nap-C0FOAFzn.webp","./assets/ensemble-BF05nQUs.mp3","./assets/guide-CoNnXaxo.mp3","./assets/hills-OziZLS0u.webp","./assets/index-DhqtI4Bx.js","./assets/index-DmoBlW2b.css","./assets/kitchen-loo-CEfGKpRt.webp","./assets/lilita-one-latin-400-normal-87r-Z-Re.woff2","./assets/lilita-one-latin-400-normal-DXkechA3.woff","./assets/maker-button-D3gIrY5c.webp","./assets/nunito-latin-800-normal-D-J0wlBY.woff","./assets/nunito-latin-800-normal-Dz8SOQK_.woff2","./assets/rapier.es-DJGqeYTL.js","./assets/salon-paint-B3owJwsb.webp","./assets/shapes-blocks-BbRjEohF.webp","./button.svg","./credits.txt","./icon-180.png","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"]
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(name)
  await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const path=new URL(event.request.url)
  path.search='';path.hash=''
  if(path.href===self.registration.scope)path.pathname+='index.html'
  if(!urls.has(path.href))return
  event.respondWith(caches.open(name).then(async cache=>await cache.match(path.href)||fetch(event.request)))
})