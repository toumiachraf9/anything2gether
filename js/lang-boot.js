/* Choisit la langue (même réglage que les autres pages : a2g-lang, sinon la langue du navigateur, sinon l'anglais)
   et charge uniquement son dictionnaire, tout de suite (dans le <head>). */
(function () {
  var l = '';
  try { l = localStorage.getItem('a2g-lang') || ''; } catch (e) {}
  if (!/^(fr|en|ar)$/.test(l)) {
    var n = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase();
    l = /^(fr|en|ar)$/.test(n) ? n : 'en';
  }
  window.__A2G_LANG = l;
  var de = document.documentElement;
  if (l !== 'en') {                       // le HTML est en anglais : on cache l'accueil le temps de le traduire (évite le flash)
    de.classList.add('i18n-wait');
    setTimeout(function () { de.classList.remove('i18n-wait'); }, 2000);   // sécurité : jamais bloqué
  }
  // le bas de l'accueil (salons récents, astuce) se remplit un peu plus tard : on réserve sa place pour que rien ne saute
  de.classList.add('boot-wait');
  try { var hs = JSON.parse(localStorage.getItem('a2g-history') || '[]'); if (hs && hs.length) de.classList.add('boot-hist'); } catch (e) {}
  setTimeout(function () { de.classList.remove('boot-wait'); }, 2500);   // sécurité
  document.write('<script src="js/lang-' + l + '.js"><\/script>');
})();
