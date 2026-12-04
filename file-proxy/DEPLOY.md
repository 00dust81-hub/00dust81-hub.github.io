# وكيل ملفات الكتب — Render (بديل Cloudflare Worker)

الـWorker على Cloudflare ما قدرنا ننشره: دخول Cloudflare مرفوض من
متصفحاتنا (Turnstile) وطريق GitHub فشل بالرجعة. هذا البديل نفس العقد
تماماً، على Render — حيث خادم الفيديو والبوت شغالان أصلاً.

## العقد (مطابق للـWorker — بلا أي تغيير في كود المتجر)

`GET https://<service>.onrender.com/?url=<رابط الكتاب المشفّر>`

- قائمة سماح للمضيفات فقط (archive.org + نطاقاته، downloads.hindawi.org) — غيرها 403.
- CORS مقيّد بأصول المتجر فقط + `Access-Control-Expose-Headers`
  لـ`Content-Range`/`Accept-Ranges`/`Content-Length`/`Content-Disposition`.
- تمرير `Range` وإرجاع `206` — الاستئناف يعمل.
- بثّ بلا تخزين (`Readable.fromWeb(upstream.body)`) — ملف 609MB لا يمسّ الذاكرة.
- 404/410 من المنبع ← 404؛ ملف معروف فوق 1GiB ← 413؛ `Cache-Control: no-store`.
- `GET /health` ← `{"ok":true}` — لفحص الصحة والـkeep-alive.
- بلا أسرار: لا مفاتيح ولا رموز.

## النشر (متصفح، لوحة Render)

1. Render Dashboard → New → Web Service → Public Git repository:
   `00dust81-hub/00dust81-hub.github.io`، فرع main.
2. Name: `zrb-file-proxy` — Root Directory: `file-proxy` — Runtime: Node.
3. Build Command: `npm install` (بلا اعتماديات — تنتهي فوراً).
   Start Command: `node server.js`. Instance: Free.
4. Deploy — الرابط: `https://zrb-file-proxy.onrender.com`.

## التحقق (استبدل `<PROXY>` بالرابط)

```bash
# 1. تنزيل كامل — 200 مع CORS لأصل المتجر
curl -s -o /dev/null -w "%{http_code}\n" \
  -H "Origin: https://salahzarab.com" \
  "https://<PROXY>/?url=https%3A%2F%2Farchive.org%2Fdownload%2Fxxx%2Fxxx_text.pdf"

# 2. استئناف Range — 206 مع Content-Range
curl -s -D - -o /dev/null -r 0-99 \
  -H "Origin: https://salahzarab.com" \
  "https://<PROXY>/?url=https%3A%2F%2Farchive.org%2Fdownload%2Fxxx%2Fxxx_text.pdf"

# 3. مضيف مرفوض — 403
curl -s -o /dev/null -w "%{http_code}\n" \
  "https://<PROXY>/?url=https%3A%2F%2Fexample.com%2Fevil.pdf"

# 4. ملف مفقود — 404
curl -s -o /dev/null -w "%{http_code}\n" \
  "https://<PROXY>/?url=https%3A%2F%2Farchive.org%2Fdownload%2Fnope%2Fnope.pdf"

# 5. الصحة — {"ok":true}
curl -s "https://<PROXY>/health"
```

## ربط المتجر بالوكيل (بعد النشر الحي)

1. في `.env`: `VITE_FILE_PROXY_URL=https://<PROXY>` — رابط عام لا سرّ فيه.
2. إعادة بناء + نشر بالدفعات المعتادة (PUSH-LIST — قائمة الإغلاق الكاملة 78 ملفاً،
   index.html آخراً من dist/).
3. تحقق حي على متصفح جديد: تنزيل كتاب archive.org — شريط التقدّم يتحرك،
   ملف PDF حقيقي ينزل؛ اقطع التنزيل منتصف الطريق فيستأنف من حيث توقف.
4. الـkeep-alive: الخطة المجانية تنام بعد 15 دقيقة بلا نشاط — أضف فحص
   `GET /health` كل 10 دقائق (مثل خادم الفيديو) حتى يبقى مستيقظاً.
   محرك التنزيل يتحمّل صحوة باردة (إعادة محاولة بتراجع) لكن اليقظة أفضل.

## التراجع

- **بلا نشر جديد:** احذف `VITE_FILE_PROXY_URL` من `.env` وأعد البناء —
  المتجر يعود للاحتياطي الصادق (تبويب جديد) فوراً.
- **حذف الخدمة نفسها:** من لوحة Render — لا تفعله قبل خطوة التراجع أعلاه.
