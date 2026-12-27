/* Transitions du volet : changement d'onglet, d'étape, et glissement de la couleur des onglets. */
(function () {
  var cards = document.getElementById('cards');
  // à chaque appui : léger enfoncement et fine lueur bleue
  if (document.body.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('#home #cards button, #hist button, #home-retry');
      if (!b || b.classList.contains('choose-back')) return;   // lien Retour : simple fondu (CSS)
      b.animate([{ scale: 1 }, { scale: .96, offset: .4 }, { scale: 1 }], { duration: 220, easing: 'ease-out' });
      b.animate([{ boxShadow: '0 0 0 0 rgba(138, 180, 255, .45)' }, { boxShadow: '0 0 0 6px rgba(138, 180, 255, 0)' }], { duration: 320, easing: 'ease-out' });
    }, true);
  }
  if (!cards || !document.body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var last = null;
  function state() {
    var c = cards.querySelector('.card:not([hidden])');
    return c && !cards.hidden ? { card: c, tab: c.id, step: +c.dataset.step || 1 } : null;
  }
  function run() {
    var now = state();
    if (!now) return;
    var was = last; last = now;
    if (!was || (was.tab === now.tab && was.step === now.step)) return;
    if (cards.dataset.fade) {   // retour : fondu pur, sans glissement
      delete cards.dataset.fade;
      [].forEach.call(now.card.children, function (el) {
        if (el.getClientRects().length) el.animate([{ opacity: 0 }, { opacity: +getComputedStyle(el).opacity }], { duration: 230, easing: 'ease-out' });
      });
      return;
    }
    var sameTab = was.tab === now.tab;
    var dir = sameTab ? (now.step > was.step ? 1 : -1) : (now.tab === 'card-join' ? 1 : -1);
    if (document.documentElement.dir === 'rtl') dir = -dir;
    [].forEach.call(now.card.children, function (el) {
      if (el.id === 'home-error' || el.id === 'home-retry' || (!sameTab && el.classList.contains('ptabs'))) return;
      if (!el.getClientRects().length) return;
      var o = +getComputedStyle(el).opacity;   // chaque élément finit à sa propre opacité (bouton grisé compris)
      el.animate([{ opacity: o * .6, translate: (dir * 14) + 'px 0' }, { opacity: o, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' });
    });
    if (sameTab) return;
    var on = now.card.querySelector('.ptabs [aria-selected="true"]');
    if (on) try { on.animate([{ transform: 'translateX(' + (-dir * 100) + '%)' }, { transform: 'none' }], { pseudoElement: '::before', duration: 280, easing: 'cubic-bezier(.2,.7,.3,1)' }); } catch (e) {}
  }
  var mo = new MutationObserver(run);
  [cards].concat([].slice.call(cards.querySelectorAll('.card'))).forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ['hidden', 'data-step'] }); });
  last = state();
})();

/* Lien Retour : simple fondu, visible avant que l'écran change. */
(function () {
  if (!document.body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var go = false, busy = false;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#home #cards .choose-back');
    if (!b || go) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    b.classList.add('wait');   // chargement de 0,4 s, puis fondu
    setTimeout(function () {
    var cards = document.getElementById('cards'), card = b.closest('.card');
    var list = [].filter.call(card.children, function (el) { return el.getClientRects().length; });
    var out = list.map(function (el) { return el.animate([{ opacity: +getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }); });
    setTimeout(function () {
      b.classList.remove('wait'); busy = false; go = true; cards.dataset.fade = '1'; b.click(); go = false;
      out.forEach(function (a) { a.cancel(); });
    }, 175);
    }, 400);
  }, true);
})();
