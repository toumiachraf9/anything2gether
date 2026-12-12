/* Service worker « lecture à la demande » : sert la vidéo en cours de réception par plages d'octets (HTTP 206).
   Les octets viennent de la page (disque local ou hôte en P2P) ; ce fichier ne met rien en cache. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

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

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  var i = u.pathname.indexOf('/a2g-stream/');
  if (i < 0) return;
  var sid = u.pathname.slice(i + 12).replace(/\.mp4$/, '');
  e.respondWith(serve(e.request, sid));
});
