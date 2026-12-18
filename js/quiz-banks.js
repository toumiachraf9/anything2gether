// Chargement à la demande des banques de questions du quiz (games-q-*.js, ~740 Ko).
// Elles ne servent qu'à l'hôte, au moment où une partie de quiz est lancée : inutile de les charger à l'ouverture du site.
var QUIZ_FILES = ['js/games-q-general.js?v=202f3574', 'js/games-q-series.js?v=be5b8b30', 'js/games-q-artrivia.js?v=241b69ae'];
var QUIZ_BANKS_READY = false;
var QUIZ_BANKS_LOADING = null;
// charge les fichiers dans l'ordre (une seule fois) ; renvoie une promesse
function ensureQuizBanks() {
  if (QUIZ_BANKS_READY) return Promise.resolve();
  if (QUIZ_BANKS_LOADING) return QUIZ_BANKS_LOADING;
  QUIZ_BANKS_LOADING = QUIZ_FILES.reduce(function (p, src) {
    return p.then(function () {
      return new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = function () { resolve(); };
        s.onerror = function () { reject(new Error('quiz: ' + src)); };
        document.head.appendChild(s);
      });
    });
  }, Promise.resolve()).then(function () {
    QUIZ_BANKS_READY = true;
  }, function (e) {
    QUIZ_BANKS_LOADING = null;                  // nouvel essai à la prochaine partie
    throw e;
  });
  return QUIZ_BANKS_LOADING;
}
