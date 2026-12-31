/* Fond du thème (ambiance ou image) pour les pages sans la fenêtre « Thème » : la page profil. */
(function () {
  var SETS = { classic: ['amb-1.jpg', 'amb-2.jpg', 'amb-3.jpg'] };
  ['space', 'nature', 'ocean'].forEach(function (n) { SETS[n] = [1, 2, 3].map(function (i) { return n + '-' + i + '.webp'; }); });
  var timer = null;
  function hex(s) { return typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s); }
  function num(v, a, b, d) { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }
  function apply() {
    var t = null, wp = null;
    try { t = JSON.parse(localStorage.getItem('samaraf-theme') || 'null'); wp = localStorage.getItem('samaraf-wp'); } catch (e) {}
    if (!wp || wp.indexOf('data:image/') !== 0) wp = null;
    t = t || { c: ['#0b0d11', '#1c1f26', '#2a2e38'], a: 170, ac: '#f4f5f7', d: 20, p: 50, amb: true, ambSet: 'ocean' };
    var r = document.documentElement.style;
    if (Array.isArray(t.c) && t.c.length >= 3 && t.c.slice(0, 3).every(hex)) {
      if (window.a2gSkin) window.a2gSkin(t.c.slice(0, 3));
      t.c.slice(0, 3).forEach(function (c, i) { r.setProperty('--tc' + i, c); });
      r.setProperty('--bg-grad', 'linear-gradient(' + num(t.a, 0, 360, 170) + 'deg,' + t.c.slice(0, 3).join(',') + ')');
      var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t.c[0]);
    }
    if (hex(t.ac)) {
      var n = parseInt(t.ac.slice(1), 16), lum = 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255);
      r.setProperty('--accent', t.ac); r.setProperty('--accent-ink', lum > 150 ? '#0b1020' : '#ffffff');
    }
    r.setProperty('--pa', String(num(t.p, 40, 100, 50) / 100));
    r.setProperty('--dim', String(num(t.d, 0, 85, 20) / 100));
    var bg = document.getElementById('bg'); if (!bg) return;
    var amb = typeof t.amb === 'boolean' ? t.amb : !wp;
    var w = bg.querySelector('.wp');
    w.style.backgroundImage = wp && !amb ? 'url("' + wp + '")' : 'none';
    w.style.backgroundSize = t.fit === 'stretch' ? '100% 100%' : 'cover';
    var box = bg.querySelector('.amb');
    if (box) box.remove();
    clearInterval(timer);
    if (!amb) return;
    var name = Object.prototype.hasOwnProperty.call(SETS, t.ambSet) ? t.ambSet : 'classic';
    var pos = window.a2gAmbPos(SETS[name].length);
    box = document.createElement('div'); box.className = 'amb on' + (name !== 'classic' ? ' color' : '');
    SETS[name].forEach(function (u, i) {
      var s = document.createElement('div'); s.className = 'amb-s' + (i === pos ? ' vis' : '');
      s.style.backgroundImage = 'url("assets/ambiance/' + u + '")'; box.appendChild(s);
    });
    bg.insertBefore(box, bg.querySelector('.dim'));
    window.a2gAmbResume(box);
    timer = setInterval(function () {
      if (document.hidden) return;
      var p = window.a2gAmbPos(box.children.length); if (p === pos) return; pos = p;
      Array.prototype.forEach.call(box.children, function (s, i) { s.classList.toggle('vis', i === pos); });
    }, 1000);
  }
  apply();
  window.addEventListener('storage', function (e) { if (e.key === 'samaraf-theme' || e.key === 'samaraf-wp') apply(); });
  window.addEventListener('a2g-theme-bg', apply);
  window.addEventListener('a2g-user', function () { setTimeout(apply, 0); });
})();
