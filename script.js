/**
 * FLIP BOOK — Premium magazine flipbook
 * Features: flip navigation, progress bar, touch/swipe,
 * keyboard support, content reveal animations, nav arrows.cc
 */

(function () {
  'use strict';

  var book = document.getElementById('book');
  var sheets = Array.from(document.querySelectorAll('.sheet'));
  var hint = document.getElementById('hint');
  var navPrev = document.getElementById('navPrev');
  var navNext = document.getElementById('navNext');
  var progressFill = document.getElementById('progressFill');
  var pageInfo = document.getElementById('pageInfo');
  var leftHero = document.getElementById('bookLeftHero');
  var rightHeart = document.getElementById('bookRightHeart');

  var TOTAL = sheets.length;
  var FLIP_MS = 960;   /* must match --flip-total in CSS */
  var MID_MS  = Math.round(FLIP_MS * 0.42); /* ~403ms — when page passes 90° */

  var current = 0;
  var busy = false;

  var PAGE_LABELS = [
    'Bìa · Mục lục',
    'Chương I — Tr.2–3',
    'Dân thụ hưởng — Tr.4–5',
    'Chương II — Tr.6–7',
    '34 Tỉnh thành (ảnh) — Tr.8–9',
    '3 Trụ cột · Định hướng — Tr.10–11',
    'Kết luận · Tài liệu — Tr.12–13',
    'Bìa sau'
  ];

  function updateZ() {
    sheets.forEach(function (s, i) {
      s.style.zIndex = i < current ? i + 1 : TOTAL - i + TOTAL;
    });
  }

  function updatePeek() {
    sheets.forEach(function (s) {
      s.classList.remove('peek-right', 'peek-left');
    });
    if (current < TOTAL) sheets[current].classList.add('peek-right');
    if (current > 0) sheets[current - 1].classList.add('peek-left');
  }

  function updateLeftHero() {
    if (leftHero)  leftHero.style.opacity  = current === 0     ? '1' : '0';
    if (rightHeart) rightHeart.style.opacity = current === TOTAL ? '1' : '0';
  }

  function updateNav() {
    if (!navPrev || !navNext) return;
    navPrev.classList.toggle('hidden', current <= 0);
    navNext.classList.toggle('hidden', current >= TOTAL);
  }

  function updateProgress() {
    if (!progressFill) return;
    var pct = TOTAL > 0 ? (current / TOTAL) * 100 : 0;
    progressFill.style.width = pct + '%';
    if (pageInfo) {
      pageInfo.textContent = PAGE_LABELS[current] || 'Trang ' + current;
    }
  }

  function revealContent(sheet) {
    if (!sheet) return;
    sheet.classList.remove('reveal-content');
    void sheet.offsetWidth;
    sheet.classList.add('reveal-content');
  }

  function flipForward() {
    if (current >= TOTAL || busy) return;
    busy = true;

    var sheet = sheets[current];
    sheet.classList.add('is-flipping-fwd');

    /* Cast-shadow overlay on the next visible page */
    var castShadow = null;
    if (current + 1 < TOTAL) {
      var nextFront = sheets[current + 1].querySelector('.sheet-front');
      if (nextFront) {
        castShadow = document.createElement('div');
        castShadow.className = 'cast-shadow-overlay';
        nextFront.appendChild(castShadow);
      }
    }

    /* At the 90° midpoint: commit the flip and update UI */
    setTimeout(function () {
      sheet.classList.add('flipped');
      current++;
      updatePeek();
      updateNav();
      updateProgress();
      updateLeftHero();
      if (current < TOTAL) {
        setTimeout(function () { revealContent(sheets[current]); }, 200);
      }
    }, MID_MS);

    /* After animation ends: clean up */
    function onFlipFwdEnd(e) {
      if (e.animationName === 'flipFwd') {
        sheet.removeEventListener('animationend', onFlipFwdEnd);
        sheet.classList.remove('is-flipping-fwd');
        if (castShadow && castShadow.parentNode) {
          castShadow.parentNode.removeChild(castShadow);
        }
        updateZ();
        busy = false;
      }
    }
    sheet.addEventListener('animationend', onFlipFwdEnd);
  }

  function flipBackward() {
    if (current <= 0 || busy) return;
    busy = true;

    current--;
    var sheet = sheets[current];
    sheet.classList.add('is-flipping-bwd');

    /* Cast-shadow on the left (already-flipped) page */
    var castShadow = null;
    if (current > 0) {
      var prevBack = sheets[current - 1].querySelector('.sheet-back');
      if (prevBack) {
        castShadow = document.createElement('div');
        castShadow.className = 'cast-shadow-overlay cast-shadow-bwd';
        prevBack.appendChild(castShadow);
      }
    }

    /* At the 90° midpoint: un-flip and update UI */
    setTimeout(function () {
      sheet.classList.remove('flipped');
      updatePeek();
      updateNav();
      updateProgress();
      updateLeftHero();
    }, MID_MS);

    /* After animation ends: clean up */
    function onFlipBwdEnd(e) {
      if (e.animationName === 'flipBwd') {
        sheet.removeEventListener('animationend', onFlipBwdEnd);
        sheet.classList.remove('is-flipping-bwd');
        if (castShadow && castShadow.parentNode) {
          castShadow.parentNode.removeChild(castShadow);
        }
        updateZ();
        busy = false;
      }
    }
    sheet.addEventListener('animationend', onFlipBwdEnd);
  }

  book.addEventListener('click', function (e) {
    var rect = book.getBoundingClientRect();
    var x = e.clientX - rect.left;
    if (x > rect.width / 2) flipForward();
    else flipBackward();
  });

  if (navPrev) navPrev.addEventListener('click', function (e) { e.stopPropagation(); flipBackward(); });
  if (navNext) navNext.addEventListener('click', function (e) { e.stopPropagation(); flipForward(); });

  var hintHidden = false;
  function hideHint() {
    if (!hintHidden && hint) {
      hintHidden = true;
      hint.classList.add('hidden');
    }
  }

  book.addEventListener('click', hideHint);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      flipForward();
      hideHint();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      flipBackward();
      hideHint();
    }
  }, { passive: false });

  /* --- Touch / swipe support --- */
  var touchStartX = 0;
  var touchStartY = 0;
  var isSwiping = false;
  var SWIPE_MIN = 40;

  book.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    isSwiping = true;
  }, { passive: true });

  book.addEventListener('touchmove', function (e) {
    if (!isSwiping) return;
    var dx = e.touches[0].clientX - touchStartX;
    var dy = e.touches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
      e.preventDefault();
    }
  }, { passive: false });

  book.addEventListener('touchend', function (e) {
    if (!isSwiping) return;
    isSwiping = false;
    var dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) < SWIPE_MIN) return;
    hideHint();
    if (dx < 0) flipForward();
    else flipBackward();
  }, { passive: true });

  /* --- Cover hint animation --- */
  function playCoverHint() {
    if (current === 0 && sheets[0]) {
      sheets[0].classList.add('cover-hint');
      sheets[0].addEventListener('animationend', function handler() {
        sheets[0].classList.remove('cover-hint');
        sheets[0].removeEventListener('animationend', handler);
      });
    }
  }

  function init() {
    updateZ();
    updatePeek();
    updateNav();
    updateProgress();
    updateLeftHero();
    setTimeout(playCoverHint, 2200);
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();
