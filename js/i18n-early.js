/* Traduit la page dès qu'elle est lue, avant les gros scripts (sinon on voit l'anglais puis le changement de langue).
   Même logique que applyLang() dans app-3.js, qui reprend la main ensuite. Chargé comme un fichier : la CSP bloque les scripts intégrés. */
(function () {
  var de = document.documentElement;
  try {
    var code = window.__A2G_LANG, L = (window.__A2G_I18N || {})[code];
    if (L) {
      de.lang = code;
      de.dir = code === 'ar' ? 'rtl' : 'ltr';
      var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
      each('[data-i18n]', function (el) { var k = el.getAttribute('data-i18n'); if (L[k] != null) el.textContent = L[k]; });
      each('[data-i18n-title]', function (el) { var k = el.getAttribute('data-i18n-title'); if (L[k] != null) el.title = L[k]; });
      each('[data-i18n-aria]', function (el) { var k = el.getAttribute('data-i18n-aria'); if (L[k] != null) el.setAttribute('aria-label', L[k]); });
      each('[data-i18n-ph]', function (el) { var k = el.getAttribute('data-i18n-ph'); if (L[k] != null) el.placeholder = L[k]; });
    }
  } catch (e) {}
  de.classList.remove('i18n-wait');
})();
