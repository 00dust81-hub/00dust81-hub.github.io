/* منصة حياتي v4 — وظائف مشتركة: التخزين، النطق، الترويسة والتذييل، القوائم، الحساب */
'use strict';

var HOYATI_KEY = 'hoyati_progress_v1';

function hoyatiLoad() {
  try {
    var raw = localStorage.getItem(HOYATI_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* تجاهل */ }
  return { lettersExplored: [], lettersQuizBest: 0, kidsGameBest: 0, lessons: {}, placement: null };
}
function hoyatiSave(p) {
  try { localStorage.setItem(HOYATI_KEY, JSON.stringify(p)); } catch (e) { /* تجاهل */ }
}
function hoyatiMarkLesson(id) {
  var p = hoyatiLoad(); p.lessons[id] = true; hoyatiSave(p);
}
function hoyatiProgressSummary() {
  var p = hoyatiLoad();
  return {
    letters: (p.lettersExplored || []).length,
    lettersOf: 28,
    quizBest: p.lettersQuizBest || 0,
    kidsBest: p.kidsGameBest || 0,
    lessonsDone: Object.keys(p.lessons || {}).length,
    placement: p.placement || null
  };
}

/* نطق عربي عبر Web Speech API مع بديل نغمة */
function hoyatiSpeak(text, toneHz) {
  var spoken = false;
  try {
    if ('speechSynthesis' in window) {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA'; u.rate = 0.85;
      var voices = window.speechSynthesis.getVoices();
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.indexOf('ar') === 0) { u.voice = voices[i]; break; }
      }
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      spoken = true;
    }
  } catch (e) { spoken = false; }
  if (!spoken || toneHz) hoyatiTone(toneHz || 523.25);
}
var _audioCtx = null;
function hoyatiTone(freq, when, dur) {
  try {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    var t = _audioCtx.currentTime + (when || 0);
    var osc = _audioCtx.createOscillator();
    var gain = _audioCtx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.35));
    osc.connect(gain); gain.connect(_audioCtx.destination);
    osc.start(t); osc.stop(t + (dur || 0.4));
  } catch (e) { /* لا صوت متاح */ }
}
function hoyatiJingle() { hoyatiTone(523.25, 0, 0.18); hoyatiTone(659.25, 0.14, 0.18); hoyatiTone(783.99, 0.28, 0.3); }

