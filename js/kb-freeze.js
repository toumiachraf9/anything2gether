/* Clavier ouvert : la page garde sa mise en page, même si le navigateur réduit la hauteur. */
(function () {
  if (!matchMedia('(pointer: coarse)').matches) return;
  var home = document.getElementById('home');
  if (!home) return;
  var rules = null, base = null, frozen = false, saved = [];
  function collect(list, out) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.media && r.cssRules && /height|orientation/.test(r.media.mediaText)) out.push({ r: r, q: r.media.mediaText });
      if (r.cssRules) collect(r.cssRules, out);
    }
    return out;
  }
  function remember() {
    if (frozen) return;
    if (!rules) { rules = []; for (var i = 0; i < document.styleSheets.length; i++) { try { collect(document.styleSheets[i].cssRules, rules); } catch (e) {} } }
    rules.forEach(function (x) { x.on = matchMedia(x.q).matches; });
    base = { w: innerWidth, h: innerHeight };
    // valeurs calculées à partir de la hauteur de l'écran
    saved = [home].concat([].slice.call(home.querySelectorAll('.home-head, .home-head *, .home-wrap, .home-wrap > *, .home-bottom, .site-foot'))).map(function (el) {
      var s = getComputedStyle(el);
      return { el: el, v: ['margin-top', 'margin-bottom', 'padding-top', 'padding-bottom', 'row-gap', 'top', 'font-size', 'width', 'height'].map(function (p) {
        var keep = (p === 'width' || p === 'height') ? el.matches('img, svg, .logo, .anim-tip, .home-head [class*="logo"]') : true;
        return keep ? [p, s.getPropertyValue(p)] : null;
      }).filter(Boolean) };
    });
  }
  var undo = [];
  function freeze(on) {
    if (on === frozen) return;
    frozen = on;
    home.classList.toggle('kb-on', on);
    rules.forEach(function (x) { x.r.media.mediaText = on ? (x.on ? 'all' : 'not all') : x.q; });
    if (on) {
      saved.forEach(function (it) {
        it.v.forEach(function (p) {
          if (getComputedStyle(it.el).getPropertyValue(p[0]) === p[1]) return;
          undo.push([it.el, p[0], it.el.style.getPropertyValue(p[0]), it.el.style.getPropertyPriority(p[0])]);
          it.el.style.setProperty(p[0], p[1], 'important');
        });
      });
    } else {
      undo.forEach(function (u) { if (u[2]) u[0].style.setProperty(u[1], u[2], u[3]); else u[0].style.removeProperty(u[1]); });
      undo = [];
    }
  }
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && home.contains(a); }
  function check() {
    if (!home.getClientRects().length) { freeze(false); return; }
    var shrunk = base && innerWidth === base.w && innerHeight < base.h - 140;
    if (shrunk && (frozen || typing())) { freeze(true); if (typing()) document.activeElement.scrollIntoView({ block: 'nearest' }); }
    else { freeze(false); remember(); }
  }
  addEventListener('resize', check);
  home.addEventListener('focusin', function () { if (!frozen && base && innerHeight >= base.h - 140) remember(); });
  if (document.readyState === 'complete') remember(); else addEventListener('load', remember);
  setTimeout(function () { if (!typing()) remember(); }, 1500);
})();
