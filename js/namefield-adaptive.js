/* Champ pseudo adaptatif : la largeur suit exactement le texte tapé (max 20 caractères). */
(function () {
  var i = document.getElementById('name');
  if (!i) return;
  var box = i.parentNode;
  var lbl = document.getElementById('name-label');
  var m = document.createElement('span');
  m.setAttribute('aria-hidden', 'true');
  m.style.cssText = 'position:fixed;visibility:hidden;white-space:pre;left:0;top:0;pointer-events:none;';
  document.body.appendChild(m);
  function fit() {
    var cs = window.getComputedStyle(i);
    m.style.fontFamily = cs.fontFamily;
    m.style.fontSize = cs.fontSize;
    m.style.fontWeight = cs.fontWeight;
    m.style.fontStyle = cs.fontStyle;
    m.style.letterSpacing = cs.letterSpacing;
    m.textContent = i.value || 'Ex. Achraf';
    var text = Math.ceil(m.getBoundingClientRect().width);
    var pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    var want = text + pad + 6;                         /* +6 : place pour le curseur */
    var holder = box.parentNode;
    var room = holder ? holder.clientWidth - 26 : want;   /* pleine ligne : le champ passe sous le libellé si besoin */
    i.style.width = Math.max(72, Math.min(want, room)) + 'px';
  }
  i.addEventListener('input', fit);
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
})();
