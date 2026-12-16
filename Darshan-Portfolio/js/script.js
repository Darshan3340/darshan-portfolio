/* ==========================================================
   Darshan Ganjare Portfolio - Home / Hero
   1 Theme | 2 Mobile nav | 3 Header + active link | 4 Typing
   5 Scroll reveal | 6 Scroll-to-top | 7 Contact form
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. THEME
     The chosen theme is saved in localStorage ("theme") only when the visitor clicks the
     toggle, and only if "Remember my theme" is on in Cookie Settings (see privacy.js). */
  var root = document.documentElement;
  var themeBtn = $('#theme-toggle');
  function canStoreTheme() { return !window.PortfolioPrivacy || window.PortfolioPrivacy.themeStorageAllowed(); }
  function setTheme(t, persist) {
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    if (persist && canStoreTheme()) { try { localStorage.setItem('theme', t); } catch (e) {} }
  }
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  setTheme(saved === 'light' ? 'light' : 'dark', false);   /* applying a theme never writes storage */
  themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
  document.addEventListener('privacy-change', function (e) {   /* fired when Cookie Settings are saved */
    if (e.detail.rememberTheme) { try { localStorage.setItem('theme', root.getAttribute('data-theme')); } catch (x) {} }
  });

  /* 2. MOBILE NAV */
  var burger = $('#hamburger');
  var links = $('#nav-links');
  function closeMenu() {
    links.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* 3. VIEWS + NAVIGATION
     Home shows the main sections. Internship, Education and Certificates are
     separate "page views": hidden on Home and shown alone when their nav button
     is clicked. No page reload; the URL hash is updated with history.pushState. */
  var header = $('#site-header');
  var toTop = $('#to-top');
  var navLinks = $$('a', links);
  var pageEls = $$('.page-view');
  var pageIds = pageEls.map(function (el) { return el.id; });
  var currentView = 'home';
  var smooth = reduceMotion ? 'auto' : 'smooth';

  function setActive(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function showPage(id) {
    pageEls.forEach(function (el) { el.classList.toggle('active', el.id === id); });
    document.body.classList.add('is-page');
    currentView = id;
    setActive(id);
    window.scrollTo(0, 0);
  }
  function showHome() {
    pageEls.forEach(function (el) { el.classList.remove('active'); });
    document.body.classList.remove('is-page');
    currentView = 'home';
  }
  function go(id, push) {
    if (pageIds.indexOf(id) > -1) {
      showPage(id);
    } else {
      var wasPage = currentView !== 'home';
      if (wasPage) showHome();
      var target = id === 'home' ? null : $('#' + id);
      requestAnimationFrame(function () {
        var behavior = wasPage ? 'auto' : smooth;
        if (target) target.scrollIntoView({ behavior: behavior });
        else window.scrollTo({ top: 0, behavior: behavior });
        onScroll();
      });
    }
    if (push) { try { history.pushState(null, '', '#' + id); } catch (e) {} }
  }
  function fromHash() {
    var id = location.hash.slice(1);
    if (pageIds.indexOf(id) > -1) showPage(id);
    else { showHome(); if (id && $('#' + id)) $('#' + id).scrollIntoView(); onScroll(); }
  }
  window.addEventListener('popstate', fromHash);
  window.addEventListener('hashchange', fromHash);

  /* One handler for every in-page link (navbar, hero buttons, footer) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || a.hasAttribute('data-top') || a.hasAttribute('data-placeholder-link')) return;
    var id = a.getAttribute('href').slice(1);
    e.preventDefault();
    if (id && $('#' + id)) go(id, true);
  });

  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 500);
    if (currentView !== 'home') return;
    var current = 'home', best = -Infinity;
    navLinks.forEach(function (a) {
      var el = $(a.getAttribute('href'));
      if (!el || el.classList.contains('page-view')) return;
      var top = el.getBoundingClientRect().top;
      if (top <= 140 && top > best) { best = top; current = a.getAttribute('href').slice(1); }
    });
    setActive(current);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  fromHash();   /* open directly on a page view if the URL has e.g. #education */
  onScroll();

  /* 4. TYPING ANIMATION */
  var typed = $('#typed');
  var words = ['Python Developer', 'Data Analyst', 'AI/ML Enthusiast'];
  if (!reduceMotion) {
    var w = 0, c = words[0].length, deleting = true;
    (function tick() {
      var word = words[w];
      typed.textContent = word.slice(0, c);
      var delay = deleting ? 45 : 90;
      if (!deleting && c === word.length) { deleting = true; delay = 1600; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      else { c += deleting ? -1 : 1; }
      setTimeout(tick, delay);
    })();
  }

  /* 5. SCROLL REVEAL */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 6) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* 6. SCROLL TO TOP */
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  $('#year').textContent = new Date().getFullYear();


  /* 8. TOAST + ASSET LINKS (certificates / resume)
     Checks the PDF exists before opening so visitors never land on a 404 page. */
  var toast = $('#toast'), toastTimer;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 4000);
  }
  $$('[data-asset]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var url = a.getAttribute('href'), name = a.getAttribute('data-name') || 'File';
      fetch(url, { method: 'HEAD' }).then(function (res) {
        if (!res.ok) throw new Error('missing');
        var l = document.createElement('a');
        l.href = url;
        if (a.hasAttribute('download')) l.download = ''; else { l.target = '_blank'; l.rel = 'noopener'; }
        document.body.appendChild(l); l.click(); l.remove();
      }).catch(function () { showToast(name + ' is not available yet. Add the PDF at ' + url + '.'); });
    });
  });

  /* 9. FOOTER: back-to-top + placeholder privacy link */
  $$('[data-top]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  });
  $$('[data-placeholder-link]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); showToast('The privacy notice page has not been added yet.'); });
  });


  /* 10. PROJECT IMAGE LIGHTBOX: click a screenshot to view it larger */
  var lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = $('img', lb);
    $$('.zoom').forEach(function (b) {
      b.addEventListener('click', function () {
        var im = $('img', b);
        lbImg.src = im.getAttribute('src'); lbImg.alt = im.alt;
        lb.showModal();
      });
    });
    $('.lb-close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }


  /* 11. RESUME DOWNLOAD DROPDOWN
     Opens on click / Enter / Space / ArrowDown. Closes after choosing an option,
     on outside click, on Escape, or when focus leaves it. Menu items are plain
     <a download> links to the PDFs, so the browser downloads the files directly. */
  $$('[data-dropdown]').forEach(function (dd) {
    var toggle = $('.dd-toggle', dd), menu = $('.dd-menu', dd), items = $$('[role="menuitem"]', dd);
    function place() {                       /* keep the menu inside the visible screen */
      dd.classList.remove('align-right', 'drop-up');
      var r = menu.getBoundingClientRect(), t = toggle.getBoundingClientRect();
      if (r.right > window.innerWidth - 8) dd.classList.add('align-right');
      if (r.bottom > window.innerHeight - 8 && t.top > r.height + 16) dd.classList.add('drop-up');
    }
    function open(focusFirst) {
      $$('[data-dropdown].open').forEach(function (o) { if (o !== dd) o.classList.remove('open'); });
      place(); dd.classList.add('open'); toggle.setAttribute('aria-expanded', 'true');
      if (focusFirst) items[0].focus();
    }
    function close(returnFocus) {
      dd.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) toggle.focus();
    }
    var viaKey = false;                      /* true when the click came from Enter / Space */
    toggle.addEventListener('keydown', function (e) { viaKey = (e.key === 'Enter' || e.key === ' '); });
    toggle.addEventListener('click', function (e) {
      var keyboard = viaKey || e.detail === 0; viaKey = false;
      if (dd.classList.contains('open')) close(false); else open(keyboard);
    });
    items.forEach(function (a) { a.addEventListener('click', function () { setTimeout(function () { close(false); }, 60); }); });
    dd.addEventListener('keydown', function (e) {
      var isOpen = dd.classList.contains('open'), i = items.indexOf(document.activeElement);
      if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (!isOpen) open(true); else items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp' && isOpen) { e.preventDefault(); items[(i <= 0 ? items.length : i) - 1].focus(); }
      else if (e.key === 'Home' && isOpen) { e.preventDefault(); items[0].focus(); }
      else if (e.key === 'End' && isOpen) { e.preventDefault(); items[items.length - 1].focus(); }
    });
    dd.addEventListener('focusout', function (e) { if (e.relatedTarget && !dd.contains(e.relatedTarget)) close(false); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) close(false); });
  });


  /* 12. WHOLE-CARD LINK: a project card with a details page opens it when clicked anywhere
     (the link's ::after covers the card; this also catches clicks that land on the card itself).
     Text selection and real links inside the card keep working normally. */
  $$('.project-link-card').forEach(function (card) {
    var link = $('.card-link', card);
    if (!link) return;
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (window.getSelection && String(window.getSelection()).length) return;
      if (link.target === '_blank') window.open(link.href, '_blank', 'noopener'); else window.location.href = link.href;
    });
  });

  /* 7. CONTACT FORM
     - Validation: required fields + email format
     - Spam protection: hidden honeypot field + minimum time on page + 30s cooldown
     - Submits to Formspree (endpoint is the form's action in index.html) with fetch + POST.
     - The "email" field is what Formspree uses as the reply-to address.
     - Success is shown ONLY when Formspree returns a successful response. */
  var form = $('#contact-form');
  var status = $('#form-status');
  var btn = $('#submit-btn');
  var loadedAt = Date.now();
  var lastSent = 0;
  var sending = false;
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) { return v.length < 2 ? 'Enter your full name (at least 2 characters).' : ''; },
    email: function (v) {
      if (!v) return 'Enter your email address.';
      return emailRe.test(v) ? '' : 'Enter a valid email address, like name@example.com.';
    },
    subject: function (v) { return v.length < 3 ? 'Enter a subject (at least 3 characters).' : ''; },
    message: function (v) { return v.length < 10 ? 'Write a message of at least 10 characters.' : ''; }
  };

  function validateField(name) {
    var input = form.elements[name];
    var msg = rules[name](input.value.trim());
    $('#' + name + '-err').textContent = msg;
    input.closest('.field').classList.toggle('invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  Object.keys(rules).forEach(function (n) {
    form.elements[n].addEventListener('blur', function () { validateField(n); });
    form.elements[n].addEventListener('input', function () {
      if (form.elements[n].closest('.field').classList.contains('invalid')) validateField(n);
    });
  });

  function show(type, text) { status.className = 'form-status ' + type; status.textContent = text; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form-status'; status.textContent = '';

    var ok = true, firstBad = null;
    Object.keys(rules).forEach(function (n) {
      if (!validateField(n)) { ok = false; firstBad = firstBad || form.elements[n]; }
    });
    if (!ok) { firstBad.focus(); show('fail', 'Please fix the highlighted fields and submit again.'); return; }

    /* Spam checks: bots fill the honeypot or submit instantly */
    if (form.elements._gotcha.value || Date.now() - loadedAt < 3000) {
      show('fail', 'Submission blocked. Please wait a few seconds and try again.'); return;
    }
    if (Date.now() - lastSent < 30000) {
      show('info', 'You just sent a message. Please wait 30 seconds before sending another.'); return;
    }

    if (sending) return;                           /* block duplicate submissions */
    var endpoint = form.getAttribute('action');   /* https://formspree.io/f/mrpkedlg */
    var data = new FormData(form);                /* name, email, subject, message (+ honeypot) */
    data.set('_subject', 'Portfolio contact: ' + form.elements.subject.value.trim());

    sending = true; setBusy(true);
    fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok || body.ok === false || body.error) {
            var err = new Error('Formspree rejected the submission');
            err.status = res.status; err.body = body;
            throw err;
          }
        });
      })
      .then(function () {
        lastSent = Date.now();
        form.reset();                              /* clear fields only after success */
        Object.keys(rules).forEach(function (n) {
          form.elements[n].closest('.field').classList.remove('invalid');
          form.elements[n].removeAttribute('aria-invalid');
        });
        show('success', 'Thank you for contacting me! Your message has been sent successfully. I\'ll get back to you soon.');
      })
      .catch(function (err) {
        show('fail', errorText(err));
      })
      .then(function () { sending = false; setBusy(false); });
  });

  function setBusy(on) {
    btn.disabled = on;
    btn.classList.toggle('loading', on);
    btn.setAttribute('aria-busy', String(on));
    $('.btn-label', btn).textContent = on ? 'Sending...' : 'Send Message';
  }
  function errorText(err) {
    if (err && err.body && err.body.errors && err.body.errors.length) {
      return 'Your message could not be sent: ' + err.body.errors.map(function (x) {
        return (x.field ? x.field + ': ' : '') + x.message;
      }).join('; ') + '.';
    }
    if (err && err.status === 429) return 'Too many messages were sent. Please try again in a few minutes.';
    if (err && err.status) return 'Your message could not be sent (error ' + err.status + '). Please try again later or contact me on LinkedIn.';
    return 'Network error: your message was not sent. Please check your connection and try again.';
  }
})();
