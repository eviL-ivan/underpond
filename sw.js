const version = 'underpond-development'
const files = ['./', ...[/*assets*/]]
if (files.length > 1) {
  // Activate only after every file is available, even if an old tab stays open.
  self.addEventListener('install', (event) => {
    event.waitUntil(
      caches
        .open(version)
        .then((cache) => cache.addAll(files.map((file) => new Request(file, { cache: 'reload' }))))
        .then(() => self.skipWaiting()),
    )
  })
  self.addEventListener('activate', (e) =>
    e.waitUntil(
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys.filter((k) => k.startsWith('underpond-') && k !== version).map((k) => caches.delete(k)),
          ),
        )
        .then(() => self.clients.claim()),
    ),
  )
  self.addEventListener('fetch', (e) => {
    if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin)
      e.respondWith(
        caches
          .open(version)
          .then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
          .then((r) => r || fetch(e.request)),
      )
  })
}
