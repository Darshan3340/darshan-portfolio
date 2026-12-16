/* ==========================================================
   Privacy & Cookie Settings (shared by every page)
   This website sets NO cookies and runs NO analytics, advertising or tracking.
   The only optional browser storage is the saved light/dark theme (localStorage
   key "theme"). This script lets visitors turn that off, and remembers their
   choice in localStorage key "privacy-settings".
   ========================================================== */
(function () {
  'use strict';
  var KEY = 'privacy-settings';
  var dialog = null;

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : null; }
    catch (e) { return null; }
  }
  function write(obj) { try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {} }

  var API = window.PortfolioPrivacy = {
    /* True unless the visitor has turned "Remember my theme" off */
    themeStorageAllowed: function () { var s = read(); return !(s && s.rememberTheme === false); }
  };

  function announce() {
    document.dispatchEvent(new CustomEvent('privacy-change', { detail: { rememberTheme: API.themeStorageAllowed() } }));
  }
  function save(rememberTheme, message) {
    write({ rememberTheme: rememberTheme, savedAt: new Date().toISOString() });
    if (!rememberTheme) { try { localStorage.removeItem('theme'); } catch (e) {} }
    announce();
    var status = dialog.querySelector('.pv-status');
    status.textContent = message;
    dialog.querySelector('#pv-theme').checked = rememberTheme;
  }

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'privacy-dialog';
    dialog.setAttribute('aria-labelledby', 'pv-title');
    dialog.innerHTML =
      '<button type="button" class="lb-close pv-close" aria-label="Close settings">&times;</button>' +
      '<h2 id="pv-title">We Value Your Privacy \uD83C\uDF6A</h2>' +
      '<p class="pv-lead">This website does not use cookies, analytics, advertising or tracking tools. It only uses your browser\u2019s local storage in the limited way described below.</p>' +
      '<div class="pv-group"><div class="pv-row"><div><h3>Essential</h3><p>Always on. Cookies: none. Your choice on this panel is kept in your browser (key: <code>privacy-settings</code>) so it can be remembered.</p></div><span class="pv-tag">Always on</span></div></div>' +
      '<div class="pv-group"><div class="pv-row"><div><h3><label for="pv-theme">Remember my theme</label></h3><p>Saves the light or dark theme you choose in your browser (key: <code>theme</code>). If off, nothing is saved and the theme resets on each visit.</p></div>' +
      '<label class="pv-switch"><input type="checkbox" id="pv-theme"><span class="pv-slider" aria-hidden="true"></span><span class="sr-only">Remember my theme</span></label></div></div>' +
      '<div class="pv-actions"><button type="button" class="btn btn-primary btn-sm" data-pv="accept">Accept All</button>' +
      '<button type="button" class="btn btn-outline btn-sm" data-pv="reject">Reject Optional</button>' +
      '<button type="button" class="btn btn-outline btn-sm" data-pv="save">Save Preferences</button></div>' +
      '<p class="pv-status" role="status" aria-live="polite"></p>' +
      '<p class="pv-links"><a href="' + (window.PRIVACY_BASE || '') + 'privacy-policy.html">Privacy Policy</a> \u00B7 <a href="' + (window.PRIVACY_BASE || '') + 'cookie-policy.html">Cookie Policy</a></p>';
    document.body.appendChild(dialog);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { dialog.close(); return; }
      var b = e.target.closest ? e.target.closest('[data-pv]') : null;
      if (!b) return;
      var a = b.getAttribute('data-pv');
      if (a === 'accept') save(true, 'Saved: theme will be remembered.');
      else if (a === 'reject') save(false, 'Saved: optional storage is off and any saved theme was deleted.');
      else save(dialog.querySelector('#pv-theme').checked, 'Preferences saved.');
    });
    dialog.querySelector('.pv-close').addEventListener('click', function () { dialog.close(); });
  }

  function open(e) {
    if (typeof document.createElement('dialog').showModal !== 'function') return;   /* no dialog support: link falls back to the Cookie Policy page */
    if (e) e.preventDefault();
    if (!dialog) build();
    dialog.querySelector('#pv-theme').checked = API.themeStorageAllowed();
    dialog.querySelector('.pv-status').textContent = '';
    dialog.showModal();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-open-privacy]') : null;
    if (t) open(e);
  });
})();
