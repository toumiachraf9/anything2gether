/* Page de connexion seule : thème, formulaires, puis retour à l'accueil.
   Les comptes (Firebase) sont dans js/app-4-module.js ; les textes dans js/lang-*.js. */
(function () {
  function $(i) { return document.getElementById(i); }
  function tr(k, fb) { var L = (window.__A2G_I18N || {})[window.__A2G_LANG] || {}; return L[k] != null ? L[k] : (fb || k); }

  // couleurs choisies par l'utilisateur sur le site
  try {
    var t = JSON.parse(localStorage.getItem('samaraf-theme') || 'null') || { c: ['#0b0d11', '#1c1f26', '#2a2e38'], a: 170, ac: '#f4f5f7', p: 50 };   // mêmes couleurs par défaut que le site
    var hex = function (s) { return typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s); };
    if (t) {
      var r = document.documentElement.style;
      if (Array.isArray(t.c) && t.c.length >= 3 && t.c.slice(0, 3).every(hex)) {
        var a = Math.min(360, Math.max(0, +t.a || 0)), m = document.querySelector('meta[name="theme-color"]');
        r.setProperty('--bg-grad', 'linear-gradient(' + a + 'deg,' + t.c[0] + ',' + t.c[1] + ',' + t.c[2] + ')');
        r.setProperty('--tc0', t.c[0]); r.setProperty('--tc1', t.c[1]); r.setProperty('--tc2', t.c[2]);
        if (m) m.setAttribute('content', t.c[0]);
      }
      if (hex(t.ac)) {
        var n = parseInt(t.ac.slice(1), 16), lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
        r.setProperty('--accent', t.ac); r.setProperty('--accent-ink', lum > 150 ? '#0b1020' : '#ffffff');
      }
      if (t.p) r.setProperty('--pa', String(Math.min(100, Math.max(40, +t.p || 80)) / 100));
    }
  } catch (e) {}

  var busy = false, gone = false;
  function home() { window.location.href = 'app.html'; }
  function done() { if (gone) return; gone = true; home(); }
  function show(view) {
    $('au-login').hidden = view !== 'login'; $('au-signup').hidden = view !== 'signup';
    $('authpage').setAttribute('data-view', view);
    ['li-err', 'su-err'].forEach(function (i) { $(i).textContent = ''; });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    $('authpage').hidden = false; $('authpage').scrollTop = 0;
  }
  function auErr(e) {
    var c = e && e.code, m = {
      'auth/invalid-credential': 'aue_bad', 'auth/wrong-password': 'aue_bad', 'auth/user-not-found': 'aue_bad',
      'auth/invalid-email': 'aue_email', 'auth/email-already-in-use': 'aue_used', 'auth/weak-password': 'aue_weak',
      'auth/missing-password': 'aue_nopass', 'auth/too-many-requests': 'aue_many', 'auth/network-request-failed': 'aue_net',
      'auth/unauthorized-domain': 'aue_domain', 'auth/operation-not-allowed': 'aue_notallowed',
      'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'svc': 'au_err_svc',
      'a2g/other-provider': 'aue_other_provider', 'a2g/google-account': 'aue_google_only', 'a2g/link-password': 'aue_link_pw', 'auth/account-exists-with-different-credential': 'aue_link_pw'
    };
    if (c in m) return m[c] ? tr(m[c]) : '';
    return tr('aue_other') + (c ? ' (' + c + ')' : '') + '.';
  }
  // attend que le service de comptes soit prêt (jusqu'à ms)
  function whenAuth(ms) {
    return new Promise(function (res, rej) {
      if (window.a2gAuth) { res(window.a2gAuth); return; }
      if (window.__a2gAuthFailed) { rej({ code: 'svc' }); return; }
      var over = false, tmr;
      function fin(ok) {
        if (over) return; over = true; clearTimeout(tmr);
        window.removeEventListener('a2g-auth-ready', onR); window.removeEventListener('a2g-auth-failed', onF);
        if (ok && window.a2gAuth) res(window.a2gAuth); else rej({ code: 'svc' });
      }
      function onR() { fin(true); } function onF() { fin(false); }
      window.addEventListener('a2g-auth-ready', onR); window.addEventListener('a2g-auth-failed', onF);
      tmr = setTimeout(function () { fin(false); }, ms);
    });
  }
  // lance une action de compte : boutons bloqués + spinner, aucun double clic
  function auRun(fn, errId, btnId) {
    if (busy) return;
    var er = $(errId), card = er.closest('.ap-card'), btn = $(btnId);
    var group = Array.prototype.slice.call(card.querySelectorAll('button.ap-main'));
    function lock(on) {
      busy = on; card.classList.toggle('busy', on); if (on) card.setAttribute('aria-busy', 'true'); else card.removeAttribute('aria-busy');
      group.forEach(function (b) { b.disabled = on; }); btn.classList.toggle('is-busy', on);
    }
    er.textContent = ''; lock(true);
    whenAuth(10000).then(fn).then(function () { lock(false); done(); }, function (e) {
      lock(false);
      if (e && e.code === 'a2g/link-password') { show('login'); $('li-email').value = e.email || ''; $('li-pass').focus(); $('li-err').textContent = auErr(e); return; }
      er.textContent = auErr(e); if (errId === 'li-err') $('li-retry').hidden = false;
    });
  }
  // déjà connecté, ou retour d'une connexion Google par redirection (pendant une action, on attend qu'elle se termine)
  window.addEventListener('a2g-user', function (e) { if (e.detail && !busy) done(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) gone = false; });

  function pwToggle(inp, btn) {
    var on = $(inp).type === 'password';
    $(inp).type = on ? 'text' : 'password';
    $(btn).textContent = on ? tr('au_hide', 'Hide') : tr('au_show', 'Show');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.ap-home'), function (b) { b.addEventListener('click', home); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') home(); });
  $('li-to-signup').addEventListener('click', function () { show('signup'); });
  $('su-to-login').addEventListener('click', function () { show('login'); });
  $('li-show').addEventListener('click', function () { pwToggle('li-pass', 'li-show'); });
  $('su-show').addEventListener('click', function () { pwToggle('su-pass', 'su-show'); });
  $('li-go').addEventListener('click', function () {
    var em = $('li-email').value.trim();
    if (!em || !$('li-pass').value) { $('li-err').textContent = tr('au_need'); return; }
    $('li-retry').hidden = true;
    auRun(function (A) { return A.signIn(em, $('li-pass').value); }, 'li-err', 'li-go');
  });
  $('li-retry').addEventListener('click', function () { $('li-retry').hidden = true; $('li-err').textContent = ''; $('li-pass').value = ''; $('li-email').focus(); });
  $('li-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('li-go').click(); });
  $('li-g').addEventListener('click', function () { auRun(function (A) { return A.google(); }, 'li-err', 'li-g'); });
  $('su-g').addEventListener('click', function () { auRun(function (A) { return A.google(); }, 'su-err', 'su-g'); });
  $('su-go').addEventListener('click', function () {
    var f = $('su-first').value.trim(), l = $('su-last').value.trim(), em = $('su-email').value.trim();
    if (!f) { $('su-err').textContent = tr('au_need_first'); $('su-first').focus(); return; }
    if (!em) { $('su-err').textContent = tr('au_need_email'); $('su-email').focus(); return; }
    auRun(function (A) { return A.signUp(em, $('su-pass').value, (f + ' ' + l).trim()); }, 'su-err', 'su-go');
  });
  $('su-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('su-go').click(); });
  $('li-reset').addEventListener('click', function () {
    var em = $('li-email').value.trim();
    if (!em) { $('li-err').textContent = tr('au_need_email_first'); $('li-email').focus(); return; }
    $('li-err').textContent = '';
    whenAuth(10000).then(function (A) { return A.reset(em); }).then(function () { $('li-err').textContent = tr('au_reset_sent'); }, function (e) { $('li-err').textContent = auErr(e); });
  });
  show(new URLSearchParams(location.search).get('view') === 'signup' ? 'signup' : 'login');
})();
