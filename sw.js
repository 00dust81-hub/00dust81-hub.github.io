/* Service worker for the re-hosted store.
 *
 * It does exactly three things — nothing else is intercepted, so every other
 * request goes to the network exactly as it would without a worker:
 *
 *  1. Serve files the admin/visitors uploaded in this browser: storage.upload
 *     keeps the blob in IndexedDB (database "zrb-local", store "uploads") and
 *     returns a /files/uploads/<id>/<name> URL; this worker answers those
 *     URLs from IndexedDB, so uploaded covers, receipts and PDFs keep working
 *     across reloads without any server.
 *  2. Answer the app's publish-mark question (WK_PUBLISH) with the same mark
 *     stamped into index.html, so the "Updated — tap to refresh" pill only
 *     shows when a real new publish lands.
 *  3. (v1.5.15) Cache the store's cover images (/files/covers/**),
 *     stale-while-revalidate: a repeat visit shows the covers instantly
 *     from cache even on a very slow connection, while the network
 *     refreshes the cache in the background. Any failure falls back to
 *     the network (fail-open), so images can never break because of it.
 */
const PUBLISH = 'zrb-v2'
const DB_NAME = 'zrb-local'
const STORE = 'uploads'
const COVERS_CACHE = 'zrb-covers-v1'

self.addEventListener('install', (event) => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // احذف كاشات الأغلفة القديمة (إصدار غير الحالي) عند التفعيل.
      try {
        const keys = await caches.keys()
        await Promise.all(
          keys
            .filter((k) => k.startsWith('zrb-covers-') && k !== COVERS_CACHE)
            .map((k) => caches.delete(k)),
        )
      } catch { /* ignore */ }
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'WK_PUBLISH') {
    const port = event.ports && event.ports[0]
    if (port) port.postMessage({ type: 'WK_PUBLISH', publish: PUBLISH })
  }
})

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('idb-open-failed'))
  })
}

async function serveUpload(url) {
  const parts = url.pathname.split('/')
  const id = parts[3] || ''
  try {
    const db = await openDb()
    const rec = await new Promise((resolve, reject) => {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(id)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error || new Error('idb-read-failed'))
    })
    if (!rec || !rec.blob) return new Response('Not found', { status: 404 })
    return new Response(rec.blob, {
      headers: {
        'Content-Type': rec.type || 'application/octet-stream',
        'Content-Disposition': 'inline; filename="' + encodeURIComponent(rec.name || 'file') + '"',
        'Cache-Control': 'no-cache',
      },
    })
  } catch (err) {
    return new Response('Unavailable', { status: 503 })
  }
}

/* (v1.5.15) أغلفة المتجر — stale-while-revalidate: إن وُجدت في الكاش
 * تُعرض فوراً وتُحدَّث في الخلفية؛ وإن لم توجد تُجلب من الشبكة
 * وتُحفظ في الكاش. أي خطأ يعود للشبكة مباشرة (fail-open). */
async function serveCover(request) {
  try {
    const cache = await caches.open(COVERS_CACHE)
    const hit = await cache.match(request)
    const network = fetch(request)
      .then(async (res) => {
        try {
          if (res && res.ok) await cache.put(request, res.clone())
        } catch { /* ignore */ }
        return res
      })
      .catch(() => null)
    if (hit) {
      network.catch(() => {})
      return hit
    }
    const res = await network
    if (res) return res
    return fetch(request)
  } catch {
    return fetch(request)
  }
}

self.addEventListener('fetch', (event) => {
  let url
  try { url = new URL(event.request.url) } catch { return }
  if (url.pathname.startsWith('/files/uploads/') && event.request.method === 'GET') {
    event.respondWith(serveUpload(url))
    return
  }
  // v1.5.15 — أغلفة المتجر فقط: نفس المصدر + GET + مسار /files/covers/.
  if (
    url.origin === self.location.origin &&
    url.pathname.startsWith('/files/covers/') &&
    event.request.method === 'GET'
  ) {
    event.respondWith(serveCover(event.request))
  }
})
