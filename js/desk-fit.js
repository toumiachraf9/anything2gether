/* Sur PC, l'accueil tient sur une seule page : on resserre les vides puis, si besoin, on réduit l'ensemble. */
(function () {
  var home = document.getElementById('home');
  if (!home) return;
  var desk = matchMedia('(min-width: 701px) and (orientation: landscape) and (pointer: fine)');
  function kids() {
    return [].filter.call(home.children, function (el) {
      var p = getComputedStyle(el).position;
      return el.getClientRects().length && p !== 'fixed' && p !== 'absolute';
    });
  }
  var t = 0;
  function fit() {
    [].forEach.call(home.children, function (el) { el.style.zoom = ''; });
    home.classList.remove('desk-tight');
    if (!desk.matches || home.hidden || !home.getClientRects().length) return;
    function need() {
      var list = kids(), top = 1e9, bottom = -1e9;
      list.forEach(function (el) { var r = el.getBoundingClientRect(); top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); });
      return bottom - top + 24;
    }
    if (need() <= innerHeight) return;
    home.classList.add('desk-tight');
    var z = 1;
    for (var i = 0; i < 4 && need() > innerHeight && z > .62; i++) {
      z = Math.max(.62, z * innerHeight / need() - .005);
      kids().forEach(function (el) { el.style.zoom = z; });
    }
  }
  function later() { clearTimeout(t); t = setTimeout(fit, 60); }
  addEventListener('resize', later);
  addEventListener('load', later);
  if (document.fonts) document.fonts.ready.then(later);
  new MutationObserver(later).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  var bottom = home.querySelector('.home-bottom');
  if (bottom) new MutationObserver(later).observe(bottom, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  later();
})();
