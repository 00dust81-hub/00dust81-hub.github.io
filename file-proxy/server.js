// وكيل ملفات الكتب الخارجية — بديل Cloudflare Worker على Render (مجاني)
// نفس العقد تماماً: GET /?url=<رابط الكتاب المشفّر> — يبثّ الملف مع CORS + Range.
// لماذا Render: دخول Cloudflare مرفوض من متصفحاتنا (Turnstile) — وRender شغال
// أصلاً عندنا (خادم الفيديو + البوت)، ويدعم البث الطويل بلا حدّ زمني قاتل.
// بلا أي اعتماديات: Node 18+ (fetch العام) فقط — لا npm install فعلياً.
// الحماية: قائمة سماح للمضيفات + CORS مقيّد بأصول المتجر — ليس وكيلاً مفتوحاً.

const http = require('node:http')
const { Readable } = require('node:stream')

const ALLOWED_HOSTS = ['archive.org', 'downloads.hindawi.org']
const ALLOWED_ORIGINS = [
  'https://salahzarab.com',
  'https://www.salahzarab.com',
  'https://00dust81-hub.github.io',
  'https://d-salah-zorob.netlify.app',
]
/* أكبر ملف معروف الطول يُبثّ — فوقه 413 قبل أي بايت. أثقل كتاب 609MB. */
const MAX_KNOWN_BYTES = 1024 * 1024 * 1024
const PASS_HEADERS = [
  'content-type',
  'content-length',
  'content-range',
  'accept-ranges',
  'content-disposition',
  'etag',
  'last-modified',
]
const PORT = process.env.PORT || 3000

function isAllowedHost(hostname) {
  const h = String(hostname || '').toLowerCase()
  return ALLOWED_HOSTS.some((allowed) => h === allowed || h.endsWith(`.${allowed}`))
}

function isAllowedOrigin(origin) {
  if (!origin) return false
  if (ALLOWED_ORIGINS.includes(origin)) return true
  // تطوير محلي فقط: أي منفذ على localhost.
  try {
    const u = new URL(origin)
    return u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')
  } catch {
    return false
  }
}

/* ترويسات CORS للأصل المسموح فقط، أو null للأصل المرفوض.
 * بلا Origin (مثلاً curl) تُرجع {} فيُقدَّم الملف بلا CORS. */
function corsHeaders(req) {
  const origin = req.headers.origin || ''
  if (!origin) return {}
  if (!isAllowedOrigin(origin)) return null
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Range',
    'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length, Content-Disposition',
    Vary: 'Origin',
  }
}

function json(res, status, obj, cors) {
  const body = JSON.stringify(obj)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    ...(cors || {}),
  })
  res.end(body)
}

const server = http.createServer(async (req, res) => {
  let pathname = '/'
  try {
    pathname = new URL(req.url, 'http://proxy').pathname
  } catch { /* ignore */ }

  // فحص الصحة — للـkeep-alive وللـRender. لا يحتاج Origin ولا url.
  if (pathname === '/health') {
    return json(res, 200, { ok: true }, {})
  }

  const cors = corsHeaders(req)

  if (req.method === 'OPTIONS') {
    if (cors === null) {
      res.writeHead(403)
      res.end('forbidden')
      return
    }
    res.writeHead(204, cors)
    res.end()
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return json(res, 405, { error: 'method-not-allowed' }, cors)
  }
  // أصل متصفح غير مسموح (موقع آخر يحاول استعمال الوكيل): 403.
  if (cors === null) {
    return json(res, 403, { error: 'origin-not-allowed' }, cors)
  }

  let target = null
  try {
    const u = new URL(req.url, 'http://proxy')
    target = new URL(u.searchParams.get('url') || '')
  } catch {
    return json(res, 400, { error: 'bad-url' }, cors)
  }
  if ((target.protocol !== 'https:' && target.protocol !== 'http:') || !isAllowedHost(target.hostname)) {
    return json(res, 403, { error: 'host-not-allowed' }, cors)
  }

  const headers = {}
  if (req.headers.range) headers.Range = req.headers.range
  headers['User-Agent'] = 'zrb-file-proxy/1.0 (book-store file proxy)'

  let upstream = null
  try {
    upstream = await fetch(target.toString(), {
      method: req.method,
      headers,
      redirect: 'follow',
    })
  } catch {
    return json(res, 502, { error: 'upstream-unreachable' }, cors)
  }

  if (upstream.status === 404 || upstream.status === 410) {
    try { await upstream.body?.cancel() } catch { /* ignore */ }
    return json(res, 404, { error: 'not-found' }, cors)
  }
  if (!upstream.ok) {
    try { await upstream.body?.cancel() } catch { /* ignore */ }
    return json(res, 502, { error: 'upstream-error', status: upstream.status }, cors)
  }

  const knownLength = upstream.headers.get('content-length')
  if (knownLength && Number(knownLength) > MAX_KNOWN_BYTES) {
    try { await upstream.body?.cancel() } catch { /* ignore */ }
    return json(res, 413, { error: 'file-too-large' }, cors)
  }

  const out = {}
  for (const name of PASS_HEADERS) {
    const v = upstream.headers.get(name)
    if (v !== null) out[name] = v
  }
  out['Cache-Control'] = 'no-store'
  if (cors) Object.assign(out, cors)

  /* بثّ مباشر: جسم المنبع يُمرَّر كما هو — بلا قراءة وبلا تخزين.
   * 200 أو 206 كما ردّ المنبع، مع ترويساته الممرَّرة أعلاه. */
  res.writeHead(upstream.status, out)
  if (req.method === 'HEAD' || !upstream.body) {
    res.end()
    return
  }
  try {
    const stream = Readable.fromWeb(upstream.body)
    stream.on('error', () => { try { res.destroy() } catch { /* ignore */ } })
    req.on('close', () => { try { stream.destroy() } catch { /* ignore */ } })
    stream.pipe(res)
  } catch {
    try { res.destroy() } catch { /* ignore */ }
  }
})

server.listen(PORT, () => console.log(`zrb-file-proxy listening on ${PORT}`))
