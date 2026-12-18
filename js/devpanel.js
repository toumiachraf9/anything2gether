/* Panneau développeur : statistiques WebRTC, plages, fichier et journal.
 * Ouvrir : ?dev=1 dans l'adresse, ou Ctrl+Shift+D. Lecture seule, rien n'est envoyé aux autres. */
(function () {
  'use strict';
  var DBG = window.__a2gDbg = window.__a2gDbg || { log: [], rg: { ok: 0, fail: 0, ms: 0, bytes: 0, last: [], hedges: 0, wasted: 0 } };

  /* ---- journal : copie des erreurs, avertissements et messages [a2g] / [codec] / [diffusion] ---- */
  function push(level, args) {
    var parts = [];
    for (var i = 0; i < args.length; i++) {
      var a = args[i], s;
      if (typeof a === 'string') s = a;
      else if (a && a.message) s = a.message;
      else { try { s = JSON.stringify(a); } catch (e) { s = String(a); } }
      parts.push(s);
    }
    DBG.log.push({ t: Date.now(), l: level, m: parts.join(' ').slice(0, 300) });
    if (DBG.log.length > 200) DBG.log.shift();
  }
  ['error', 'warn', 'info'].forEach(function (lvl) {
    var orig = console[lvl];
    console[lvl] = function () { push(lvl, arguments); return orig.apply(console, arguments); };
  });
  window.addEventListener('error', function (e) { push('error', ['Erreur JS : ' + e.message]); });
  window.addEventListener('unhandledrejection', function (e) {
    push('error', ['Promesse rejetée : ' + ((e.reason && e.reason.message) || e.reason)]);
  });
  DBG.rangeOk = function (ms, bytes) {
    var r = DBG.rg; r.ok++; r.ms += ms; r.bytes += bytes; r.last.push(ms); if (r.last.length > 10) r.last.shift();
  };
  DBG.rangeFail = function (msg) { DBG.rg.fail++; push('warn', ['Plage échouée : ' + msg]); };

  /* ---- statistiques ---- */
  var CODEC = { 'video/h264': 'H.264', 'video/vp8': 'VP8', 'video/vp9': 'VP9', 'video/av1': 'AV1', 'video/h265': 'H.265' };
  var prev = new WeakMap();

  function pcStats(pc) {
    return pc.getStats().then(function (rep) {
      var byId = {}, o = { codec: null, fps: null, res: null, limit: null, rtt: null, lost: null, path: null, dtls: null, sent: 0, recv: 0 };
      rep.forEach(function (s) { byId[s.id] = s; });
      rep.forEach(function (s) {
        if (s.type === 'outbound-rtp' && s.kind === 'video') {
          o.fps = s.framesPerSecond;
          o.res = s.frameWidth ? s.frameWidth + '×' + s.frameHeight : null;
          o.limit = s.qualityLimitationReason;
          var cd = s.codecId && byId[s.codecId];
          if (cd) o.codec = CODEC[cd.mimeType.toLowerCase()] || cd.mimeType;
        }
        if (s.type === 'remote-inbound-rtp' && s.kind === 'video') { o.rtt = s.roundTripTime; o.lost = s.packetsLost; }
        if (s.type === 'transport') {
          o.dtls = s.dtlsState; o.sent += s.bytesSent || 0; o.recv += s.bytesReceived || 0;
          var pr = s.selectedCandidatePairId && byId[s.selectedCandidatePairId];
          if (pr) {
            var l = byId[pr.localCandidateId], r = byId[pr.remoteCandidateId];
            // relay = passe par le serveur TURN ; host / srflx / prflx = direct
            o.path = (l ? l.candidateType : '?') + ' ↔ ' + (r ? r.candidateType : '?');
            if (o.rtt == null) o.rtt = pr.currentRoundTripTime;
          }
        }
      });
      return o;
    });
  }

  function collect() {
    var st = window.__a2gState ? window.__a2gState() : null;
    if (!st) return Promise.resolve(null);
    var vid = st.vid || [], rangeP = st.rangePcs || [];
    var pcs = (window.__a2gPCs || []).filter(function (pc) { return pc.connectionState !== 'closed'; });
    function label(pc) {
      var vi = vid.indexOf(pc); if (vi >= 0) return 'Vidéo ' + (vi + 1);
      var ri = rangeP.indexOf(pc); if (ri >= 0) return 'Plage ' + (ri + 1);
      return 'Données';
    }
    return Promise.all(pcs.map(function (pc) {
      return pcStats(pc).then(function (o) {
        var now = Date.now(), p = prev.get(pc), up = null, down = null;
        if (p && now > p.t) {
          var dt = (now - p.t) / 1000;
          up = Math.max(0, (o.sent - p.s) / dt); down = Math.max(0, (o.recv - p.r) / dt);
        }
        prev.set(pc, { t: now, s: o.sent, r: o.recv });
        o.up = up; o.down = down; o.label = label(pc); o.vid = vid.indexOf(pc) >= 0; o.pc = pc;
        o.state = pc.connectionState; o.ice = pc.iceConnectionState;
        return o;
      }, function () { return null; });
    })).then(function (list) {
      var links = list.filter(Boolean), byPc = new Map(), tu = 0, td = 0;
      links.forEach(function (o) { byPc.set(o.pc, o); tu += o.up || 0; td += o.down || 0; });
      return { st: st, links: links, byPc: byPc, totUp: tu, totDown: td };
    });
  }

  /* ---- affichage ---- */
  var panel = null, body = null, hidden = true;
  function esc(s) {
    return String(s == null ? '—' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function mb(b) { return ((b || 0) / 1048576).toFixed(1) + ' Mo'; }
  function kb(b) { return b == null || isNaN(b) ? '—' : b >= 1048576 ? (b / 1048576).toFixed(2) + ' Mo/s' : (b / 1024).toFixed(0) + ' Ko/s'; }
  function row(k, v) { return '<div class="dp-r"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>'; }
  function head(t) { return '<div class="dp-h">' + esc(t) + '</div>'; }

  function render(d) {
    if (!d) { body.innerHTML = '<div class="dp-n">Pas encore de données (pas de salle ouverte)</div>'; return; }
    var st = d.st, h = '';
    h += head('Session');
    h += row('Rôle', st.isHost ? 'Hôte' : 'Ami') + row('Salle', st.roomId || '—') + row('Mode', st.mode);
    h += row('Débit total ↑ / ↓', kb(d.totUp) + ' / ' + kb(d.totDown));
    h += row('Fichier local', st.localFile ? st.localFile.name + ' (' + Math.round(st.localFile.size / 1048576) + ' Mo)' : '—');
    if (st.isHost) {
      h += head('Diffusion (hôte)');
      h += row('Diffusion active', st.bc ? 'oui' : 'non') + row('Partage d’écran', st.screen ? 'oui' : 'non');
      h += row('Codec demandé', st.myCodec) + row('Qualité demandée', st.myQ);
      (st.peers || []).forEach(function (p) {
        var mine = [p.dataPc, p.vidPc].map(function (pc) { return pc && d.byPc.get(pc); }).filter(Boolean);
        var up = mine.reduce(function (a, o) { return a + (o.up || 0); }, 0), down = mine.reduce(function (a, o) { return a + (o.down || 0); }, 0);
        var g = (window.__a2gDbgIn || {})[p.id], age = g ? Math.round((Date.now() - g.at) / 1000) : null;
        h += '<div class="dp-c">Ami ' + esc(p.name || String(p.id).slice(0, 6)) + ' · qualité ' + esc(p.q || '—') + (p.dead ? ' · fermé' : '') + '</div>';
        h += row('Envoyé par moi', kb(up)) + row('Reçu de l’ami (mesuré ici)', kb(down));
        h += row('Reçu réellement par l’ami', g ? kb(g.v.down) + (age > 5 ? ' (ancien : ' + age + ' s)' : '') : 'pas de rapport');
        h += row('Envoyé par l’ami', g ? kb(g.v.up) : '—');
        h += row('Secours / surplus (ami)', g && g.v.hedge != null ? g.v.hedge + ' requêtes · ' + mb(g.v.wasted) + ' en double sur ' + mb(g.v.range) : 'pas de rapport');
      });
    }
    if (st.range) {
      var r = st.range, ms = DBG.rg.ok ? Math.round(DBG.rg.ms / DBG.rg.ok) : null;
      h += head('Plages (récupération de la vidéo)');
      h += row('Connexions ouvertes', r.open + ' / ' + r.configured) + row('Requêtes en cours', r.pending);
      h += row('Blocs en cache', r.cached) + row('Réussies / échouées', DBG.rg.ok + ' / ' + DBG.rg.fail);
      h += row('Temps moyen', ms == null ? '—' : ms + ' ms') + row('Total reçu', (DBG.rg.bytes / 1048576).toFixed(1) + ' Mo');
      h += row('10 dernières (ms)', DBG.rg.last.join(', ') || '—');
      h += row('Requêtes de secours', DBG.rg.hedges + ' · surplus ' + mb(DBG.rg.wasted));
    }
    if (st.rx || st.send) {
      h += head('Fichier');
      if (st.send) h += row('Envoi', Math.round(st.send.pct) + ' %');
      if (st.rx) h += row('Réception', (st.rx.size ? Math.round(100 * st.rx.got / st.rx.size) : '—') + ' % · ' + st.rx.name);
    }
    h += head('Liaisons WebRTC');
    if (!d.links.length) h += '<div class="dp-n">Aucune connexion active</div>';
    d.links.forEach(function (o) {
      h += '<div class="dp-c">' + esc(o.label) + ' · ' + esc(o.state) + ' · ICE ' + esc(o.ice) + ' · DTLS ' + esc(o.dtls) + '</div>';
      h += row('Chemin', o.path) + row('Débit ↑ / ↓', kb(o.up) + ' / ' + kb(o.down));
      h += row('RTT', o.rtt == null ? '—' : Math.round(o.rtt * 1000) + ' ms') + row('Paquets perdus', o.lost);
      if (o.vid) {
        h += row('Codec / image', (o.codec || '—') + ' · ' + (o.res || '—') + ' · ' + (o.fps != null ? Math.round(o.fps) + ' i/s' : '—'));
        h += row('Limite de qualité', o.limit || 'aucune');
      }
    });
    h += head('Journal (' + Math.min(DBG.log.length, 30) + ' derniers)');
    DBG.log.slice(-30).reverse().forEach(function (e) {
      var t = new Date(e.t).toTimeString().slice(0, 8);
      h += '<div class="dp-l ' + e.l + '">' + t + ' ' + esc(e.m) + '</div>';
    });
    body.innerHTML = h;
  }

  var latest = null, n = 0, autoDone = false;
  // boucle chaque seconde : mesure, rapport de débit envoyé par l'ami toutes les 2 s, affichage si le panneau est ouvert
  function loop() {
    collect().then(function (d) {
      n++;
      if (d && !d.st.isHost && d.st.peers.length && n % 2 === 0 && window.__a2gSend) window.__a2gSend({ up: d.totUp, down: d.totDown, hedge: DBG.rg.hedges, wasted: DBG.rg.wasted, range: DBG.rg.bytes });
      if (!d) return;
      latest = d;
      // panneau réservé à l'hôte : chez l'ami, bouton et panneau sont cachés (le rapport de débit reste envoyé)
      var host = d.st.isHost, ob = document.getElementById('dev-open');
      if (ob) ob.hidden = !(host && wantOpen);
      if (!host) { if (!hidden) toggle(false); return; }
      if (wantOpen && !autoDone) { autoDone = true; toggle(true); }
      if (!hidden) { var top = body.scrollTop; render(d); body.scrollTop = top; }
    });
  }

  function copyReport() {
    var flash = function (t) { var b = panel.querySelector('[data-a="copy"]'); b.textContent = t; setTimeout(function () { b.textContent = 'Copier le rapport'; }, 1500); };
    collect().then(function (d) {
      var rep = {
        quand: new Date().toISOString(), navigateur: navigator.userAgent,
        session: d ? { role: d.st.isHost ? 'hôte' : 'ami', mode: d.st.mode, codec: d.st.myCodec, qualite: d.st.myQ, plages: d.st.range } : null,
        liaisons: d ? d.links.map(function (o) { var c = Object.assign({}, o); delete c.pc; return c; }) : [], plages_stats: DBG.rg, journal: DBG.log.slice(-100)
      };
      var txt = JSON.stringify(rep, null, 2);
      if (!navigator.clipboard) { flash('Non disponible'); return; }
      navigator.clipboard.writeText(txt).then(function () { flash('Copié ✓'); }, function () { flash('Échec de la copie'); });
    });
  }

  function build() {
    var css = document.createElement('style');
    css.textContent =
      '#dev-panel{position:fixed;right:10px;bottom:10px;width:min(400px,calc(100vw - 20px));max-height:62vh;display:flex;flex-direction:column;' +
      'background:rgba(10,10,16,.94);color:#d8d8e4;border:1px solid #3a3a52;border-radius:10px;font:11px/1.45 ui-monospace,Menlo,Consolas,monospace;z-index:99999;box-shadow:0 8px 30px rgba(0,0,0,.5)}' +
      '#dev-panel[hidden]{display:none}' +
      '#dev-panel .dp-bar{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-bottom:1px solid #2a2a3c}' +
      '#dev-panel button{font:inherit;background:#1e1e2e;color:inherit;border:1px solid #3a3a52;border-radius:6px;padding:2px 8px;cursor:pointer;margin-left:4px}' +
      '#dev-panel .dp-body{overflow:auto;padding:6px 10px}' +
      '#dev-panel .dp-h{margin:8px 0 2px;color:#8fb4ff;text-transform:uppercase;letter-spacing:.5px;font-size:10px}' +
      '#dev-panel .dp-r{display:flex;justify-content:space-between;gap:10px}' +
      '#dev-panel .dp-r span{opacity:.7}' +
      '#dev-panel .dp-r b{font-weight:600;text-align:right;word-break:break-all}' +
      '#dev-panel .dp-c{margin-top:6px;color:#fff;font-weight:600}' +
      '#dev-panel .dp-n{opacity:.6}' +
      '#dev-panel .dp-l{white-space:pre-wrap;word-break:break-word;opacity:.85}' +
      '#dev-panel .dp-l.warn{color:#ffd166}' +
      '#dev-panel .dp-l.error{color:#ff8a8a}' +
      '#dev-open{position:fixed;left:10px;bottom:10px;z-index:99998;font:600 11px ui-monospace,Menlo,Consolas,monospace;background:#1e1e2e;color:#d8d8e4;border:1px solid #3a3a52;border-radius:8px;padding:4px 10px;cursor:pointer;opacity:.75}' +
      '#dev-open:hover,#dev-open[aria-pressed="true"]{opacity:1;border-color:#8fb4ff}';
    document.head.appendChild(css);
    panel = document.createElement('div');
    panel.id = 'dev-panel'; panel.hidden = true;
    panel.innerHTML = '<div class="dp-bar"><b>Développeur</b><span><button type="button" data-a="copy">Copier le rapport</button><button type="button" data-a="close">×</button></span></div><div class="dp-body"></div>';
    document.body.appendChild(panel);
    var btn = document.createElement('button');
    btn.id = 'dev-open'; btn.type = 'button'; btn.textContent = 'Dev';
    btn.title = 'Panneau développeur (Ctrl+Shift+D)'; btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () { toggle(hidden); });
    document.body.appendChild(btn);
    body = panel.querySelector('.dp-body');
    panel.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'close') toggle(false);
      if (a === 'copy') copyReport();
    });
  }

  function toggle(on) {
    if (!panel) build();
    hidden = !on;
    panel.hidden = hidden;
    var ob = document.getElementById('dev-open');
    if (ob) ob.setAttribute('aria-pressed', hidden ? 'false' : 'true');
    if (!hidden && latest) render(latest);
    if (!hidden) loop();
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) { e.preventDefault(); toggle(hidden); }
  });
  function ready(f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }
  var wantOpen = /[?&]dev=1(&|$)/.test(location.search);
  ready(function () { build(); document.getElementById('dev-open').hidden = true; setInterval(loop, 1000); });
})();
