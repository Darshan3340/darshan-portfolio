/* ==========================================================
   Project details page (projects/trafficflow.html)
   Small companion to script.js: theme, menu, header shadow,
   scroll reveal, lightbox, back-to-top. No dependencies.
   ========================================================== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* Theme: same saved choice as the main portfolio (saved only on click, and only if allowed in Cookie Settings) */
  var themeBtn = $('#theme-toggle');
  function canStoreTheme() { return !window.PortfolioPrivacy || window.PortfolioPrivacy.themeStorageAllowed(); }
  function setTheme(t, persist) {
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    if (persist && canStoreTheme()) { try { localStorage.setItem('theme', t); } catch (e) {} }
  }
  setTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
  themeBtn.addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); });
  document.addEventListener('privacy-change', function (e) {
    if (e.detail.rememberTheme) { try { localStorage.setItem('theme', root.getAttribute('data-theme')); } catch (x) {} }
  });

  /* Mobile menu */
  var burger = $('#hamburger'), links = $('#nav-links');
  function closeMenu() { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); }
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* Header shadow + back-to-top button */
  var header = $('#site-header'), toTop = $('#to-top');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); toTop.classList.toggle('show', window.scrollY > 500); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function goTop(e) { if (e) e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
  toTop.addEventListener('click', goTop);
  $$('[data-top]').forEach(function (a) { a.addEventListener('click', goTop); });

  /* Scroll reveal */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('visible'); }); }

  /* Lightbox for the hero image, gallery and certificate */
  var lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = $('img', lb), lbCap = $('figcaption', lb);
    $$('.zoom').forEach(function (b) {
      b.addEventListener('click', function () {
        var im = $('img', b);
        lbImg.src = im.getAttribute('src'); lbImg.alt = im.alt; lbCap.textContent = b.getAttribute('data-caption') || '';
        lb.showModal();
      });
    });
    $('.lb-close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  /* Footer: year + placeholder privacy link */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
  var toast = $('#toast'), tt;
  $$('[data-placeholder-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); toast.textContent = 'The privacy notice page has not been added yet.'; toast.classList.add('show');
      clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 4000);
    });
  });
})();
