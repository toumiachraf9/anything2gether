/* Polices Google : chargées sans bloquer l'affichage (la page s'affiche tout de suite avec la police du système, puis les polices du site s'appliquent : display=swap). */
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Manrope:wght@400;500;700&display=swap';
  document.head.appendChild(l);
})();
