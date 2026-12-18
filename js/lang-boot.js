/* Choisit la langue (même réglage que les autres pages : a2g-lang, sinon la langue du navigateur, sinon l'anglais)
   et charge uniquement son dictionnaire, avant le script principal. */
(function () {
  var l = '';
  try { l = localStorage.getItem('a2g-lang') || ''; } catch (e) {}
  if (!/^(fr|en|ar)$/.test(l)) {
    var n = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase();
    l = /^(fr|en|ar)$/.test(n) ? n : 'en';
  }
  document.write('<script src="js/lang-' + l + '.js"><\/script>');
})();
