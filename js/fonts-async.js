/* Polices Google : chargées sans bloquer l'affichage (la page s'affiche tout de suite avec la police du système, puis les polices du site s'appliquent : display=swap). */
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Cairo:wght@400;500;700&display=swap';
  document.head.appendChild(l);
})();
