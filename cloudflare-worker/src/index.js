/* وكيل ملفات الكتب الخارجية — متجر د. صلاح زعرب (v1.5.30)
 *
 * لماذا: archive.org وdownloads.hindawi.org لا يرسلان
 * Access-Control-Allow-Origin على ملفات الكتب، فالمتصفح لا يستطيع
 * قراءة بايتاتها مباشرة. هذا الوكيل يجلب الملف من جهة الخادم
 * ويبثّه للعميل — فيصير رابط الوكيل قابلاً للجلب المباشر (CORS +
 * Range) وينزّله محرك v1.5.28 القابل للاستئناف ملفاً حقيقياً.
 *
 * كيف يُستدعى: GET https://<worker>.workers.dev/?url=<رابط الكتاب
 * المشفّر> — يبنيه العميل عبر buildProxyUrl() في
 * src/lib/resumableDownload.js من VITE_FILE_PROXY_URL.
 *
 * ضمانات التصميم (مُتحقق منها في scripts/test-v1530-download-proxy.mjs):
 *  • قائمة سماح للمضيفات فقط (archive.org + نطاقاته الفرعية،
 *    downloads.hindawi.org) — أي مضيف آخر يرد 403، فليس وكيلاً مفتوحاً.
 *  • بثّ بلا تخزين مؤقت للجسم إطلاقاً: جسم المنبع يُمرَّر كما هو
 *    (upstream.body) — الذاكرة 128MB لكل isolate فلا يُحفظ ملف
 *    كامل أبداً، ولو كان 609MB (أثقل كتاب في المتجر).
 *  • تمرير ترويسة Range وإرجاع 206 مع Content-Range كما هي من
 *    المنبع — الاستئناف يعمل. وإن تجاهل المنبع الـRange ورد 200
 *    يُمرَّر 200 كما هو فيعيد المحرك من الصفر نظيفاً.
 *  • CORS مقيّد بأصول المتجر فقط + Access-Control-Expose-Headers
 *    لـContent-Range/Accept-Ranges/Content-Length/Content-Disposition
 *    — بلا هذه الترويسة لا يستطيع fetch في المتصفح قراءة
 *    Content-Range فيحسب المحرك المجموع خطأً.
 *  • 404/410 من المنبع تُرجع 404 (لا تبويب ولا ملف فارغ).
 *  • Cache-Control: no-store دائماً — بايتات الوكيل لا تُكاش أبداً
 *    (حدّ كاش CDN في الخطة المجانية 512MB لا ينطبق على غير المكاش).
 *  • الملفات المعروف طولها فوق 1GiB تُرفض بـ413 قبل أي بثّ.
 *
 * حدود الخطة المجانية (مقروءة من صفحة حدود Cloudflare الرسمية
 * 2026-12-04 — انظر DEPLOY.md): 100,000 طلب/يوم؛ CPU ‏10ms لكل
 * طلب (انتظار fetch لا يُحسب)؛ بلا حدّ لحجم جسم الاستجابة؛ وبلا
 * حدّ زمني wall-clock لطلب HTTP ما دام العميل متصلاً — فبثّ
 * ملف 609MB على 50Kbps لا يقتله مؤقت، بل يقطعه العميل فقط،
 * ويستأنف المحرك بـRange من حيث توقف. كل استئناف طلب جديد
 * يُحسب في الـ100k/يوم — وهي واسعة جداً لهذا المتجر.
 *
 * لا أسرار هنا: لا مفاتيح ولا رموز — الحماية في قائمة السماح
 * للمضيفات + تقييد CORS بالأصول، والرابط العام يُخبز في حزمة العميل.
 */

const ALLOWED_HOSTS = ['archive.org', 'downloads.hindawi.org']

const ALLOWED_ORIGINS = [
  'https://salahzarab.com',
  'https://www.salahzarab.com',
  'https://00dust81-hub.github.io',
  'https://d-salah-zorob.netlify.app',
]

