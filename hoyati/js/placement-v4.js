/* اختبار تحديد المستوى — عرض الأسئلة والتقرير والخطة */
'use strict';

(function () {
  var idx = 0, chosen = [], picked = null;
  var qText = document.getElementById('qText'), qCounter = document.getElementById('qCounter'),
      optBox = document.getElementById('optBox'), nextBtn = document.getElementById('nextBtn'),
      progFill = document.getElementById('progFill'), fb = document.getElementById('qFeedback');

  function render() {
    var item = PLACEMENT_QUESTIONS[idx];
    picked = null;
    qCounter.textContent = 'السؤال ' + (idx + 1) + ' من ' + PLACEMENT_QUESTIONS.length + ' — مهارة: ' + SKILLS[item.skill];
    qText.textContent = item.q;
    progFill.style.width = (idx / PLACEMENT_QUESTIONS.length * 100) + '%';
    optBox.innerHTML = '';
    fb.className = 'feedback'; fb.textContent = '';
    item.options.forEach(function (opt, i) {
      var b = document.createElement('button');
      b.className = 'opt'; b.textContent = opt;
      b.addEventListener('click', function () {
        picked = i;
        optBox.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('picked'); });
        b.classList.add('picked');
        nextBtn.disabled = false;
      });
      optBox.appendChild(b);
    });
    nextBtn.textContent = idx === PLACEMENT_QUESTIONS.length - 1 ? 'عرض النتيجة' : 'التالي';
    nextBtn.disabled = true;
  }

  nextBtn.addEventListener('click', function () {
    if (picked === null) return;
    chosen[idx] = picked;
    var item = PLACEMENT_QUESTIONS[idx];
    var opts = optBox.querySelectorAll('.opt');
    opts[item.answer].classList.add('correct');
    if (picked !== item.answer) {
      opts[picked].classList.add('wrong');
      fb.className = 'feedback bad'; fb.textContent = 'ليست الإجابة الصحيحة — الصحيحة مظللة بالأخضر.';
    } else {
      fb.className = 'feedback good'; fb.textContent = 'إجابة صحيحة، أحسنت!';
    }
    nextBtn.disabled = true;
    setTimeout(function () {
      idx += 1;
      if (idx < PLACEMENT_QUESTIONS.length) render(); else showReport();
    }, 900);
  });

  function showReport() {
    var res = scorePlacement(chosen);
    progFill.style.width = '100%';
    document.getElementById('testBox').style.display = 'none';
    var rb = document.getElementById('reportBox');
    rb.style.display = 'block';
    document.getElementById('lvlName').textContent = res.level.name + ' — نتيجتك: ' + res.total + ' من ' + res.of;
    document.getElementById('lvlDesc').textContent = res.level.desc;
    var grid = document.getElementById('skillGrid');
    grid.innerHTML = '';
    Object.keys(SKILLS).forEach(function (k) {
      var s = res.perSkill[k];
      var pct = s.of ? Math.round(s.got / s.of * 100) : 0;
      var row = document.createElement('div');
      row.className = 'skill-row';
      row.innerHTML = '<b>' + SKILLS[k] + '</b> — ' + s.got + ' من ' + s.of +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>';
      grid.appendChild(row);
    });
    var weakName = SKILLS[res.weakest];
    var plan = [
      'ابدأ من مرحلة: ' + res.level.name + ' في صفحة المراحل والدروس.',
      'ركّز هذا الأسبوع على مهارة «' + weakName + '» فهي الأقل في تقريرك، بجلستين إضافيتين.',
      'إيقاع مقترح: ٤ جلسات أسبوعيًا، كل جلسة ٢٠ دقيقة: درس جديد، ثم تدريب، ثم مراجعة لما سبق (تكرار متباعد).',
      'أعد هذا الاختبار بعد ٤ أسابيع لقياس تقدمك وتحديث خطتك.'
    ];
    var ul = document.getElementById('planList');
    ul.innerHTML = '';
    plan.forEach(function (line) { var li = document.createElement('li'); li.textContent = line; ul.appendChild(li); });
    var gs = document.getElementById('goStage');
    gs.href = '#lessons';
    gs.onclick = function () { if (window.hoyatiShowStage) window.hoyatiShowStage(res.level.id); };
    var p = hoyatiLoad();
    p.placement = { score: res.total, level: res.level.id, date: new Date().toISOString().slice(0, 10) };
    hoyatiSave(p);
    rb.scrollIntoView({ behavior: 'smooth' });
  }

  document.getElementById('retryBtn').addEventListener('click', function () {
    idx = 0; chosen = [];
    document.getElementById('reportBox').style.display = 'none';
    document.getElementById('testBox').style.display = 'block';
    render();
  });

  render();
})();
