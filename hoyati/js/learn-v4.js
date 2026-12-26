/* منطقة التعلم — المراحل والمسارات والدروس التفاعلية */
'use strict';

var STAGES = {
  kg: {
    name: 'مرحلة الروضة', band: 'المستوى التمهيدي — الحروف والأصوات',
    intro: 'نتعلم باللعب والنشيد والقصة: الحروف العربية وأصواتها وكلماتها الأولى، وقيم بسيطة قريبة من قلب الطفل.',
    arabic: ['الحروف الهجائية وأصواتها', 'كلمات من بيئة الطفل', 'أناشيد الحروف والحركة', 'خطوات الاستعداد للكتابة'],
    values: ['أعمال طيبة كل يوم', 'الصدق منذ الصغر', 'المشاركة والمحبة', 'آداب بسيطة: السلام والشكر'],
    lessons: ['lettersExplorer', 'kindacts']
  },
  primary: {
    name: 'المرحلة الابتدائية', band: 'المستوى الأساسي ١–٣',
    intro: 'نبني القراءة والكتابة بثقة: جمل وفقرات قصيرة وإملاء سليم، وقصص قيمية تغرس الأمانة والبرّ والإحسان.',
    arabic: ['القراءة الجهرية والصامتة', 'بناء الجملة والفقرة', 'الإملاء وعلامات الترقيم', 'مفردات من القصص والنصوص'],
    values: ['قصة: حقيبة الأمانة', 'برّ الوالدين', 'الصدق في القول والعمل', 'إحسان إلى الجار والصديق'],
    lessons: ['lettersQuiz', 'storyAmana']
  },
  middle: {
    name: 'المرحلة الإعدادية', band: 'المستوى المتوسط ١–٣',
    intro: 'نعمّق فهم اللغة: أقسام الكلمة والقواعد والنصوص الأدبية، ومواقف قيمية من الحياة اليومية والمجتمع.',
    arabic: ['أقسام الكلمة: اسم وفعل وحرف', 'الفاعل والمفعول وعلامات الإعراب', 'قراءة نصوص أدبية قصيرة', 'تعبير كتابي موجّه'],
    values: ['قصة: الكلمة الطيبة', 'المسؤولية والأمانة العلمية', 'احترام الآخرين وآداب الحوار', 'خدمة المجتمع'],
    lessons: ['classify', 'storyKalima']
  },
  secondary: {
    name: 'المرحلة الثانوية', band: 'المستوى المتقدم ١–٣',
    intro: 'نرتقي إلى البلاغة والتذوق الأدبي والتعبير الراقي، مع قيم ومسؤولية وبناء شخصية متوازنة واعية.',
    arabic: ['مدخل إلى البلاغة: التشبيه', 'تحليل نصوص شعرية ونثرية', 'كتابة المقال والرسالة', 'إثراء المفردات والأساليب'],
    values: ['القيادة بالقدوة', 'الأمانة في العلم والعمل', 'قيم المواطنة والانتماء', 'بناء الشخصية المتوازنة'],
    lessons: ['balagha']
  }
};

