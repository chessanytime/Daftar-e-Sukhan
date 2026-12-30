const prefix = 'mukkamal-daftar-'
const version = prefix + '21'
const artwork = prefix + 'art-v1'
const assets = ['./', './index.html', './style.css?v=14', './app.js?v=21', './poems.json?v=21',
  './stage.svg', './river.svg', './manifest.webmanifest', './192.png', './512.png',
  './poetry.html','./read.html','./notebook.html','./listen.html','./books.html','./poet.html',
  './saved.html','./horizon.svg','./instagram.html','./contact.html','./grove.js?v=20',
  './grove.css?v=19','./scene.js?v=21','./scene.css?v=18','./fiber.svg']
const urls = new Set(assets.map(path => new URL(path,self.registration.scope).href))
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(
    [...urls].map(url => new Request(url, {cache:'no-cache'}))
  )).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== version && key !== artwork)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
// Keep image paths immutable. Change the URL when replacing a painting.
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const image = /\.(webp|jpe?g)$/i.test(new URL(request.url).pathname)
  if (!image && !urls.has(request.url)) return
  event.respondWith((async () => {
    const cache = await caches.open(image ? artwork : version)
    const hit = await cache.match(request)
    if (hit) return hit
    const response = await fetch(request)
    if (response.ok && response.status === 200) {
      try { await cache.put(request,response.clone()) } catch {}
    }
    return response
  })())
})
