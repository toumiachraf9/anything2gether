/* Page Amis : reprend la langue choisie dans l'application. */
(function () {
  var l = 'en';
  try { var s = localStorage.getItem('a2g-lang') || (navigator.language || 'en').slice(0, 2); if (/^(fr|en|ar)$/.test(s)) l = s; } catch (e) {}
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
})();
