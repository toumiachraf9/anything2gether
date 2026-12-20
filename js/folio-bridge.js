/* Lecture : relie folio.html (chargé seulement au premier clic) à la connexion du salon. */
(function () {
  var box = null, frame = null, loaded = false, ready = false, queue = [], parts = {}, chain = Promise.resolve(), xid = 0, banner = null, bannerTimer = 0;
  var R = function () { return window.a2gRoom; };
  var SITE = location.protocol === 'file:' ? '*' : location.origin;   // ouvert depuis un dossier : pas d'origine utilisable
  var BIG = 3;                                                          // la barre de transfert n'apparaît qu'à partir de 3 morceaux (≈ 190 Ko)
  function tr(k, fb) { return R().tr ? R().tr(k, fb) : fb; }
  function reading(on) { var l = document.getElementById('layout'); if (l) l.classList.toggle('reading', !!on); }   // le volet gagne de la place pendant la lecture
  /* plein écran du volet : plein écran du navigateur si possible, sinon plein écran « pseudo » (CSS), qui marche partout (iPhone compris) */
  var fsOn = false, fsReal = false;
  function setFull(on) {
    if (!box) return; on = !!on; if (on === fsOn) return; fsOn = on;
    box.classList.toggle('full', on);
    var fe = document.fullscreenElement || document.webkitFullscreenElement;
    if (on) {
      var rq = box.requestFullscreen || box.webkitRequestFullscreen;
      if (rq) { try { fsReal = true; var pr = rq.call(box); if (pr && pr.catch) pr.catch(function () { fsReal = false; }); } catch (e) { fsReal = false; } }
    } else if (fe === box) { fsReal = false; try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
    post({ k: 'full', on: on });
  }
  function onFsChange() { var fe = document.fullscreenElement || document.webkitFullscreenElement; if (fsOn && fsReal && fe !== box) setFull(false); }   // Échap
  document.addEventListener('fullscreenchange', onFsChange); document.addEventListener('webkitfullscreenchange', onFsChange);
  function post(m) { if (frame && frame.contentWindow) frame.contentWindow.postMessage({ folio: m }, SITE); }
  function targets(to) { return R().conns().filter(function (c) { return to ? c.peer === to : true; }); }
  function send(msg, to) { targets(to).forEach(function (c) { try { c.send(msg); } catch (e) {} }); }
  function mb(b) { return (b / 1048576).toFixed(1); }
  /* barre de transfert dans le lecteur */
  function xfer(dir, got, total, done) {
    if (!loaded) return;
    if (done) { post({ k: 'xfer', done: true }); return; }
    post({ k: 'xfer', label: tr(dir === 'down' ? 'xf_down' : 'xf_up', dir === 'down' ? 'Receiving the document' : 'Sending the document'),
      pct: total ? got / total * 100 : 0, text: Math.floor(total ? got / total * 100 : 0) + ' % \u00b7 ' + mb(got) + ' / ' + mb(total) + ' ' + tr('xf_mb', 'MB') });
  }
  /* les fichiers passent par petits morceaux pour ne pas couper la connexion du salon */
  function sendBig(m, holder, to) {
    var bytes = new Uint8Array(holder.bytes), size = 65536, n = Math.ceil(bytes.length / size) || 1, id = Date.now() + '-' + (++xid);
    delete holder.bytes;
    chain = chain.then(async function () {
      for (var i = 0; i < n; i++) {
        var c = targets(to)[0]; if (!c) { xfer('up', 0, 0, true); return; }
        while (c.open && c.dataChannel && c.dataChannel.bufferedAmount > 1048576) await new Promise(function (r) { setTimeout(r, 30); });
        send({ t: 'folio', m: { k: 'part', xid: id, i: i, n: n, size: bytes.length, buf: bytes.slice(i * size, (i + 1) * size), head: i === 0 ? m : null } }, to);
        if (n >= BIG) xfer('up', Math.min(bytes.length, (i + 1) * size), bytes.length);
      }
      if (n >= BIG) xfer('up', 0, 0, true);
    }).catch(function () {});
  }
  /* ----- panneau ----- */
  function build() {
    box = document.createElement('div'); box.className = 'folio-box'; box.hidden = true;
    box.innerHTML = '<button class="folio-x" type="button" title="' + tr('read_close', 'Close') + '" aria-label="' + tr('read_close', 'Close') + '">\u2715</button>' +
      '<div class="folio-wait"><div class="spin"></div></div><iframe title="' + R().label() + '" src="folio.html?embed=1" allow="fullscreen; clipboard-write; autoplay"></iframe>';
    box.querySelector('.folio-x').onclick = function () { api.close(); };
    frame = box.querySelector('iframe');
    frame.addEventListener('load', function () { loaded = true; });
    setTimeout(function () { var w = box && box.querySelector('.folio-wait'); if (w) w.hidden = true; }, 20000);
    (document.getElementById('stage') || document.body).appendChild(box);   // la lecture occupe le volet de la salle, le chat reste visible
  }
  function show() {
    if (!box) build();
    if (R().closeGames) R().closeGames();
    var was = box.hidden; box.hidden = false; reading(true);
    if (was) post({ k: 'show' });
    clearInvite();
  }
  /* ----- invitation ----- */
  function badge(on) { var t = document.getElementById('src-read'); if (t) t.classList.toggle('folio-pending', !!on); }
  function clearInvite() { clearTimeout(bannerTimer); if (banner) { banner.remove(); banner = null; } badge(false); }
  function invite(name) {
    if (box && !box.hidden) return;                     // déjà dans la lecture
    clearInvite();
    banner = document.createElement('div'); banner.className = 'folio-invite'; banner.setAttribute('role', 'alert');
    var t = document.createElement('span'); t.textContent = tr('read_invite', '{n} invites you to read together').replace('{n}', name || '…');
    var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn small primary'; ok.textContent = tr('read_join', 'Join');
    var no = document.createElement('button'); no.type = 'button'; no.className = 'btn small'; no.textContent = tr('read_later', 'Later');
    ok.onclick = function () { show(); };
    no.onclick = function () { if (banner) { banner.remove(); banner = null; } clearTimeout(bannerTimer); };   // la tuile garde sa pastille
    banner.append(t, ok, no); document.body.appendChild(banner); badge(true);
    bannerTimer = setTimeout(function () { if (banner) { banner.remove(); banner = null; } }, 90000);
  }
  function deliver(m) { if (ready || m.k === 'res') post(m); else queue.push(m); }
  window.addEventListener('message', function (e) {
    if (!frame || e.source !== frame.contentWindow || (SITE !== '*' && e.origin !== SITE) || !e.data || !e.data.folio) return;
    var m = e.data.folio, host = R().isHost();
    if (m.k === 'hello') post({ k: 'init', host: host });
    else if (m.k === 'ready') { ready = true; box.querySelector('.folio-wait').hidden = true; queue.splice(0).forEach(post); if (box.hidden) post({ k: 'hide' }); }
    else if (m.k === 'full') setFull(m.on);
    else if (m.k === 'req') { if (m.args && m.args.bytes) sendBig(m, m.args, null); else send({ t: 'folio', m: m }); }
    else if (m.k === 'res') { var to = m.to; delete m.to; if (m.v && m.v.bytes) sendBig(m, m.v, to); else send({ t: 'folio', m: m }, to); }
    else send({ t: 'folio', m: m });
  });
  function receive(m, c) {
    var host = R().isHost();
    if (host && !c.cid) return;                       // seulement les personnes entrées avec le bon code
    if (m.k === 'part') {
      var key = c.peer + m.xid, p = parts[key] || (parts[key] = { got: 0, bytes: 0, list: [], head: null });
      p.list[m.i] = new Uint8Array(m.buf); p.got++; p.bytes += p.list[m.i].length; if (m.head) p.head = m.head;
      if (m.n >= BIG) xfer('down', p.bytes, m.size);
      if (p.got < m.n) return;
      delete parts[key];
      if (m.n >= BIG) xfer('down', 0, 0, true);
      var len = p.list.reduce(function (s, a) { return s + a.length; }, 0), all = new Uint8Array(len), at = 0;
      p.list.forEach(function (a) { all.set(a, at); at += a.length; });
      m = p.head; (m.k === 'req' ? m.args : m.v).bytes = all;
    }
    if (m.k === 'invite') { invite(m.name); if (host) R().conns().forEach(function (o) { if (o !== c) o.send({ t: 'folio', m: m }); }); return; }
    if (m.k === 'req') { if (!host) return; if (!box) build(); m.from = c.peer; deliver(m); return; }   // le moteur se prépare en arrière-plan, sans s'afficher
    if (m.k === 'mark' || m.k === 'markreq') {          // marque-page partagé : relayé par l'hôte, remis au lecteur
      if (host && m.k === 'mark') R().conns().forEach(function (o) { if (o !== c) o.send({ t: 'folio', m: m }); });
      if (ready) post(m); return;
    }
    if (m.k === 'poke' || m.k === 'scroll') {
      if (host && m.k === 'scroll') R().conns().forEach(function (o) { if (o !== c) o.send({ t: 'folio', m: m }); });
      if (ready) post(m); return;
    }
    if (m.k === 'res' && !host) post(m);
  }
  var api = window.a2gFolio = {
    receive: receive,
    isOpen: function () { return !!(box && !box.hidden); },
    close: function () { if (!box || box.hidden) return; setFull(false); box.hidden = true; reading(false); post({ k: 'hide' }); },
    open: function () { show(); send({ t: 'folio', m: { k: 'invite', name: R().me ? R().me() : '' } }); },
    joined: function (c) { if (box && !box.hidden) { try { c.send({ t: 'folio', m: { k: 'invite', name: R().me ? R().me() : '' } }); } catch (e) {} } },
    reset: function () { clearInvite(); reading(false); fsOn = fsReal = false; if (box) box.remove(); box = frame = null; loaded = ready = false; queue = []; parts = {}; }
  };
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#src-read')) window.a2gFolio.open(); });
  var css = document.createElement('style');
  css.textContent = '.folio-box{position:absolute;inset:0;z-index:6;background:var(--bg,#17100c);color:var(--fg,#eee);overflow:hidden}.folio-box[hidden]{display:none}' +
    '.folio-box iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.folio-x{position:absolute;top:8px;right:8px;z-index:7;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(37,26,19,.92);color:#f3e3c6;font-size:15px;line-height:1;display:grid;place-items:center;cursor:pointer;padding:0}.folio-x:hover{background:rgba(70,48,32,.95)}' +
    '.folio-box.full{position:fixed;inset:0;z-index:200}@media(max-width:860px) and (orientation:portrait){.layout.reading:not([data-chat="2"]):not([data-chat="3"]){--chath:24%}}' +
    '.folio-wait{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:1}.folio-wait[hidden]{display:none}' +
    '.folio-wait .spin{width:42px;height:42px;border-radius:50%;border:4px solid rgba(200,160,100,.25);border-top-color:#d9b26f;animation:folio-spin .8s linear infinite}@keyframes folio-spin{to{transform:rotate(360deg)}}' +
    '.folio-invite{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:80;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:92vw;padding:10px 14px;border-radius:12px;background:var(--panel,#241a14);color:var(--fg,#f1e3cf);border:1px solid rgba(217,178,111,.45);box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:14px}' +
    '#src-read{position:relative}#src-read.folio-pending::after{content:"";position:absolute;top:2px;right:6px;width:12px;height:12px;border-radius:50%;background:#e8b04a;box-shadow:0 0 0 3px rgba(232,176,74,.3);animation:folio-spin-pulse 1.2s ease-in-out infinite}@keyframes folio-spin-pulse{50%{transform:scale(1.25)}}';
  document.head.appendChild(css);
})();
