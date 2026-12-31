/* Notifications : uniquement sur téléphone, dans l'application installée.
   - site ouvert en arrière-plan : affichées par le service worker (messages du chat, demandes d'ami, invitations) ;
   - site fermé : « push » envoyées par le Worker « a2g-salles » (demandes d'ami et invitations, comptes connectés). */
(function () {
  'use strict';
  var API = 'https://a2g-salles.toumiachraf9.workers.dev';
  var TXT = {
    fr: { open: 'Pour les notifications, ouvrez l’application installée.', on: '🔔 Activer les notifications', off: 'Désactiver les notifications', wait: 'Activation…', full: 'Notifications activées, même quand l’application est fermée.', local: 'Notifications activées tant que l’application reste ouverte.', denied: 'Notifications bloquées : autorisez-les dans les réglages du navigateur.', ios: 'Pour les notifications, installez l’application : Partager puis « Sur l’écran d’accueil ».', install: 'Pour les notifications, installez l’application : menu ⋮ du navigateur puis « Installer l’application ».', inv: 'vous invite dans sa salle', req: 'veut être votre ami' },
    en: { open: 'To get notifications, open the installed app.', on: '🔔 Turn on notifications', off: 'Turn off notifications', wait: 'Turning on…', full: 'Notifications are on, even when the app is closed.', local: 'Notifications are on while the app stays open.', denied: 'Notifications are blocked: allow them in your browser settings.', ios: 'To get notifications, install the app: Share, then “Add to Home Screen”.', install: 'To get notifications, install the app: browser menu ⋮, then “Install app”.', inv: 'invites you to their room', req: 'wants to be your friend' },
    ar: { open: 'لتصلك الإشعارات افتح التطبيق المثبّت.', on: '🔔 تفعيل الإشعارات', off: 'إيقاف الإشعارات', wait: 'جارٍ التفعيل…', full: 'الإشعارات مفعّلة حتى عندما يكون التطبيق مغلقًا.', local: 'الإشعارات مفعّلة ما دام التطبيق مفتوحًا.', denied: 'الإشعارات محظورة: اسمح بها من إعدادات المتصفح.', ios: 'لتصلك الإشعارات ثبّت التطبيق: «مشاركة» ثم «إضافة إلى الشاشة الرئيسية».', install: 'لتصلك الإشعارات ثبّت التطبيق: قائمة المتصفح ⋮ ثم «تثبيت التطبيق».', inv: 'يدعوك إلى غرفته', req: 'يريد أن يكون صديقك' }
  };
  var OFF = 'a2g-push-off', UID = 'a2g-push-uid';
  var full = false, working = false, uid = '';
  function lang() { var l = (document.documentElement.lang || 'en').slice(0, 2); return TXT[l] ? l : 'en'; }
  function T(k) { return TXT[lang()][k]; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  // uniquement sur téléphone (ou tablette), et uniquement dans l'application installée
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var phone = ios || /Android/.test(navigator.userAgent);
  var app = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var has = phone && app && 'Notification' in window && 'serviceWorker' in navigator && window.isSecureContext;
  function enabled() { return has && Notification.permission === 'granted' && !get(OFF); }
  function changed() { window.dispatchEvent(new Event('a2g-push')); }
  function reg() { return navigator.serviceWorker.register('sw-a2g.js').then(function () { return navigator.serviceWorker.ready; }); }

  function post(path, body) {
    return Promise.resolve(window.a2gToken ? window.a2gToken() : '').then(function (t) {
      if (!t) throw new Error('not-signed-in');
      return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(body) });
    }).then(function (r) { if (!r.ok) throw new Error('push-' + r.status); return r; });
  }
  function bytes(b64) { var s = atob(b64.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, function (c) { return c.charCodeAt(0); }); }
  // abonne cet appareil au compte connecté (nécessaire pour les notifications site fermé)
  function subscribe() {
    if (!enabled() || !uid || !window.PushManager) return Promise.resolve();
    var mine = uid;
    return Promise.all([reg(), fetch(API + '/push/key').then(function (r) { if (!r.ok) throw new Error('key'); return r.json(); })]).then(function (x) {
      return x[0].pushManager.getSubscription().then(function (s) {
        return s || x[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(x[1].key) });
      });
    }).then(function (s) { return post('/push/sub', { sub: s.toJSON(), lang: lang() }); })
      .then(function () { full = true; set(UID, mine); changed(); })
      .catch(function (e) { full = false; console.warn('[notifications]', e && e.message || e); changed(); });
  }
  function unsubscribe() {
    full = false; set(UID, '');
    if (!('serviceWorker' in navigator)) return Promise.resolve();
    return navigator.serviceWorker.getRegistration().then(function (r) { return r && r.pushManager && r.pushManager.getSubscription(); })
      .then(function (s) { return s && s.unsubscribe(); }).catch(function () {});
  }

  function show(title, body, tag, url) {
    if (!enabled()) return;
    reg().then(function (r) { return r.showNotification(title, { body: body, tag: tag, icon: 'assets/icon-512.png', data: { url: url || '' } }); }).catch(function () {});
  }

  function toggle() {
    if (enabled()) { set(OFF, '1'); unsubscribe().then(changed); changed(); return; }
    working = true; changed();
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p !== 'granted') return;
      set(OFF, ''); return reg().then(subscribe);
    }).catch(function () {}).then(function () { working = false; changed(); });
  }

  // bouton + phrase d'état, utilisé par la page Amis, la cloche et le menu ☰
  function row() {
    var box = document.createElement('div'); box.className = 'a2g-push'; box.style.cssText = 'display:grid;gap:6px';
    function note(k) { var p = document.createElement('p'); p.textContent = T(k); p.style.cssText = 'margin:0;font-size:12.5px;opacity:.75'; box.appendChild(p); }
    if (!phone) return null;
    if (!app) { note(ios ? 'ios' : window.a2gInstalled && window.a2gInstalled() ? 'open' : 'install'); return box; }
    if (!has) return null;
    if (Notification.permission === 'denied') { note('denied'); return box; }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small';
    b.textContent = T(working ? 'wait' : enabled() ? 'off' : 'on'); b.disabled = working;
    b.addEventListener('click', toggle); box.appendChild(b);
    if (enabled() && !working) note(full ? 'full' : 'local');
    return box;
  }

  function onUser(u) {
    var next = u ? u.uid : '';
    if (next === uid && next) return;
    uid = next;
    if (!next) { if (get(UID)) unsubscribe().then(changed); return; }     // déconnexion : cet appareil ne reçoit plus rien
    subscribe();
  }
  window.addEventListener('a2g-user', function (e) { onUser(e.detail); });
  if (window.__a2gUser) onUser(window.__a2gUser);

  window.a2gPush = {
    row: row,
    show: show,
    local: function (kind, name, from) { if (!full) show('anything2gether', name + ' ' + T(kind), 'a2g-' + kind + '-' + from, 'friends.html'); },
    send: function (kind, to) { post('/push/send', { kind: kind, to: to }).catch(function (e) { console.warn('[notifications]', e.message); }); }
  };
})();
