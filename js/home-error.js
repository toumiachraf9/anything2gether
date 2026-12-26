/* pop-up du message d'accueil : se ferme d'un toucher (OK, ou à côté) */
(function () {
  var e = document.getElementById('home-error');
  if (!e) return;
  function close(ev) {
    if (!e.textContent || e.classList.contains('is-wait') || (ev.target.closest && ev.target.closest('#home-retry'))) return;
    if (ev.type === 'keydown' && ev.key !== 'Escape') return;
    if (ev.type === 'click') { if (ev.target !== e) return; var r = document.getElementById('home-retry'); if (r) r.hidden = true; e.textContent = ''; }
    else if (ev.type === 'keydown' || ev.target !== e) e.textContent = '';
  }
  // écran tactile : quand le message s'ouvre, on ne laisse pas le clavier s'afficher derrière
  new MutationObserver(function () {
    if (!e.textContent || e.classList.contains('is-wait') || !matchMedia('(pointer: coarse)').matches) return;
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur();
  }).observe(e, { childList: true, characterData: true, subtree: true });
  ['pointerdown', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, close, true); });
})();
