/* منصة حياتي — وظائف مشتركة: التقدّم المحفوظ، الأكورديون، فقاعة المساعدة */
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

/* نطق الحروف والكلمات: محاولة النطق العربي، وبديل نغمة WebAudio */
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

document.addEventListener('DOMContentLoaded', function () {
  /* أكورديون الأسئلة الشائعة */
  document.querySelectorAll('.faq-item .faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var open = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (i) { i.classList.remove('open'); });
      if (!open) item.classList.add('open');
    });
  });
  /* فقاعة المساعدة */
  var bubble = document.getElementById('helpBubble');
  var panel = document.getElementById('helpPanel');
  if (bubble && panel) {
    bubble.addEventListener('click', function () { panel.classList.toggle('show'); });
    document.addEventListener('click', function (ev) {
      if (!panel.contains(ev.target) && ev.target !== bubble && !bubble.contains(ev.target)) panel.classList.remove('show');
    });
  }
  var yr = document.getElementById('yearNow');
  if (yr) yr.textContent = new Date().getFullYear();
  /* تبويبات الجمهور (الصفحة الرئيسية) */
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
});