var currentStage = 'kg';

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/* ---------- محرك اختبار عام داخل الدروس ---------- */
function renderQuiz(container, cfg, lessonId) {
  container.innerHTML = '';
  var box = el('div', 'lesson');
  var h = el('h3', null, cfg.title);
  if (hoyatiLoad().lessons[lessonId]) h.appendChild(el('span', 'done-tag', 'أُنجز ✓'));
  box.appendChild(h);
  if (cfg.intro) box.appendChild(el('p', 'sub', cfg.intro));
  var chosen = [], done = false;
  cfg.questions.forEach(function (item, qi) {
    box.appendChild(el('p', null, (qi + 1) + '. ' + item.q));
    var og = el('div');
    item.options.forEach(function (opt, oi) {
      var b = el('button', 'opt', opt);
      b.addEventListener('click', function () {
        if (done) return;
        chosen[qi] = oi;
        og.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('picked'); });
        b.classList.add('picked');
      });
      og.appendChild(b);
    });
    box.appendChild(og);
  });
  var fb = el('div', 'feedback');
  var btn = el('button', 'btn plum', 'صحّح إجاباتي');
  btn.addEventListener('click', function () {
    var res = scoreQuiz(cfg.questions, chosen);
    done = true;
    box.querySelectorAll('.opt').forEach(function (o) { o.style.pointerEvents = 'none'; });
    cfg.questions.forEach(function (item, qi) { /* تلوين عبر إعادة الوصول */ });
    if (res.got === res.of) {
      fb.className = 'feedback good';
      fb.textContent = 'رائع! أجبت عن جميع الأسئلة إجابة صحيحة (' + res.got + ' من ' + res.of + ').';
      hoyatiMarkLesson(lessonId); hoyatiJingle(); refreshProgress();
    } else {
      fb.className = 'feedback bad';
      fb.textContent = 'نتيجتك: ' + res.got + ' من ' + res.of + '. راجع الدرس وجرّب مرة أخرى — زر إعادة المحاولة بالأسفل.';
    }
    box.appendChild(retryBtn(container, cfg, lessonId));
  });
  box.appendChild(btn); box.appendChild(fb);
  container.appendChild(box);
}
function retryBtn(container, cfg, lessonId) {
  var b = el('button', 'btn small', 'إعادة المحاولة');
  b.style.marginTop = '12px';
  b.addEventListener('click', function () { renderQuiz(container, cfg, lessonId); });
  return b;
}

/* ---------- مستكشف الحروف ---------- */
function renderLettersExplorer(container) {
  container.innerHTML = '';
  var box = el('div', 'lesson');
  box.appendChild(el('h3', null, 'مستكشف الحروف العربية'));
  box.appendChild(el('p', 'sub', 'اضغط أي حرف لتسمعه وترى كلمته. استكشف الحروف كلها!'));
  var grid = el('div', 'letters-grid');
  var stage = el('div', 'letter-stage');
  var big = el('div', 'letter-big', '؟');
  var info = el('div');
  var wordEl = el('div', 'word', 'اختر حرفًا للبدء');
  var hintEl = el('div', 'hint', '');
  var speakBtn = el('button', 'btn small', 'اسمع النطق');
  speakBtn.style.marginTop = '10px';
  var current = null;
  speakBtn.addEventListener('click', function () { if (current) hoyatiSpeak(current.word, 400 + LETTERS.indexOf(current) * 20); });
  info.appendChild(wordEl); info.appendChild(hintEl); info.appendChild(speakBtn);
  stage.appendChild(big); stage.appendChild(info);
  var prog = el('p', 'score-line', '');
  function updateProg() {
    var p = hoyatiLoad();
    prog.textContent = 'استكشفت ' + p.lettersExplored.length + ' من ٢٨ حرفًا';
    if (p.lettersExplored.length >= 28) { hoyatiMarkLesson('lettersExplorer'); }
  }
  LETTERS.forEach(function (L) {
    var b = el('button', 'letter-btn', L.ch);
    if (hoyatiLoad().lettersExplored.indexOf(L.ch) >= 0) b.classList.add('seen');
    b.addEventListener('click', function () {
      current = L;
      big.textContent = L.ch; wordEl.textContent = L.word; hintEl.textContent = L.hint;
      hoyatiSpeak(L.word, 400 + LETTERS.indexOf(L) * 20);
      var p = hoyatiLoad();
      if (p.lettersExplored.indexOf(L.ch) < 0) { p.lettersExplored.push(L.ch); hoyatiSave(p); }
      b.classList.add('seen'); updateProg(); refreshProgress();
    });
    grid.appendChild(b);
  });
  box.appendChild(grid); box.appendChild(stage); box.appendChild(prog);
  container.appendChild(box); updateProg();
}

