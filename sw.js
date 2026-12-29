const prefix = 'mukkamal-daftar-'
const version = prefix + '2'
const assets = ['./', './index.html', './style.css', './app.js?v=2', './poems.json?v=2',
  './river.svg', './manifest.webmanifest', './192.png', './512.png']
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