/* ---------- أيقونات SVG صغيرة ---------- */
function _ic(paths) { return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" aria-hidden="true">' + paths + '</svg>'; }
var ICONS = {
  learn: _ic('<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/>'),
  teacher: _ic('<circle cx="12" cy="8" r="3.5"/><path d="M5 21c.6-3.8 3.4-5.5 7-5.5s6.4 1.7 7 5.5"/>'),
  resources: _ic('<path d="M4 5h16M4 12h16M4 19h10"/>'),
  test: _ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>'),
  school: _ic('<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-5h6v5"/>'),
  info: _ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-linecap="round"/>'),
  demo: _ic('<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M10.5 9.5l5 2.5-5 2.5z"/>'),
  corp: _ic('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  chat: _ic('<path d="M21 12a9 9 0 1 1-4.4-7.7L21 3l-1 4.4c.6 1.4 1 3 1 4.6z"/>'),
  phone: _ic('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
  quran: _ic('<path d="M12 6c-1.8-1.5-4-2-7-2v14c3 0 5.2.5 7 2 1.8-1.5 4-2 7-2V4c-3 0-5.2.5-7 2z"/><path d="M12 6v14"/>'),
  briefcase: _ic('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'),
  kids: _ic('<path d="M12 21c-4-3.5-8-6.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 3.5C20 14.4 16 17.5 12 21z"/>')
};
var LOGO_SVG = '<svg class="mark" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 10c-4-3.2-9-4.5-16-4.5v30c7 0 12 1.3 16 4.5 4-3.2 9-4.5 16-4.5v-30C33 5.5 28 6.8 24 10z" fill="#FFB800"/><path d="M24 10v30" stroke="#431C72" stroke-width="2.4"/><path d="M24 3l1.6 3.4L29 8l-3.4 1.6L24 13l-1.6-3.4L19 8l3.4-1.6L24 3z" fill="#5B2D90"/></svg>';

/* ---------- بناء الترويسة ---------- */
function _megaCard(href, icon, title, desc) {
  return '<a class="mega-card" href="' + href + '"><b><span class="mi">' + ICONS[icon] + '</span>' + title + '</b><span>' + desc + '</span></a>';
}
function buildHeader() {
  var page = document.body.getAttribute('data-page') || '';
  function act(p) { return page === p ? ' active' : ''; }
  var html = '';
  html += '<div class="wrap">';
  html += '<a class="logo" href="index.html">' + LOGO_SVG + '<span><span data-i18n data-ar="حياتي" data-en="Hoyati">حياتي</span><small data-i18n data-ar="لغةٌ عربية وقيمٌ إسلامية" data-en="Arabic Language & Islamic Values">لغةٌ عربية وقيمٌ إسلامية</small></span></a>';
  html += '<nav class="mainnav" aria-label="التنقل الرئيسي">';
  html += '<a class="nav-link' + act('index') + '" href="index.html" data-i18n data-ar="الرئيسية" data-en="Home">الرئيسية</a>';
  /* الأفراد */
  html += '<div class="nav-item"><button class="nav-link" aria-haspopup="true" aria-expanded="false"><span data-i18n data-ar="الأفراد" data-en="Individuals">الأفراد</span><span class="car">▾</span></button><div class="mega">'
    + _megaCard('app.html', 'learn', 'تعلّم العربية', 'تطبيق تعلّم تفاعلي: اختبار مستوى ودروس ومتابعة تقدم.')
    + _megaCard('school.html', 'teacher', 'تعلّم مع معلّم', 'مدرسة افتراضية وجلسات مباشرة مع معلمين مختصين.')
    + _megaCard('blog.html', 'resources', 'استكشف الموارد', 'مقالات ومفردات منطوقة وكتب وكراسات مرافقة.')
    + _megaCard('app.html#kids', 'kids', 'ركن الأطفال', 'حروف وألعاب وقصص للأعمار من ٢ إلى ٨ سنوات.')
    + '<div class="mega-foot"><span data-i18n data-ar="لا تعرف مستواك؟" data-en="Not sure of your level?">لا تعرف مستواك؟</span><a href="app.html#placement" data-i18n data-ar="ابدأ اختبار تحديد المستوى ←" data-en="Take the placement test ←">ابدأ اختبار تحديد المستوى ←</a></div>'
    + '</div></div>';
  /* المدارس */
  html += '<div class="nav-item"><button class="nav-link" aria-haspopup="true" aria-expanded="false"><span data-i18n data-ar="المدارس" data-en="Schools">المدارس</span><span class="car">▾</span></button><div class="mega">'
    + _megaCard('schools.html#curriculum', 'school', 'التدريس بمنهج حياتي', 'منهج موزّع على الصفوف من الروضة حتى الثانوية.')
    + _megaCard('schools.html', 'info', 'اعرف المزيد', 'كيف نطلق المنصة في مدرستك: مراحل الإطلاق والتراخيص.')
    + _megaCard('school.html', 'demo', 'المدرسة الافتراضية', 'فصول مباشرة ومسارات تعلّم بإشراف معلم.')
    + _megaCard('schools.html#demo', 'chat', 'احجز عرضًا تجريبيًا', 'جلسة تعريفية لفريق مدرستك مع خطة تطبيق.')
    + '<div class="mega-foot"><span data-i18n data-ar="منهج عربي وإسلامي متكامل" data-en="A complete Arabic & Islamic curriculum">منهج عربي وإسلامي متكامل</span><a href="schools.html#demo" data-i18n data-ar="احجز العرض ←" data-en="Book a demo ←">احجز العرض ←</a></div>'
    + '</div></div>';
  /* الشركات */
  html += '<div class="nav-item"><button class="nav-link" aria-haspopup="true" aria-expanded="false"><span data-i18n data-ar="الشركات" data-en="Companies">الشركات</span><span class="car">▾</span></button><div class="mega">'
    + _megaCard('pricing.html#teams', 'corp', 'حلول الشركات', 'برامج عربية مهنية لفرق العمل بمسارات مرنة وتقارير.')
    + _megaCard('contact.html', 'info', 'اعرف المزيد', 'تحدّث معنا عن احتياج جهتك وسنقترح الصيغة المناسبة.')
    + _megaCard('apps.html#pro', 'briefcase', 'العربية المهنية', 'محتوى متخصص للتواصل بالفصحى في بيئات العمل.')
    + _megaCard('pricing.html', 'test', 'خطط الفرق', 'أسعار واضحة للمقاعد والفرق مع طبقة مجانية للبدء.')
    + '<div class="mega-foot"><span data-i18n data-ar="تدريب يقاس أثره" data-en="Training with measurable impact">تدريب يقاس أثره</span><a href="contact.html" data-i18n data-ar="ناقش تدريب فريقك ←" data-en="Discuss team training ←">ناقش تدريب فريقك ←</a></div>'
    + '</div></div>';
  /* التطبيقات */
  html += '<div class="nav-item"><button class="nav-link" aria-haspopup="true" aria-expanded="false"><span data-i18n data-ar="التطبيقات" data-en="Apps">التطبيقات</span><span class="car">▾</span></button><div class="mega">'
    + _megaCard('apps.html#learn', 'phone', 'تعلّم العربية', 'تطبيق التعلم الأساسي بمسارات A0 حتى C3.')
    + _megaCard('apps.html#quran', 'quran', 'القرآن الكريم والتربية الإسلامية', 'حفظ وتلاوة وقيم وسير في تجربة واحدة.')
    + _megaCard('apps.html#pro', 'briefcase', 'العربية المهنية', 'مفردات ومواقف عمل للمهنيين والجهات.')
    + _megaCard('apps.html#kids', 'kids', 'أطفال وطلاب', 'ألعاب حروف وقصص وأنشطة آمنة للصغار.')
    + '<div class="mega-foot"><span data-i18n data-ar="كل أدواتنا في دليل واحد" data-en="All our tools in one guide">كل أدواتنا في دليل واحد</span><a href="apps.html" data-i18n data-ar="تصفّح دليل التطبيقات ←" data-en="Browse the apps guide ←">تصفّح دليل التطبيقات ←</a></div>'
    + '</div></div>';
  html += '<a class="nav-link' + act('store') + '" href="store.html" data-i18n data-ar="المتجر" data-en="Store">المتجر</a>';
  html += '<a class="nav-link' + act('blog') + '" href="blog.html" data-i18n data-ar="المدونة" data-en="Blog">المدونة</a>';
  html += '</nav>';
  html += '<div class="header-actions">';
  html += '<button class="lang-btn" id="langBtn" type="button">English</button>';
  html += '<button class="login-btn" id="loginBtn" type="button" data-i18n data-ar="تسجيل الدخول" data-en="Log in">تسجيل الدخول</button>';
  html += '<a class="btn small" href="app.html" data-i18n data-ar="ابدأ التعلّم" data-en="Start learning">ابدأ التعلّم</a>';
  html += '<button class="burger" id="burgerBtn" type="button" aria-label="القائمة"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.2"><path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/></svg></button>';
  html += '</div></div>';
  return html;
}

function buildDrawer() {
  function group(title, links) {
    var s = '<div class="d-acc"><button type="button">' + title + '<span>▾</span></button><div class="d-body">';
    links.forEach(function (l) { s += '<a href="' + l[0] + '">' + l[1] + '</a>'; });
    return s + '</div></div>';
  }
  var html = '<div class="d-head"><a class="logo" href="index.html">' + LOGO_SVG + '<span>حياتي<small>لغةٌ عربية وقيمٌ إسلامية</small></span></a>'
    + '<button class="d-close" id="drawerClose" type="button" aria-label="إغلاق">✕</button></div>';
  html += '<a class="d-link" href="index.html">الرئيسية</a>';
  html += group('الأفراد', [['app.html', 'تعلّم العربية'], ['school.html', 'تعلّم مع معلّم'], ['blog.html', 'استكشف الموارد'], ['app.html#kids', 'ركن الأطفال']]);
  html += group('المدارس', [['schools.html#curriculum', 'التدريس بمنهج حياتي'], ['schools.html', 'اعرف المزيد'], ['schools.html#demo', 'احجز عرضًا تجريبيًا']]);
  html += group('الشركات', [['pricing.html#teams', 'حلول الشركات'], ['contact.html', 'اعرف المزيد']]);
  html += group('التطبيقات', [['apps.html#learn', 'تعلّم العربية'], ['apps.html#quran', 'القرآن الكريم والتربية الإسلامية'], ['apps.html#pro', 'العربية المهنية'], ['apps.html#kids', 'أطفال وطلاب']]);
  html += '<a class="d-link" href="store.html">المتجر</a>';
  html += '<a class="d-link" href="blog.html">المدونة</a>';
  html += '<a class="d-link" href="pricing.html">الأسعار</a>';
  html += '<a class="d-link" href="activate.html">تفعيل كود</a>';
  html += '<a class="d-link" href="help.html">المساعدة والدعم</a>';
  html += '<a class="d-link" href="contact.html">تواصل معنا</a>';
  html += '<div class="d-cta"><a class="btn" href="app.html">ابدأ التعلّم</a><button class="btn purple" id="drawerLogin" type="button">تسجيل الدخول</button></div>';
  return html;
}

function buildFooter() {
  var soc = function (label, paths) { return '<a href="contact.html" aria-label="' + label + '"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.9">' + paths + '</svg></a>'; };
  var html = '<div class="wrap"><div class="cols">';
  html += '<div><div class="f-logo">' + LOGO_SVG + '<span>حياتي<small>لغةٌ عربية وقيمٌ إسلامية</small></span></div>'
    + '<p>منصة تعليم اللغة العربية والتربية الإسلامية والقيم، من الروضة حتى الثانوية — منهج أصيل مؤلَّف خصيصًا، وتعلّم تفاعلي، وقيم تبني الإنسان.</p>'
    + '<div class="social">'
    + soc('منصة إكس', '<path d="M4 4l16 16M20 4L4 20"/>')
    + soc('فيسبوك', '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6v4h3v8h4v-8h3l1-4h-4V6.8c0-.5.4-.8.9-.8H15z"/>')
    + soc('إنستغرام', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01" stroke-linecap="round"/>')
    + soc('يوتيوب', '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.5 9.5l5 2.5-5 2.5z"/>')
    + '</div></div>';
  html += '<div><h4>تعلّم العربية</h4>'
    + '<a href="app.html">تطبيق التعلّم</a><a href="app.html#placement">اختبار تحديد المستوى</a>'
    + '<a href="apt.html">اختبار الكفاءة APT</a><a href="school.html">المدرسة الافتراضية</a>'
    + '<a href="app.html#kids">ركن الأطفال</a><a href="apps.html">دليل التطبيقات</a></div>';
  html += '<div><h4>للمؤسسات</h4>'
    + '<a href="schools.html">بوابة المدارس</a><a href="schools.html#demo">حجز عرض تجريبي</a>'
    + '<a href="pricing.html#teams">حلول الشركات</a><a href="pricing.html">الأسعار والخطط</a>'
    + '<a href="store.html">المتجر</a><a href="activate.html">تفعيل كود</a></div>';
  html += '<div><h4>روابط مفيدة</h4>'
    + '<a href="blog.html">المدونة</a><a href="help.html">المساعدة والدعم</a>'
    + '<a href="contact.html">تواصل معنا</a><a href="legal.html#privacy">سياسة الخصوصية</a>'
    + '<a href="legal.html#terms">شروط الاستخدام</a><a href="legal.html#refund">سياسة الاسترداد</a></div>';
  html += '<div><h4>تواصل معنا</h4>'
    + '<p>فريق «حياتي» يرد على رسائلك عبر نموذج التواصل ومركز المساعدة.</p>'
    + '<p style="margin-top:8px"><a href="contact.html" style="display:inline;font-weight:800;color:var(--honey-dark)">افتح نموذج التواصل ←</a></p>'
    + '<h4 style="margin-top:20px">النشرة البريدية</h4>'
    + '<p>اشترك ليصلك جديد الدروس والكتب وإصدارات المنصة.</p>'
    + '<form class="news-form" id="newsForm" novalidate><input type="email" id="newsEmail" placeholder="بريدك الإلكتروني" aria-label="البريد الإلكتروني"><button type="submit">اشترك</button></form>'
    + '<div class="feedback" id="newsFeedback"></div></div>';
  html += '</div>';
  html += '<div class="sig"><b>تصميم وتنفيذ دكتور صلاح زعرب</b><small>منصة حياتي — منهج اللغة العربية والتربية الإسلامية من رياض الأطفال إلى الثانوية</small></div>';
  html += '<div class="rights"><span>© 2026 حياتي — جميع الحقوق محفوظة</span><span class="legal">'
    + '<a href="legal.html#refund">الاسترداد</a>•<a href="legal.html#privacy">الخصوصية</a>•<a href="legal.html#terms">الشروط</a></span></div>';
  html += '</div>';
  return html;
}

function buildAuthModal() {
  var html = '<div class="modal" role="dialog" aria-modal="true" aria-label="تسجيل الدخول">'
    + '<button class="m-close" id="authClose" type="button" aria-label="إغلاق">✕</button>'
    + '<div id="authForms"><h3 id="authTitle">أهلًا بك في حياتي</h3><p class="m-sub">حسابك على هذا الجهاز يحفظ تقدمك واشتراكاتك المفعّلة.</p>'
    + '<div class="auth-tabs"><button class="auth-tab active" id="tabLogin" type="button">تسجيل الدخول</button><button class="auth-tab" id="tabSignup" type="button">حساب جديد</button></div>'
    + '<form id="authForm" novalidate>'
    + '<div class="field" id="authNameField" style="display:none"><label for="authName">الاسم الكامل</label><input id="authName" type="text" autocomplete="name" placeholder="مثال: سارة محمد"><span class="err">فضلًا أدخل الاسم.</span></div>'
    + '<div class="field"><label for="authEmail">البريد الإلكتروني</label><input id="authEmail" type="email" autocomplete="email" placeholder="name@example.com"><span class="err">فضلًا أدخل بريدًا إلكترونيًا صحيحًا.</span></div>'
    + '<div class="field"><label for="authPass">كلمة المرور</label><input id="authPass" type="password" autocomplete="current-password" placeholder="٦ أحرف على الأقل"><span class="err">كلمة المرور قصيرة — ٦ أحرف على الأقل.</span></div>'
    + '<button class="btn purple" type="submit" id="authSubmit" style="width:100%">دخول</button>'
    + '<div class="feedback" id="authFeedback"></div></form></div>'
    + '<div id="authAccount" style="display:none"><h3>حسابي</h3><p class="m-sub" id="authWho"></p>'
    + '<div class="stat-row"><span>الدروس المنجزة على هذا الجهاز</span><b id="authLessons">٠</b></div>'
    + '<div class="stat-row"><span>نتيجة اختبار المستوى</span><b id="authPlacement">—</b></div>'
    + '<div style="display:grid;gap:10px;margin-top:18px"><a class="btn" href="app.html" style="text-align:center">متابعة التعلّم</a>'
    + '<button class="btn light" id="authLogout" type="button" style="border:2px solid var(--line);box-shadow:none">تسجيل الخروج</button></div></div>'
    + '</div>';
  return html;
}

/* ---------- الحساب المحلي (على الجهاز) ---------- */
function hoyatiUsers() { try { return JSON.parse(localStorage.getItem('hoyati_users_v4') || '{}'); } catch (e) { return {}; } }
function hoyatiSetUsers(u) { try { localStorage.setItem('hoyati_users_v4', JSON.stringify(u)); } catch (e) {} }
function hoyatiSession() { try { return JSON.parse(localStorage.getItem('hoyati_session_v4') || 'null'); } catch (e) { return null; } }
function hoyatiSetSession(s) {
  try {
    if (s) localStorage.setItem('hoyati_session_v4', JSON.stringify(s));
    else localStorage.removeItem('hoyati_session_v4');
  } catch (e) {}
}

/* ---------- التحقق العام من النماذج ---------- */
function hoyatiFieldValid(input) {
  var v = (input.value || '').trim();
  var ok = true;
  if (input.hasAttribute('required') && !v) ok = false;
  if (ok && input.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) ok = false;
  if (ok && input.getAttribute('data-min') && v.length < parseInt(input.getAttribute('data-min'), 10)) ok = false;
  if (ok && input.getAttribute('data-pattern') && v && !(new RegExp(input.getAttribute('data-pattern'))).test(v)) ok = false;
  var field = input.closest('.field');
  if (field) field.classList.toggle('invalid', !ok);
  return ok;
}
function hoyatiValidateForm(form) {
  var ok = true, firstBad = null;
  form.querySelectorAll('input,select,textarea').forEach(function (inp) {
    if (inp.type === 'hidden') return;
    if (!hoyatiFieldValid(inp)) { ok = false; if (!firstBad) firstBad = inp; }
  });
  if (firstBad) firstBad.focus();
  return ok;
}

/* ---------- اللغة (واجهة الترويسة والتذييل) ---------- */
function hoyatiApplyLang(lang) {
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var t = el.getAttribute('data-' + lang);
    if (t) el.textContent = t;
  });
  var btn = document.getElementById('langBtn');
  if (btn) btn.textContent = lang === 'en' ? 'العربية' : 'English';
  try { localStorage.setItem('hoyati_lang', lang); } catch (e) {}
}

/* ---------- التهيئة ---------- */
document.addEventListener('DOMContentLoaded', function () {
  /* حقن الترويسة والتذييل والدرج ونافذة الحساب */
  var header = document.querySelector('.site-header');
  if (header) header.innerHTML = buildHeader();
  var footer = document.querySelector('.site-footer');
  if (footer) footer.innerHTML = buildFooter();
  var drawer = document.getElementById('siteDrawer');
  var overlay = document.getElementById('drawerOverlay');
  if (drawer) drawer.innerHTML = buildDrawer();
  var modal = document.getElementById('authModal');
  if (modal) modal.innerHTML = buildAuthModal();

  /* القوائم الضخمة: فتح/إغلاق */
  document.querySelectorAll('.nav-item').forEach(function (item) {
    var btn = item.querySelector('.nav-link');
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.nav-item.open').forEach(function (i) { i.classList.remove('open'); i.querySelector('.nav-link').setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
    item.addEventListener('mouseenter', function () {
      if (window.innerWidth > 1080) {
        document.querySelectorAll('.nav-item.open').forEach(function (i) { i.classList.remove('open'); });
        item.classList.add('open');
      }
    });
    item.addEventListener('mouseleave', function () { if (window.innerWidth > 1080) item.classList.remove('open'); });
  });
  document.addEventListener('click', function () {
    document.querySelectorAll('.nav-item.open').forEach(function (i) { i.classList.remove('open'); });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      document.querySelectorAll('.nav-item.open').forEach(function (i) { i.classList.remove('open'); });
      closeDrawer(); closeAuth();
      var cd = document.getElementById('cartDrawer'); if (cd) cd.classList.remove('show');
      var co = document.getElementById('cartOverlay'); if (co) co.classList.remove('show');
    }
  });

  /* الدرج */
  function closeDrawer() { if (drawer) drawer.classList.remove('show'); if (overlay) overlay.classList.remove('show'); }
  var burger = document.getElementById('burgerBtn');
  if (burger && drawer) burger.addEventListener('click', function () { drawer.classList.add('show'); if (overlay) overlay.classList.add('show'); });
  var dClose = document.getElementById('drawerClose');
  if (dClose) dClose.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.querySelectorAll('.d-acc > button').forEach(function (b) {
    b.addEventListener('click', function () { b.parentElement.classList.toggle('open'); });
  });

  /* نافذة الحساب */
  function closeAuth() { if (modal) modal.classList.remove('show'); }
  function openAuth() {
    if (!modal) return;
    refreshAuthView();
    modal.classList.add('show');
  }
  function refreshAuthView() {
    var s = hoyatiSession();
    var loginBtn = document.getElementById('loginBtn');
    var forms = document.getElementById('authForms');
    var account = document.getElementById('authAccount');
    if (!forms || !account) return;
    if (s) {
      if (loginBtn) loginBtn.textContent = s.name.split(' ')[0];
      forms.style.display = 'none'; account.style.display = 'block';
      document.getElementById('authWho').textContent = 'مرحبًا ' + s.name + ' — ' + s.email;
      var sum = hoyatiProgressSummary();
      document.getElementById('authLessons').textContent = sum.lessonsDone;
      document.getElementById('authPlacement').textContent = sum.placement ? (sum.placement.score + ' من ١٠') : 'لم يُجرَ بعد';
    } else {
      if (loginBtn) loginBtn.textContent = (localStorage.getItem('hoyati_lang') === 'en') ? 'Log in' : 'تسجيل الدخول';
      forms.style.display = 'block'; account.style.display = 'none';
    }
  }
  var loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.addEventListener('click', openAuth);
  var drawerLogin = document.getElementById('drawerLogin');
  if (drawerLogin) drawerLogin.addEventListener('click', function () { closeDrawer(); openAuth(); });
  var authClose = document.getElementById('authClose');
  if (authClose) authClose.addEventListener('click', closeAuth);
  if (modal) modal.addEventListener('click', function (ev) { if (ev.target === modal) closeAuth(); });

  var mode = 'login';
  var tabLogin = document.getElementById('tabLogin'), tabSignup = document.getElementById('tabSignup');
  function setMode(m) {
    mode = m;
    if (!tabLogin) return;
    tabLogin.classList.toggle('active', m === 'login');
    tabSignup.classList.toggle('active', m === 'signup');
    document.getElementById('authNameField').style.display = m === 'signup' ? 'block' : 'none';
    document.getElementById('authPass').setAttribute('autocomplete', m === 'signup' ? 'new-password' : 'current-password');
    document.getElementById('authSubmit').textContent = m === 'signup' ? 'إنشاء الحساب' : 'دخول';
    document.getElementById('authTitle').textContent = m === 'signup' ? 'أنشئ حسابك في حياتي' : 'أهلًا بك في حياتي';
    var fb = document.getElementById('authFeedback'); fb.className = 'feedback'; fb.textContent = '';
  }
  if (tabLogin) tabLogin.addEventListener('click', function () { setMode('login'); });
  if (tabSignup) tabSignup.addEventListener('click', function () { setMode('signup'); });
  var authForm = document.getElementById('authForm');
  if (authForm) authForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var fb = document.getElementById('authFeedback');
    var email = document.getElementById('authEmail');
    var pass = document.getElementById('authPass');
    var name = document.getElementById('authName');
    var ok = true;
    [email, pass].forEach(function (i) { if (!hoyatiFieldValid(i)) ok = false; });
    if (mode === 'signup' && !hoyatiFieldValid(name)) ok = false;
    if (!ok) return;
    var users = hoyatiUsers();
    var key = email.value.trim().toLowerCase();
    if (mode === 'signup') {
      if (users[key]) { fb.className = 'feedback bad'; fb.textContent = 'يوجد حساب بهذا البريد مسبقًا — سجّل الدخول بدلًا من ذلك.'; return; }
      users[key] = { name: name.value.trim(), pass: pass.value };
      hoyatiSetUsers(users);
      hoyatiSetSession({ name: name.value.trim(), email: key });
      fb.className = 'feedback good'; fb.textContent = 'تم إنشاء حسابك بنجاح. أهلًا بك!';
    } else {
      if (!users[key]) { fb.className = 'feedback bad'; fb.textContent = 'لا يوجد حساب بهذا البريد على هذا الجهاز — أنشئ حسابًا جديدًا أولًا.'; return; }
      if (users[key].pass !== pass.value) { fb.className = 'feedback bad'; fb.textContent = 'كلمة المرور غير صحيحة. حاول مرة أخرى.'; return; }
      hoyatiSetSession({ name: users[key].name, email: key });
      fb.className = 'feedback good'; fb.textContent = 'تم تسجيل دخولك بنجاح.';
    }
    hoyatiJingle();
    setTimeout(function () { refreshAuthView(); }, 700);
  });
  var logout = document.getElementById('authLogout');
  if (logout) logout.addEventListener('click', function () { hoyatiSetSession(null); refreshAuthView(); closeAuth(); });

  /* زر اللغة */
  var langBtn = document.getElementById('langBtn');
  if (langBtn) langBtn.addEventListener('click', function () {
    var cur = localStorage.getItem('hoyati_lang') === 'en' ? 'en' : 'ar';
    hoyatiApplyLang(cur === 'en' ? 'ar' : 'en');
    refreshAuthView();
  });
  if (localStorage.getItem('hoyati_lang') === 'en') hoyatiApplyLang('en');
  refreshAuthView();

  /* أكورديون الأسئلة الشائعة */
  document.querySelectorAll('.faq-item .faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var open = item.classList.contains('open');
      item.closest('.faq-list, section, div').querySelectorAll('.faq-item.open').forEach(function (i) { if (i !== item) i.classList.remove('open'); });
      item.classList.toggle('open', !open);
    });
  });

  /* تبويبات الجمهور */
  var audTabs = document.querySelectorAll('.aud-tab');
  if (audTabs.length) {
    audTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        audTabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        document.querySelectorAll('.aud-panel').forEach(function (p) { p.classList.remove('active'); });
        var panel = document.getElementById(tab.getAttribute('data-aud'));
        if (panel) panel.classList.add('active');
      });
    });
  }

  /* عدّادات متحركة */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var elx = en.target, target = parseInt(elx.getAttribute('data-count'), 10), t0 = null;
        io.unobserve(elx);
        function tick(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / 1100, 1);
          elx.textContent = Math.round(target * (0.2 + 0.8 * p));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* فقاعة المساعدة */
  var bubble = document.getElementById('helpBubble');
  var panel = document.getElementById('helpPanel');
  if (bubble && panel) {
    bubble.addEventListener('click', function () { panel.classList.toggle('show'); });
    document.addEventListener('click', function (ev) {
      if (!panel.contains(ev.target) && ev.target !== bubble && !bubble.contains(ev.target)) panel.classList.remove('show');
    });
  }

  /* النشرة البريدية */
  var newsForm = document.getElementById('newsForm');
  if (newsForm) newsForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var email = document.getElementById('newsEmail');
    var fb = document.getElementById('newsFeedback');
    if (!hoyatiFieldValid(email)) { fb.className = 'feedback bad'; fb.textContent = 'فضلًا أدخل بريدًا إلكترونيًا صحيحًا.'; return; }
    var subs = [];
    try { subs = JSON.parse(localStorage.getItem('hoyati_newsletter') || '[]'); } catch (e) {}
    if (subs.indexOf(email.value.trim()) < 0) { subs.push(email.value.trim()); try { localStorage.setItem('hoyati_newsletter', JSON.stringify(subs)); } catch (e) {} }
    fb.className = 'feedback good'; fb.textContent = 'تم اشتراكك بنجاح — أهلًا بك في نشرة حياتي.';
    email.value = '';
  });

  /* أزرار النطق العامة */
  document.querySelectorAll('[data-say]').forEach(function (b) {
    b.addEventListener('click', function () { hoyatiSpeak(b.getAttribute('data-say'), 500); });
  });

  var yr = document.getElementById('yearNow');
  if (yr) yr.textContent = new Date().getFullYear();
});
