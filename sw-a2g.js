/* Service worker :
   1) « lecture à la demande » : sert la vidéo en cours de réception par plages d'octets (HTTP 206) ; les octets viennent de la page.
   2) cache de l'interface (pages, scripts, images du site) pour un démarrage rapide et un site qui s'ouvre même avec un réseau faible.
      Pages HTML : réseau d'abord (toujours à jour), cache en secours. Autres fichiers du site : cache d'abord, mis à jour en arrière-plan.
      Les vidéos, les requêtes partielles et tout ce qui vient d'un autre site ne sont jamais mis en cache.
   Pour forcer un rechargement de tout le cache après une mise en ligne, changer CACHE ci-dessous. */
var CACHE = 'a2g-shell-v38';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('a2g-shell-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function ask(client, sid, a, b) {
  return new Promise(function (resolve) {
    var ch = new MessageChannel();
    ch.port1.onmessage = function (ev) { resolve(ev.data && ev.data.ok ? ev.data : null); };
    client.postMessage({ a2g: 'read', sid: sid, a: a, b: b }, [ch.port2]);
    setTimeout(function () { resolve(null); }, 45000);
  });
}

async function serve(req, sid) {
  var m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  var a = m && m[1] !== '' ? parseInt(m[1], 10) : 0;
  var b = m && m[2] !== '' ? parseInt(m[2], 10) + 1 : 0;           // 0 = « jusqu'à la fin » (la page limite la taille)
  var clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  var replies = await Promise.all(clients.map(function (c) { return ask(c, sid, a, b); }));
  var r = replies.find(function (x) { return x; });
  if (!r) return new Response('', { status: 404 });
  var len = r.data.byteLength;
  if (!len) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + r.size } });
  return new Response(r.data, {
    status: 206,
    headers: {
      'Content-Type': r.mime || 'video/mp4',
      'Content-Length': String(len),
      'Content-Range': 'bytes ' + r.start + '-' + (r.start + len - 1) + '/' + r.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store'
    }
  });
}

var STATIC_RE = /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|woff2?|webmanifest)$/i;
var NO_CACHE_RE = /(?:spotify-callback|sw-a2g)\./;

function putCache(req, res) {
  if (res && res.status === 200 && res.type === 'basic') { var c = res.clone(); caches.open(CACHE).then(function (ca) { ca.put(req, c); }).catch(function () {}); }
  return res;
}
function networkFirst(req) {
  return fetch(req).then(function (res) { return putCache(req, res); })
    .catch(function () { return caches.match(req).then(function (r) { return r || caches.match('app.html'); }); });
}
function cacheFirst(req) {
  return caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) { return putCache(req, res); }).catch(function () { return hit; });
    return hit || net;
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request, u = new URL(req.url);
  var i = u.pathname.indexOf('/a2g-stream/');
  if (i >= 0) { e.respondWith(serve(req, u.pathname.slice(i + 12).replace(/\.mp4$/, ''))); return; }
  if (req.method !== 'GET' || u.origin !== self.location.origin || req.headers.has('range')) return;
  if (NO_CACHE_RE.test(u.pathname)) return;
  if (req.mode === 'navigate' || /\.html$/i.test(u.pathname) || /\/$/.test(u.pathname)) e.respondWith(networkFirst(req));
  else if (STATIC_RE.test(u.pathname)) {
    // un script avec ?v=NN ne change jamais pour une même adresse (cache d'abord) ; sans numéro de version : réseau d'abord, pour ne jamais servir un vieux code
    var versioned = /(?:^|&)v=/.test(u.search.slice(1)) || /\/assets\//.test(u.pathname);
    e.respondWith(versioned ? cacheFirst(req) : networkFirst(req));
  }
});

/* ---------- notifications (amis, invitations) envoyées par le Worker « a2g-salles » ---------- */
var PUSH_TXT = {
  fr: { inv: 'vous invite dans sa salle', req: 'veut être votre ami' },
  en: { inv: 'invites you to their room', req: 'wants to be your friend' },
  ar: { inv: 'يدعوك إلى غرفته', req: 'يريد أن يكون صديقك' }
};
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  var t = PUSH_TXT[d.l] || PUSH_TXT.en, k = d.k === 'inv' ? 'inv' : 'req';
  e.waitUntil(self.registration.showNotification('anything2gether', {
    body: String(d.n || '?').slice(0, 20) + ' ' + t[k], tag: 'a2g-' + k + '-' + (d.f || ''), renotify: true,
    icon: 'assets/icon-512.png', vibrate: [150, 80, 150], data: { url: 'friends.html' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    var mine = list.filter(function (c) { return c.url.indexOf(self.registration.scope) === 0; });
    if (mine.length) return mine[0].focus();       // ne jamais recharger une page ouverte (on quitterait la salle)
    return self.clients.openWindow(url || 'app.html');
  }));
});
