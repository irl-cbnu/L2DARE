// L2DARE project page: plays a clip only while it is on screen, enlarges a clip on click, copies the BibTeX entry.
(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loops = Array.prototype.slice.call(document.querySelectorAll('video[data-loop]'));
  var box = document.getElementById('lightbox');
  var big = box.querySelector('video');

  // 1. clips play while visible and rest otherwise, so the page never decodes more than a few videos at once
  if (still || !('IntersectionObserver' in window)) {
    loops.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  } else {
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !box.open) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.35 });
    loops.forEach(function (v) { watch.observe(v); });
  }

  // 2. a click on a clip of the grids shows it large, with controls
  function shut() { if (box.open) box.close(); }
  if (typeof box.showModal === 'function') {
    document.querySelectorAll('.clip video').forEach(function (v) {
      v.setAttribute('tabindex', '0');
      v.setAttribute('role', 'button');
      function open() {
        loops.forEach(function (o) { o.pause(); });
        big.src = v.currentSrc || v.querySelector('source').src;
        big.poster = v.poster;
        box.showModal();
        big.currentTime = 0;
        var p = big.play(); if (p && p.catch) p.catch(function () {});
      }
      v.addEventListener('click', open);
      v.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    box.querySelector('.close').addEventListener('click', shut);
    box.addEventListener('click', function (e) { if (e.target === box) shut(); });      // a click beside the clip
    box.addEventListener('close', function () {
      big.pause(); big.removeAttribute('src'); big.load();
      if (!still) loops.forEach(function (o) {                                           // the clips on screen go on
        var r = o.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) { var p = o.play(); if (p && p.catch) p.catch(function () {}); }
      });
    });
  } else {
    document.querySelectorAll('.clip video').forEach(function (v) { v.controls = true; v.style.cursor = 'auto'; });
  }

  // 3. copy the BibTeX entry
  var btn = document.getElementById('copybib');
  btn.addEventListener('click', function () {
    var text = document.getElementById('bib').textContent;
    function done() { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1600); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done);
    else {
      var r = document.createRange(); r.selectNodeContents(document.getElementById('bib'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand('copy'); done(); } catch (e) {}
    }
  });
})();
