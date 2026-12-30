const prefix = 'mukkamal-daftar-'
const version = prefix + '19'
const assets = ['./', './index.html', './style.css?v=14', './app.js?v=14', './poems.json?v=14',
  './stage.svg', './dusk.webp', './river.svg', './manifest.webmanifest', './192.png', './512.png']
assets.push('./spread2.jpg', './spread4.jpg', './spread5.jpg', './nine.jpg', './nineb.jpg', './ten.jpg', './tenb.jpg', './spread1.jpg', './spread6.jpg', './spread7.jpg', './spread8.jpg')
assets.push('./poetry.html','./read.html','./notebook.html','./listen.html','./books.html','./poet.html','./saved.html','./horizon.svg','./naveen.jpg','./instagram.html')
assets.push('./contact.html','./grove.js?v=19','./grove.css?v=19')
for (let i = 0; i < 12; i++) assets.push('./art/' + String(i).padStart(2,'0') + '.webp')
assets.push('./scene.js?v=17','./scene.css?v=18','./fiber.svg')
for (let i = 0; i < 11; i++) assets.push('./scenes/' + String(i).padStart(2,'0') + '.webp')
for (let i = 0; i < 6; i++) assets.push('./views/' + i + '.webp')
for(let i=12;i<=21;i++) assets.push('./scenes/'+i+'.webp')
const urls = new Set(assets.map(path => new URL(path,self.registration.scope).href))
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(assets.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !urls.has(request.url)) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    try {
      const response = await fetch(request, { cache: 'no-cache' })
      if (response.ok) {
        await cache.put(request, response.clone())
        return response
      }
      return await cache.match(request) || response
    } catch {
      return await cache.match(request) || Response.error()
    }
  })())
})