/* أكبر ملف معروف الطول يُبثّ — فوقه 413 قبل أي بايت. أثقل كتاب
 * في المتجر اليوم 609MB، فالسقف 1GiB يترك هامشاً واسعاً. */
const MAX_KNOWN_BYTES = 1024 * 1024 * 1024

/* الترويسات الوحيدة التي تُمرَّر من المنبع — بلا Set-Cookie وبلا
 * أي ترويسة تعرّف المنبع أكثر من اللازم. */
const PASS_HEADERS = [
  'content-type',
  'content-length',
  'content-range',
  'accept-ranges',
  'content-disposition',
  'etag',
  'last-modified',
]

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
 * بلا Origin (مثلاً curl) تُرجع null فيُقدَّم الملف بلا CORS. */
function corsHeaders(request) {
  const origin = request.headers.get('Origin') || ''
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

function jsonResponse(status, obj, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...(cors || {}) },
  })
}

export default {
  async fetch(request) {
    const cors = corsHeaders(request)

    if (request.method === 'OPTIONS') {
      if (cors === null) return new Response('forbidden', { status: 403 })
      return new Response(null, { status: 204, headers: cors })
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return jsonResponse(405, { error: 'method-not-allowed' }, cors)
    }
    // أصل متصفح غير مسموح (موقع آخر يحاول استعمال الوكيل): 403.
    if (cors === null) {
      return jsonResponse(403, { error: 'origin-not-allowed' }, cors)
    }

    let target = null
    try {
      const raw = new URL(request.url).searchParams.get('url') || ''
      target = new URL(raw)
    } catch {
      return jsonResponse(400, { error: 'bad-url' }, cors)
    }
    if ((target.protocol !== 'https:' && target.protocol !== 'http:') || !isAllowedHost(target.hostname)) {
      return jsonResponse(403, { error: 'host-not-allowed' }, cors)
    }

    const upstreamHeaders = new Headers()
    const range = request.headers.get('Range')
    if (range) upstreamHeaders.set('Range', range)
    upstreamHeaders.set('User-Agent', 'zrb-file-proxy/1.0 (book-store file proxy)')

    let upstream = null
    try {
      upstream = await fetch(target.toString(), {
        method: request.method,
        headers: upstreamHeaders,
        redirect: 'follow',
      })
    } catch {
      return jsonResponse(502, { error: 'upstream-unreachable' }, cors)
    }

    if (upstream.status === 404 || upstream.status === 410) {
      if (upstream.body) { try { await upstream.body.cancel() } catch { /* ignore */ } }
      return jsonResponse(404, { error: 'not-found' }, cors)
    }
    if (!upstream.ok) {
      if (upstream.body) { try { await upstream.body.cancel() } catch { /* ignore */ } }
      return jsonResponse(502, { error: 'upstream-error', status: upstream.status }, cors)
    }

    const knownLength = upstream.headers.get('content-length')
    if (knownLength && Number(knownLength) > MAX_KNOWN_BYTES) {
      if (upstream.body) { try { await upstream.body.cancel() } catch { /* ignore */ } }
      return jsonResponse(413, { error: 'file-too-large' }, cors)
    }

    const headers = new Headers()
    for (const name of PASS_HEADERS) {
      const v = upstream.headers.get(name)
      if (v !== null) headers.set(name, v)
    }
    headers.set('Cache-Control', 'no-store')
    if (cors) {
      for (const [k, v] of Object.entries(cors)) headers.set(k, v)
    }

    /* بثّ مباشر: جسم المنبع يُمرَّر كما هو — بلا قراءة وبلا تخزين.
     * 200 أو 206 كما ردّ المنبع، مع ترويساته الممرَّرة أعلاه. */
    return new Response(request.method === 'HEAD' ? null : upstream.body, {
      status: upstream.status,
      headers,
    })
  },
}
