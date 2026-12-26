/* ركن الأطفال — حروف وأغنية ولعبة وقصة وبطاقة ولي الأمر */
'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var grid = document.getElementById('kidsLetters');
  var big = document.getElementById('kidsBig'), word = document.getElementById('kidsWord'), hint = document.getElementById('kidsHint');
  var current = null, btns = {};

  LETTERS.forEach(function (L, i) {
    var b = document.createElement('button');
    b.className = 'letter-btn'; b.textContent = L.ch;
    if (hoyatiLoad().lettersExplored.indexOf(L.ch) >= 0) b.classList.add('seen');
    b.addEventListener('click', function () {
      current = L;
      big.textContent = L.ch; word.textContent = L.word; hint.textContent = L.hint;
      hoyatiSpeak(L.word, 400 + i * 20);
      var p = hoyatiLoad();
      if (p.lettersExplored.indexOf(L.ch) < 0) { p.lettersExplored.push(L.ch); hoyatiSave(p); }
      b.classList.add('seen'); fillParent();
    });
    btns[L.ch] = b;
    grid.appendChild(b);
  });
  document.getElementById('kidsSpeak').addEventListener('click', function () {
    if (current) hoyatiSpeak(current.word, 500);
  });

  /* أغنية الحروف: مقياس موسيقي صاعد مع إضاءة الحروف */
  var scale = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047, 988, 880, 784, 698, 659, 587, 523, 494, 440, 392, 349, 330, 294];
  var playing = false;
  document.getElementById('songBtn').addEventListener('click', function () {
    if (playing) return;
    playing = true;
    LETTERS.forEach(function (L, i) {
      setTimeout(function () {
        Object.keys(btns).forEach(function (k) { btns[k].classList.remove('song-on'); });
        btns[L.ch].classList.add('song-on');
        big.textContent = L.ch; word.textContent = L.word; hint.textContent = L.hint;
        hoyatiTone(scale[i % scale.length], 0, 0.32);
        if (i === LETTERS.length - 1) setTimeout(function () { btns[L.ch].classList.remove('song-on'); playing = false; hoyatiJingle(); }, 500);
      }, i * 340);
    });
  });

  /* لعبة: أين الحرف؟ */
  var target = null, score = 0, roundsPlayed = 0;
  var prompt = document.getElementById('findPrompt'), fgrid = document.getElementById('findGrid'), fscore = document.getElementById('findScore');
  function newRound() {
    target = LETTERS[Math.floor(Math.random() * LETTERS.length)];
    prompt.textContent = 'ابحث عن حرف «' + target.ch + '» — ' + target.word;
    hoyatiSpeak(target.word, 500);
    fgrid.innerHTML = '';
    var opts = [target];
    while (opts.length < 6) {
      var c = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      if (opts.indexOf(c) < 0) opts.push(c);
    }
    opts.sort(function () { return Math.random() - 0.5; });
    opts.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'find-btn'; b.textContent = o.ch;
      b.addEventListener('click', function () {
        roundsPlayed++;
        if (o === target) {
          b.classList.add('right'); score++;
          hoyatiJingle();
          var p = hoyatiLoad();
          if (score > (p.kidsGameBest || 0)) { p.kidsGameBest = score; hoyatiSave(p); }
          fscore.textContent = 'أحسنت! نقاطك: ' + score + ' من ' + roundsPlayed + ' جولات';
          fillParent();
          setTimeout(newRound, 900);
        } else {
          b.classList.add('wrongb'); b.disabled = true;
          hoyatiTone(200);
          fscore.textContent = 'حاول مرة أخرى يا بطل! نقاطك: ' + score + ' من ' + roundsPlayed + ' جولات';
        }
      });
      fgrid.appendChild(b);
    });
  }
  document.getElementById('findStart').addEventListener('click', function () {
    score = 0; roundsPlayed = 0; fscore.textContent = '';
    this.style.display = 'none';
    newRound();
  });

  /* قصة الأرنب الصادق — سؤال واحد */
  var storyOpts = document.getElementById('storyOpts'), storyFb = document.getElementById('storyFb');
  ['أكلها وحده', 'أعادها إلى صديقته السلحفاة', 'خبّأها في بيته'].forEach(function (txt, i) {
    var b = document.createElement('button');
    b.className = 'opt'; b.textContent = txt;
    b.addEventListener('click', function () {
      storyOpts.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('picked', 'correct', 'wrong'); });
      if (i === 1) {
        b.classList.add('correct');
        storyFb.className = 'feedback good';
        storyFb.textContent = 'إجابة صحيحة! الأمانة والصدق يجعلان الأصدقاء يحبوننا.';
        hoyatiMarkLesson('kidsStory'); hoyatiJingle(); fillParent();
      } else {
        b.classList.add('wrong');
        storyFb.className = 'feedback bad';
        storyFb.textContent = 'ليس تمامًا — أعد قراءة القصة وحاول ثانية.';
      }
    });
    storyOpts.appendChild(b);
  });

  /* بطاقة ولي الأمر */
  function fillParent() {
    var s = hoyatiProgressSummary();
    document.getElementById('pLetters').textContent = s.letters + ' من ' + s.lettersOf;
    document.getElementById('pKids').textContent = s.kidsBest;
    document.getElementById('pQuiz').textContent = s.quizBest + ' من ٨';
    document.getElementById('pLessons').textContent = s.lessonsDone;
    document.getElementById('pPlacement').textContent = s.placement ? (s.placement.score + ' من ١٠ — ' + s.placement.date) : 'لم يُجرَ بعد';
  }
  fillParent();
});
