/* page d'accueil affichée une seule fois : après la première lecture (clic sur « Watch! »), les visites suivantes vont directement à l'application */
(function () {
  var seen = false;
  try { seen = localStorage.getItem('a2g-landing-seen') === '1'; } catch (e) {}
  if (seen && !/[?&]intro=1/.test(location.search)) { location.replace('app.html'); return; }   // ?intro=1 : le logo ramène toujours à la première page
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href="app.html"]')) {
      try { localStorage.setItem('a2g-landing-seen', '1'); } catch (err) {}
    }
  });
})();