/* ---------- لعبة الحروف ---------- */
function renderLettersQuiz(container) {
  container.innerHTML = '';
  var box = el('div', 'lesson');
  box.appendChild(el('h3', null, 'لعبة الحروف: ما أول حرف؟'));
  box.appendChild(el('p', 'sub', 'ثماني جولات — اختر الحرف الأول الصحيح لكل كلمة.'));
  var qEl = el('p', 'q-title', '');
  var og = el('div');
  var fb = el('div', 'feedback');
  var scoreEl = el('p', 'score-line', '');
  box.appendChild(qEl); box.appendChild(og); box.appendChild(fb); box.appendChild(scoreEl);
  container.appendChild(box);
  var rounds = [], ri = 0, score = 0;
  var pool = LETTERS.slice();
  for (var i = 0; i < 8; i++) rounds.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  function next() {
    fb.className = 'feedback'; fb.textContent = '';
    if (ri >= rounds.length) {
      qEl.textContent = 'انتهت اللعبة!';
      og.innerHTML = '';
      scoreEl.textContent = 'نتيجتك: ' + score + ' من ' + rounds.length;
      var p = hoyatiLoad();
      if (score > (p.lettersQuizBest || 0)) { p.lettersQuizBest = score; hoyatiSave(p); }
      if (score >= 6) { hoyatiMarkLesson('lettersQuiz'); hoyatiJingle(); }
      refreshProgress();
      var again = el('button', 'btn plum', 'العب مرة أخرى');
      again.addEventListener('click', function () { renderLettersQuiz(container); });
      og.appendChild(again);
      return;
    }
    var L = rounds[ri];
    qEl.textContent = 'الجولة ' + (ri + 1) + ': ما أول حرف في كلمة «' + L.word + '»؟';
    og.innerHTML = '';
    var opts = [L];
    while (opts.length < 4) {
      var cand = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      if (opts.indexOf(cand) < 0) opts.push(cand);
    }
    opts.sort(function () { return Math.random() - 0.5; });
    opts.forEach(function (o) {
      var b = el('button', 'opt', o.ch);
      b.addEventListener('click', function () {
        if (o === L) { score++; fb.className = 'feedback good'; fb.textContent = 'صحيح! «' + L.word + '» تبدأ بحرف «' + L.ch + '».'; hoyatiTone(660); }
        else { fb.className = 'feedback bad'; fb.textContent = 'ليس تمامًا — «' + L.word + '» تبدأ بحرف «' + L.ch + '».'; hoyatiTone(220); }
        og.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
        ri++;
        setTimeout(next, 1100);
      });
      og.appendChild(b);
    });
    scoreEl.textContent = 'النقاط: ' + score;
  }
  next();
}

/* ---------- لعبة التصنيف ---------- */
function renderClassify(container) {
  container.innerHTML = '';
  var box = el('div', 'lesson');
  box.appendChild(el('h3', null, 'لعبة التصنيف: اسم أم فعل أم حرف؟'));
  box.appendChild(el('p', 'sub', 'اختر نوع الكلمة أولًا (من الأحواض بالأسفل) ثم اضغط الكلمة لتصنيفها، أو اضغط الكلمة ثم نوعها. الأبسط: اضغط كلمة، ثم اضغط الحوض الصحيح.'));
  var pool = el('div', 'classify-pool');
  var bins = el('div', 'classify-bins');
  var fb = el('div', 'feedback');
  var scoreEl = el('p', 'score-line', 'المصنّفة صحيحة: ٠ من ' + CLASSIFY_WORDS.length);
  var selected = null, got = 0;
  var binMap = {};
  ['اسم', 'فعل', 'حرف'].forEach(function (t) {
    var bin = el('div', 'bin');
    bin.appendChild(el('b', null, t));
    var gotEl = el('div', 'got', '');
    bin.appendChild(gotEl); binMap[t] = gotEl;
    bin.addEventListener('click', function () {
      if (!selected) { fb.className = 'feedback bad'; fb.textContent = 'اختر كلمة أولًا من الأعلى.'; return; }
      if (selected.data.type === t) {
        got++;
        binMap[t].textContent += (binMap[t].textContent ? '، ' : '') + selected.data.w;
        selected.btn.remove(); selected = null;
        fb.className = 'feedback good'; fb.textContent = 'صحيح!'; hoyatiTone(660);
        scoreEl.textContent = 'المصنّفة صحيحة: ' + got + ' من ' + CLASSIFY_WORDS.length;
        if (got === CLASSIFY_WORDS.length) { hoyatiMarkLesson('classify'); hoyatiJingle(); fb.textContent = 'أحسنت! صنّفت الكلمات كلها تصنيفًا صحيحًا.'; refreshProgress(); }
      } else {
        fb.className = 'feedback bad'; fb.textContent = 'ليس هذا نوعها — فكّر وحاول ثانية.'; hoyatiTone(220);
      }
    });
    bins.appendChild(bin);
  });
  var shuffled = CLASSIFY_WORDS.slice().sort(function () { return Math.random() - 0.5; });
  shuffled.forEach(function (item) {
    var b = el('button', 'chip', item.w);
    b.addEventListener('click', function () {
      pool.querySelectorAll('.chip').forEach(function (c) { c.style.outline = 'none'; });
      b.style.outline = '3px solid var(--gold)';
      selected = { data: item, btn: b };
      fb.className = 'feedback'; fb.textContent = '';
    });
    pool.appendChild(b);
  });
  box.appendChild(pool); box.appendChild(bins); box.appendChild(scoreEl); box.appendChild(fb);
  container.appendChild(box);
}

