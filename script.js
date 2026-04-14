/**
 * FLIP BOOK — Academic Presentation
 * Click the right half of the book to go forward, the left half to go back.
 */

(function () {
    'use strict';

    const book = document.getElementById('book');
    const sheets = Array.from(document.querySelectorAll('.sheet'));
    const hint = document.getElementById('hint');

    const TOTAL_SHEETS = sheets.length;
    const FLIP_DURATION = 900;

    let currentSheet = 0;
    let isAnimating = false;

    function updateZIndices() {
        sheets.forEach(function (sheet, i) {
            if (i < currentSheet) {
                sheet.style.zIndex = i + 1;
            } else {
                sheet.style.zIndex = (TOTAL_SHEETS - i) + TOTAL_SHEETS;
            }
        });
    }

    function updatePeek() {
        sheets.forEach(function (s) {
            s.classList.remove('peek-right', 'peek-left');
        });
        if (currentSheet < TOTAL_SHEETS) {
            sheets[currentSheet].classList.add('peek-right');
        }
        if (currentSheet > 0) {
            sheets[currentSheet - 1].classList.add('peek-left');
        }
    }

    function flipForward() {
        if (currentSheet >= TOTAL_SHEETS || isAnimating) return;

        isAnimating = true;
        var sheet = sheets[currentSheet];
        sheet.style.zIndex = 100;
        sheet.classList.add('flipped');
        currentSheet++;
        updatePeek();

        setTimeout(function () {
            updateZIndices();
            isAnimating = false;
        }, FLIP_DURATION);
    }

    function flipBackward() {
        if (currentSheet <= 0 || isAnimating) return;

        isAnimating = true;
        currentSheet--;
        var sheet = sheets[currentSheet];
        sheet.style.zIndex = 100;
        sheet.classList.remove('flipped');
        updatePeek();

        setTimeout(function () {
            updateZIndices();
            isAnimating = false;
        }, FLIP_DURATION);
    }

    book.addEventListener('click', function (e) {
        var rect = book.getBoundingClientRect();
        var clickX = e.clientX - rect.left;
        var midpoint = rect.width / 2;

        if (clickX > midpoint) {
            flipForward();
        } else {
            flipBackward();
        }
    });

    var hintHidden = false;
    function hideHint() {
        if (!hintHidden && hint) {
            hintHidden = true;
            hint.classList.add('hidden');
        }
    }

    book.addEventListener('click', hideHint);

    function playCoverHint() {
        if (currentSheet === 0 && sheets[0]) {
            sheets[0].classList.add('cover-hint');
            sheets[0].addEventListener('animationend', function handler() {
                sheets[0].classList.remove('cover-hint');
                sheets[0].removeEventListener('animationend', handler);
            });
        }
    }

    function init() {
        updateZIndices();
        updatePeek();
        setTimeout(playCoverHint, 2000);
    }

    if (document.readyState === 'complete') {
        init();
    } else {
        window.addEventListener('load', init);
    }

})();
