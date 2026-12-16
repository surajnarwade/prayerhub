// Minimal offline support: precache the app shell + its assets on install,
// then serve everything same-origin from cache while refreshing in the background.
const CACHE = 'prayerhub-v4'
const ROOT = self.registration.scope

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const html = await (await fetch(ROOT, { cache: 'reload' })).text()
    const urls = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
      .map(m => new URL(m[1], ROOT).href)
      .filter(u => u.startsWith(ROOT))
    // fonts/images referenced from the stylesheets
    for (const css of urls.filter(u => u.endsWith('.css'))) {
      const text = await (await fetch(css)).text()
      for (const m of text.matchAll(/url\(([^)]+)\)/g)) {
        const u = new URL(m[1].replace(/["']/g, ''), css).href
        if (u.startsWith(ROOT)) urls.push(u)
      }
    }
    await cache.addAll([ROOT, ...new Set(urls)])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const cached = await cache.match(req.mode === 'navigate' ? ROOT : req, { ignoreSearch: true })
    const refresh = fetch(req).then(res => {
      if (res.ok) cache.put(req.mode === 'navigate' ? ROOT : req, res.clone())
      return res
    })
    if (cached) { refresh.catch(() => {}); return cached }
    return refresh
  })())
})
