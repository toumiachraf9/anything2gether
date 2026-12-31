/* Si l'application est déjà installée sur cet appareil, le navigateur ne doit plus proposer « Installer ». */
(function () {
  'use strict';
  var KEY = 'a2g-installed';
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  window.a2gInstalled = function () { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  // ouvert depuis l'icône : on le retient, le navigateur (Android) partage cette mémoire avec l'application
  if ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true) mark();
  window.addEventListener('appinstalled', mark);
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (l) { if (l.length) mark(); }).catch(function () {});
  window.addEventListener('beforeinstallprompt', function (e) { if (window.a2gInstalled()) e.preventDefault(); });
})();
