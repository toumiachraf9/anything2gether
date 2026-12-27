/* Volet unique : onglets Créer / Rejoindre, pseudo dans le volet. La logique des salles (app-3.js) ne change pas. */
(function () {
  function $(i) { return document.getElementById(i); }
  var cards = $('cards'), chooser = $('chooser'), cc = $('card-create'), cj = $('card-join');
  var nf = document.querySelector('.namefield'), home = $('home');
  if (!cards || !chooser || !cc || !cj || !nf || !home) return;
  var tabs = document.createElement('div'); tabs.className = 'ptabs'; tabs.setAttribute('role', 'tablist');
  var btn = {};
  [['create', 'create_h', 'Create a room'], ['join', 'join_h', 'Join a room']].forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
    var from = $('choose-' + t[0]);
    b.setAttribute('data-i18n', t[1]); b.textContent = from ? from.textContent : t[2];
    b.addEventListener('click', function () {
      if (tab === t[0]) return;
      $('home-error').textContent = ''; var r = $('home-retry'); if (r) r.hidden = true;
      show(t[0]);
      // l'onglet « Rejoindre » commence toujours par l'ID, même si un ancien ID est mémorisé (sauf lien d'invitation)
      if (t[0] === 'join') queueMicrotask(function () { if (!($('invite') && !$('invite').hidden)) cj.dataset.step = '1'; });
    });
    tabs.appendChild(b); btn[t[0]] = b;
  });
  var tab = 'create';
  function show(w) { cards.hidden = false; cc.hidden = w !== 'create'; cj.hidden = w !== 'join'; sync(); }
  function sync() {
    if (cards.hidden || (cc.hidden === cj.hidden)) { show(tab); return; }
    tab = cj.hidden ? 'create' : 'join';
    var card = tab === 'join' ? cj : cc, inv = !!($('invite') && !$('invite').hidden);
    Object.keys(btn).forEach(function (k) { btn[k].setAttribute('aria-selected', String(k === tab)); });
    if (tabs.parentNode !== card) card.insertBefore(tabs, card.firstChild);
    tabs.hidden = inv;
    var back = card.querySelector('.choose-back'); if (back && back.hidden !== inv) back.hidden = inv;
    if (nf.parentNode !== card && !(inv && card.contains(nf))) card.insertBefore(nf, tabs.nextSibling);
    home.classList.toggle('p-invite', inv);
    home.classList.toggle('p-noname', !$('name').value.trim());
  }
  // à l'étape 2 sans pseudo : on revient à l'étape 1, où se trouve le champ
  [['btn-create', cc], ['btn-join', cj]].forEach(function (p) {
    p[1].addEventListener('click', function (e) {
      if (e.target.closest('#' + p[0]) && !$('name').value.trim() && !($('invite') && !$('invite').hidden)) p[1].dataset.step = '1';
    }, true);
  });
  var mo = new MutationObserver(sync);
  [cards, cc, cj, $('invite')].forEach(function (el) { if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden', 'data-step'] }); });
  // le numéro est réduit s'il ne tient pas à côté du bouton copier (texte agrandi sur le téléphone)
  function fitId() {
    var b = $('dev-id'), c = b && b.parentNode.querySelector('.copy-id');
    if (!b || !c || !b.getClientRects().length) return;
    b.style.removeProperty('font-size');
    var max = b.parentNode.clientWidth - c.offsetWidth - 5, size = parseFloat(getComputedStyle(b).fontSize);
    while (size > 10 && b.getBoundingClientRect().width > max) { size -= .5; b.style.setProperty('font-size', size + 'px', 'important'); }
  }
  function later() { requestAnimationFrame(fitId); setTimeout(fitId, 800); }
  if ($('dev-id')) new MutationObserver(later).observe($('dev-id'), { childList: true, characterData: true, subtree: true });
  [cards, cc].forEach(function (el) { new MutationObserver(later).observe(el, { attributes: true, attributeFilter: ['hidden', 'data-step'] }); });
  addEventListener('resize', later); later();
  home.classList.add('has-tabs');
  sync();
})();
