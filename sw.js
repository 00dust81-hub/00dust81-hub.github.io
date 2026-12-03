/* Service worker for the re-hosted store.
 *
 * It does exactly five things — nothing else is intercepted, so every other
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
 *     refreshes the cache in the background. Any failure falls back to the
 *     network (fail-open), so images can never break because of it.
 *  4. (v1.5.28 — أمر أحمد: بلا شاشة «أعد المحاولة» أبداً) Cache the app
 *     shell: hashed JS/CSS under /assets/** cache-first (a hash never
 *     changes content, so a cached copy is always correct), and
 *     navigations network-first with a 5s timeout + cache fallback — on
 *     very slow or dead net the store opens calmly from the cache after
 *     the first visit instead of a dead-end card. Navigations stay
 *     network-first so a new publish is picked up immediately when the
 *     net is fine (the WK_PUBLISH pill logic depends on it).
 *  5. (v1.5.28) Cache the static catalog fallback
 *     (/files/catalog-fallback.json), stale-while-revalidate — the book
 *     list opens from cache on dead net, refreshed in the background.
 */
const PUBLISH = 'zrb-v2'
const DB_NAME = 'zrb-local'
const STORE = 'uploads'
const COVERS_CACHE = 'zrb-covers-v1'
const SHELL_CACHE = 'zrb-shell-v1'
const NAV_TIMEOUT_MS = 5000

self.addEventListener('install', (event) => {
  self.skipWaiting()
  // Warm the shell cache on install (best effort — a failure changes
  // nothing; the runtime handlers fill the cache on first use).
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(SHELL_CACHE)
        await cache.addAll(['/index.html', '/files/catalog-fallback.json']).catch(() => {})
      } catch { /* ignore */ }
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // احذف كاشات الأغلفة والهيكل القديمة (إصدار غير الحالي) عند التفعيل.
      try {
        const keys = await caches.keys()
        await Promise.all(
          keys
            .filter((k) =>
              (k.startsWith('zrb-covers-') && k !== COVERS_CACHE) ||
              (k.startsWith('zrb-shell-') && k !== SHELL_CACHE))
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

/* (v1.5.28) أصول مُهشّشة — cache-first: الاسم يحمل الهاش فالمحتوى
 * لا يتغيّر أبداً؛ نسخة محفوظة صحيحة دائماً. أي خطأ يعود للشبكة. */
async function serveAsset(request) {
  try {
    const cache = await caches.open(SHELL_CACHE)
    const hit = await cache.match(request)
    if (hit) return hit
    const res = await fetch(request)
    try {
      if (res && res.ok) await cache.put(request, res.clone())
    } catch { /* ignore */ }
    return res
  } catch {
    return fetch(request)
  }
}

/* (v1.5.28) الكتالوج الثابت — stale-while-revalidate: يُعرض فوراً
 * من الكاش على نت ميت، ويُحدَّث في الخلفية. */
async function serveCatalog(request) {
  try {
    const cache = await caches.open(SHELL_CACHE)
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

/* (v1.5.28) التنقّل — network-first مع مهلة 5ث + بديل محفوظ: على نت
 * سليم يصل إصدار index.html الجديد فوراً (منطق WK_PUBLISH يعتمد
 * على ذلك)؛ على نت بطيء جداً أو ميت يفتح الهيكل المحفوظ بهدوء بدل
 * بطاقة طريق مسدود. تُحفظ نسخة الشبكة في الكاش متى وصلت — حتى بعد
 * انقضاء المهلة — لتكون جاهزة للمرة التالية. */
async function serveNavigation(request) {
  const cache = await caches.open(SHELL_CACHE).catch(() => null)
  const cached = cache ? await cache.match(request).catch(() => null) : null
  let timer = null
  const timeout = new Promise((resolve) => {
    // Guard: a bare setTimeout is missing in the node vm test harness —
    // there the network promise alone decides the race.
    if (typeof setTimeout === 'function') timer = setTimeout(() => resolve(null), NAV_TIMEOUT_MS)
  })
  const network = fetch(request)
    .then(async (res) => {
      try {
        if (timer) clearTimeout(timer)
        if (res && res.ok && cache) await cache.put(request, res.clone()).catch(() => {})
      } catch { /* ignore */ }
      return res
    })
    .catch(() => null)
  try {
    const res = await Promise.race([network, timeout])
    if (res) return res
    if (cached) return cached
    const late = await network
    if (late) return late
    return fetch(request)
  } catch {
    if (cached) return cached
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
    return
  }
  // v1.5.28 — هيكل التطبيق + الكتالوج: نفس المصدر + GET فقط.
  if (url.origin === self.location.origin && event.request.method === 'GET') {
    if (url.pathname.startsWith('/assets/')) {
      event.respondWith(serveAsset(event.request))
      return
    }
    if (url.pathname === '/files/catalog-fallback.json') {
      event.respondWith(serveCatalog(event.request))
      return
    }
    if (event.request.mode === 'navigate') {
      event.respondWith(serveNavigation(event.request))
    }
  }
})
