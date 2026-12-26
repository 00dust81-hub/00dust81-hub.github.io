/* متجر حياتي — المنتجات والسلة (تُحفظ في localStorage) وتحويل العملة */
'use strict';

var STORE_CATS = {
  sub: 'اشتراكات',
  service: 'خدمات تعليمية',
  'book-digital': 'كتب رقمية',
  'book-print': 'كتب ورقية',
  bundle: 'باقات مدمجة',
  gift: 'بطاقات هدايا'
};

function _picon(paths) { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8">' + paths + '</svg>'; }
var STORE_PRODUCTS = [
  { id: 'sub-week', cat: 'sub', name: 'اشتراك المميز — أسبوعي', desc: 'أسبوع كامل بكل مزايا المميز: دروس وخطط وتقارير موسّعة.', price: 5, grad: 'linear-gradient(150deg,#5B2D90,#431C72)', icon: _picon('<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>') },
  { id: 'sub-year', cat: 'sub', name: 'اشتراك المميز — سنوي', desc: 'عام دراسي كامل بكل مزايا المميز — الخطة الأفضل قيمة للأسر.', price: 49, grad: 'linear-gradient(150deg,#7C4DBE,#5B2D90)', icon: _picon('<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>') },
  { id: 'sub-5y', cat: 'sub', name: 'اشتراك المميز — خمس سنوات', desc: 'خمس سنوات كاملة ترافق الطالب عبر أكثر من مرحلة دراسية.', price: 149, grad: 'linear-gradient(150deg,#431C72,#2A1150)', icon: _picon('<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>') },
  { id: 'svc-assess', cat: 'service', name: 'جلسة تقييم مع معلم', desc: 'جلسة مباشرة لتقييم المستوى وبناء خطة تعلم شخصية مكتوبة.', price: 12, grad: 'linear-gradient(150deg,#0EA5E9,#0369A1)', icon: _picon('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>') },
  { id: 'svc-apt', cat: 'service', name: 'حجز اختبار الكفاءة APT الرسمي', desc: 'اختبار مراقَب للمهارات الأربع A0–C1 مع تقرير وشهادة كفاءة.', price: 25, grad: 'linear-gradient(150deg,#0284C7,#075985)', icon: _picon('<circle cx="12" cy="10" r="6"/><path d="M8.5 15L7 22l5-2.6L17 22l-1.5-7"/>') },
  { id: 'svc-lesson', cat: 'service', name: 'حصة خاصة مع معلم', desc: 'حصة فردية مباشرة (٤٥ دقيقة) في المدرسة الافتراضية بموعد تختاره.', price: 15, grad: 'linear-gradient(150deg,#38BDF8,#0EA5E9)', icon: _picon('<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.6-3.8 3.4-5.5 7-5.5s6.4 1.7 7 5.5"/>') },
  { id: 'bd-letters', cat: 'book-digital', name: 'كرّاس حروفي الأولى — رقمي', desc: 'كراس التمهيدي الرقمي: تتبّع الحروف وتلوينها وكلماتها الأولى (PDF).', price: 7, grad: 'linear-gradient(150deg,#D97706,#92600A)', icon: _picon('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>') },
  { id: 'bd-read1', cat: 'book-digital', name: 'كرّاس القراءة والكتابة ١ — رقمي', desc: 'كراس الأساسي الرقمي: قراءة وإملاء وبناء جمل وقصص قصيرة (PDF).', price: 9, grad: 'linear-gradient(150deg,#14B8A6,#0E9484)', icon: _picon('<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/>') },
  { id: 'bd-values', cat: 'book-digital', name: 'حكايات القيم — رقمي', desc: 'قصص قيمية أصلية لكل المستويات مع أسئلة فهم (PDF) — أمانة وصدق وإحسان.', price: 8, grad: 'linear-gradient(150deg,#DB2777,#9D174D)', icon: _picon('<path d="M12 21c-4-3.5-8-6.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 3.5C20 14.4 16 17.5 12 21z"/>') },
  { id: 'bp-letters', cat: 'book-print', name: 'كرّاس حروفي الأولى — ورقي', desc: 'النسخة الورقية الملوّنة من كراس التمهيدي، تُشحن إلى عنوانك.', price: 14, grad: 'linear-gradient(150deg,#B45309,#78350F)', icon: _picon('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>') },
  { id: 'bp-grammar', cat: 'book-print', name: 'كرّاس القواعد والتعبير — ورقي', desc: 'كراس المتوسط الورقي: تمارين قواعد متدرجة وتعبير كتابي موجّه.', price: 16, grad: 'linear-gradient(150deg,#2563EB,#1E3A8A)', icon: _picon('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>') },
  { id: 'bun-family', cat: 'bundle', name: 'باقة الأسرة', desc: 'اشتراك سنوي + كراسان رقميان من اختيارك — وفّر مقارنة بالشراء المنفصل.', price: 59, grad: 'linear-gradient(150deg,#6D3FA8,#431C72)', icon: _picon('<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4.5.2-4.5-2.5C7.5 3.5 12 4 12 8zm0 0s4.5.2 4.5-2.5C16.5 3.5 12 4 12 8z"/>') },
  { id: 'bun-home', cat: 'bundle', name: 'باقة المدرسة المنزلية', desc: 'اشتراك سنوي + أربعة كراسات رقمية لكل المراحل + جلسة تقييم مع معلم.', price: 79, grad: 'linear-gradient(150deg,#5B2D90,#0E9484)', icon: _picon('<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-5h6v5"/>') },
  { id: 'gift-year', cat: 'gift', name: 'بطاقة هدية — اشتراك سنوي', desc: 'اهدِ من تحب عامًا كاملًا من المميز: يصلك كود البطاقة فور الشراء.', price: 49, grad: 'linear-gradient(150deg,#F59E0B,#B45309)', icon: _picon('<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4.5.2-4.5-2.5C7.5 3.5 12 4 12 8zm0 0s4.5.2 4.5-2.5C16.5 3.5 12 4 12 8z"/>') },
  { id: 'gift-books', cat: 'gift', name: 'بطاقة هدية — رصيد كتب $20', desc: 'رصيد هدايا بقيمة $20 يُستخدم في كتب وكراسات المتجر الرقمية والورقية.', price: 20, grad: 'linear-gradient(150deg,#FBBF24,#D97706)', icon: _picon('<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4.5.2-4.5-2.5C7.5 3.5 12 4 12 8zm0 0s4.5.2 4.5-2.5C16.5 3.5 12 4 12 8z"/>') }
];

var CART_KEY = 'hoyati_cart_v4';
var ILS_RATE = 3.7;

function cartLoad() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '{}'); } catch (e) { return {}; } }
function cartSave(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
function cartCount(c) { var n = 0; Object.keys(c).forEach(function (k) { n += c[k]; }); return n; }
function cartTotal(c) {
  var t = 0;
  Object.keys(c).forEach(function (k) {
    var p = STORE_PRODUCTS.filter(function (x) { return x.id === k; })[0];
    if (p) t += p.price * c[k];
  });
  return t;
}
function fmtPrice(usd, currency) {
  if (currency === 'ILS') return '₪' + Math.round(usd * ILS_RATE);
  return '$' + usd;
}

document.addEventListener('DOMContentLoaded', function () {
  var grid = document.getElementById('productGrid');
  if (!grid) return;
  var cart = cartLoad();
  var currency = localStorage.getItem('hoyati_currency') || 'USD';
  var curSel = document.getElementById('currencySel');
  curSel.value = currency;
  var filter = 'all', query = '';

  function renderProducts() {
    grid.innerHTML = '';
    var shown = 0;
    STORE_PRODUCTS.forEach(function (p) {
      var catOk = filter === 'all' || p.cat === filter || (filter === 'books' && (p.cat === 'book-digital' || p.cat === 'book-print'));
      var qOk = !query || (p.name + ' ' + p.desc).indexOf(query) >= 0;
      if (!catOk || !qOk) return;
      shown++;
      var card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = '<div class="p-cover" style="background:' + p.grad + '"><span class="p-cat">' + STORE_CATS[p.cat] + '</span>' + p.icon + '<b>' + p.name + '</b></div>'
        + '<div class="p-body"><p>' + p.desc + '</p>'
        + '<div class="p-foot"><span class="price">' + fmtPrice(p.price, currency) + '</span>'
        + '<button class="btn small" type="button" data-add="' + p.id + '">أضف إلى السلة</button></div></div>';
      grid.appendChild(card);
    });
    document.getElementById('storeEmpty').style.display = shown ? 'none' : 'block';
    grid.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-add');
        cart[id] = (cart[id] || 0) + 1;
        cartSave(cart); renderCart();
        b.textContent = 'أُضيف ✓';
        setTimeout(function () { b.textContent = 'أضف إلى السلة'; }, 1200);
        hoyatiTone(660);
      });
    });
  }

  function renderCart() {
    var items = document.getElementById('cartItems');
    var ids = Object.keys(cart).filter(function (k) { return cart[k] > 0; });
    document.getElementById('cartCount').textContent = cartCount(cart);
    if (!ids.length) {
      items.innerHTML = '<div class="cart-empty">سلتك فارغة — أضف منتجًا من المتجر وسيظهر هنا.</div>';
    } else {
      items.innerHTML = '';
      ids.forEach(function (id) {
        var p = STORE_PRODUCTS.filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        var row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = '<div class="ci-info"><b>' + p.name + '</b><span>' + fmtPrice(p.price, currency) + ' × ' + cart[id] + ' = ' + fmtPrice(p.price * cart[id], currency) + '</span></div>'
          + '<div class="qty"><button type="button" data-dec="' + id + '" aria-label="إنقاص">−</button><b>' + cart[id] + '</b><button type="button" data-inc="' + id + '" aria-label="زيادة">+</button></div>'
          + '<button class="ci-remove" type="button" data-del="' + id + '">إزالة</button>';
        items.appendChild(row);
      });
      items.querySelectorAll('[data-inc]').forEach(function (b) { b.addEventListener('click', function () { cart[b.getAttribute('data-inc')]++; cartSave(cart); renderCart(); }); });
      items.querySelectorAll('[data-dec]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-dec'); cart[id]--; if (cart[id] <= 0) delete cart[id]; cartSave(cart); renderCart(); }); });
      items.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { delete cart[b.getAttribute('data-del')]; cartSave(cart); renderCart(); }); });
    }
    document.getElementById('cartTotal').textContent = fmtPrice(cartTotal(cart), currency);
  }

  /* الفلاتر والبحث والعملة */
  document.querySelectorAll('#storeFilters .chip-f').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#storeFilters .chip-f').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      filter = b.getAttribute('data-filter');
      renderProducts();
    });
  });
  document.getElementById('storeSearch').addEventListener('input', function (ev) { query = ev.target.value.trim(); renderProducts(); });
  curSel.addEventListener('change', function () {
    currency = curSel.value;
    try { localStorage.setItem('hoyati_currency', currency); } catch (e) {}
    renderProducts(); renderCart();
  });
  var h = (location.hash || '').replace('#', '');
  if (h === 'books' || h === 'gifts') {
    filter = h === 'books' ? 'books' : 'gift';
    document.querySelectorAll('#storeFilters .chip-f').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-filter') === filter); });
  }

  /* فتح/إغلاق السلة */
  var drawer = document.getElementById('cartDrawer'), overlay = document.getElementById('cartOverlay');
  function openCart() { drawer.classList.add('show'); overlay.classList.add('show'); }
  function closeCart() { drawer.classList.remove('show'); overlay.classList.remove('show'); }
  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);

  /* إتمام الطلب */
  document.getElementById('checkoutBtn').addEventListener('click', function () {
    var fb = document.getElementById('cartFeedback');
    if (!cartCount(cart)) { fb.className = 'feedback bad'; fb.textContent = 'سلتك فارغة — أضف منتجًا أولًا.'; return; }
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem('hoyati_orders') || '[]'); } catch (e) {}
    var num = 'HY-' + Math.floor(1000 + Math.random() * 9000);
    orders.push({ num: num, total: cartTotal(cart), currency: currency, items: cart, date: new Date().toISOString().slice(0, 10) });
    try { localStorage.setItem('hoyati_orders', JSON.stringify(orders)); } catch (e) {}
    cart = {}; cartSave(cart); renderCart();
    fb.className = 'feedback good';
    fb.textContent = 'تم استلام طلبك بنجاح! رقم الطلب: ' + num + ' — ستصلك أكواد التفعيل وروابط التحميل على بريدك بعد تأكيد الدفع.';
    hoyatiJingle();
  });

  renderProducts();
  renderCart();
});