/* ---------- قصص القيم ---------- */
function renderStory(container, story, lessonId) {
  container.innerHTML = '';
  var box = el('div', 'lesson');
  box.appendChild(el('h3', null, 'قصة: ' + story.title));
  box.appendChild(el('p', 'sub', story.stage));
  story.body.forEach(function (para) { box.appendChild(el('p', null, para)); });
  container.appendChild(box);
  var qz = el('div');
  container.appendChild(qz);
  renderQuiz(qz, { title: 'أسئلة فهم — ' + story.title, questions: story.questions }, lessonId);
}

/* ---------- تجميع المرحلة ---------- */
var LESSON_RENDERERS = {
  lettersExplorer: function (c) { renderLettersExplorer(c); },
  kindacts: function (c) { renderQuiz(c, MINI_QUIZZES.kindacts, 'kindacts'); },
  lettersQuiz: function (c) { renderLettersQuiz(c); },
  storyAmana: function (c) { renderStory(c, STORIES.amana, 'storyAmana'); },
  classify: function (c) { renderClassify(c); },
  storyKalima: function (c) { renderStory(c, STORIES.kalima, 'storyKalima'); },
  balagha: function (c) { renderQuiz(c, MINI_QUIZZES.balagha, 'balagha'); }
};

function refreshProgress() {
  var s = hoyatiProgressSummary();
  var line = document.getElementById('progressLine');
  if (line) line.textContent = 'تقدّمك على هذا الجهاز: استكشفت ' + s.letters + ' من ' + s.lettersOf + ' حرفًا • أفضل نتيجة في لعبة الحروف: ' + s.quizBest + ' • دروس منجزة: ' + s.lessonsDone + (s.placement ? ' • نتيجتك في اختبار المستوى: ' + s.placement.score + ' من ١٠' : '');
}

function showStage(id) {
  if (!STAGES[id]) id = 'kg';
  currentStage = id;
  var st = STAGES[id];
  document.querySelectorAll('.stage-tab').forEach(function (t) { t.classList.toggle('active', t.dataset.stage === id); });
  document.getElementById('stageTitle').textContent = st.name + ' — ' + st.band;
  document.getElementById('stageIntro').textContent = st.intro;
  var grid = document.getElementById('trackGrid');
  grid.innerHTML = '';
  [['اللغة العربية', st.arabic], ['التربية الإسلامية والقيم', st.values]].forEach(function (pair) {
    var card = el('div', 'track');
    card.appendChild(el('h3', null, pair[0]));
    var ul = el('ul');
    pair[1].forEach(function (u) { var li = el('li'); li.appendChild(el('b', null, '• ')); li.appendChild(document.createTextNode(u)); ul.appendChild(li); });
    card.appendChild(ul);
    grid.appendChild(card);
  });
  var zone = document.getElementById('lessonZone');
  zone.innerHTML = '';
  st.lessons.forEach(function (lid) {
    var holder = el('div');
    zone.appendChild(holder);
    LESSON_RENDERERS[lid](holder);
  });
  if (history.replaceState) history.replaceState(null, '', '#' + id);
}

window.hoyatiShowStage = showStage;

document.addEventListener('DOMContentLoaded', function () {
  if (!document.getElementById('stageTabs')) return;
  document.querySelectorAll('.stage-tab').forEach(function (t) {
    t.addEventListener('click', function () { showStage(t.dataset.stage); });
  });
  var hash = (location.hash || '').replace('#', '');
  showStage(STAGES[hash] ? hash : 'kg');
  refreshProgress();
});
