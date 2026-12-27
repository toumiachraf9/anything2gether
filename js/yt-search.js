/* Recherche YouTube dans « Play from platforms » : un lien est lu directement, un texte lance une recherche. */
(function () {
  // Clé API Google (YouTube Data API v3 doit être activée pour cette clé). Quota par défaut : 100 recherches par jour pour tout le site.
  var KEY = 'AIzaSyBMLpHz3JBPI1_RFYXcl4PdHhE10FB_v8Q';
  var $ = function (id) { return document.getElementById(id); };
  var input = $('yt-url'), go = $('yt-go'), name = $('pf-name');
  if (!input || !go || !name) return;
  var T = {
    en: { ph: 'Search YouTube or paste a link', lbl: 'Search or video link', btn: 'Search', wait: 'Searching…', none: 'No videos found.', err: 'Search is not available right now. Paste a YouTube link instead.' },
    fr: { ph: 'Cherchez sur YouTube ou collez un lien', lbl: 'Recherche ou lien de la vidéo', btn: 'Rechercher', wait: 'Recherche…', none: 'Aucune vidéo trouvée.', err: 'La recherche est indisponible pour le moment. Collez un lien YouTube.' },
    ar: { ph: 'ابحث في يوتيوب أو الصق رابطًا', lbl: 'بحث أو رابط الفيديو', btn: 'بحث', wait: 'جارٍ البحث…', none: 'لم يتم العثور على فيديوهات.', err: 'البحث غير متاح حاليًا. الصق رابط يوتيوب.' }
  };
  function t(k) { return (T[(document.documentElement.lang || 'en').slice(0, 2)] || T.en)[k]; }
  var box = document.createElement('div'); box.id = 'yt-results'; box.hidden = true;
  go.parentNode.parentNode.insertBefore(box, go.parentNode.nextSibling);
  var play = document.createElement('span'); play.hidden = true; play.setAttribute('data-i18n', 'r_go'); play.textContent = go.textContent; document.body.appendChild(play);
  var cache = {}, seq = 0;
  function onYt() { return name.textContent === 'YouTube' && !$('pf-link').hidden; }
  function isLink(v) { return /youtu\.?be|:\/\//i.test(v); }
  function wantsSearch() { var v = input.value.trim(); return onYt() && v !== '' && !isLink(v); }
  function clear() { seq++; box.hidden = true; box.textContent = ''; }
  function label() {
    if (!onYt()) return;
    var v = input.value.trim(), l = document.querySelector('label[for="yt-url"]');
    input.placeholder = t('ph'); input.setAttribute('inputmode', 'search');
    if (l) { l.removeAttribute('data-i18n'); l.textContent = t('lbl'); }
    go.textContent = isLink(v) ? play.textContent : t('btn');
  }
  function reset() {
    clear(); input.setAttribute('inputmode', 'url');
    go.textContent = play.textContent;
  }
  function say(msg) { box.textContent = ''; var p = document.createElement('p'); p.className = 'yt-msg'; p.textContent = msg; box.appendChild(p); box.hidden = false; }
  function decode(s) { return new DOMParser().parseFromString(s, 'text/html').documentElement.textContent; }
  function show(items) {
    if (!items.length) return say(t('none'));
    box.textContent = '';
    items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'yt-res';
      var im = document.createElement('img'); im.alt = ''; im.src = 'https://i.ytimg.com/vi/' + it.id + '/mqdefault.jpg';
      var txt = document.createElement('span'), a = document.createElement('b'), c = document.createElement('small');
      a.textContent = it.title; c.textContent = it.channel; a.dir = 'auto'; c.dir = 'auto';
      txt.appendChild(a); txt.appendChild(c); b.appendChild(im); b.appendChild(txt);
      b.addEventListener('click', function () { input.value = 'https://www.youtube.com/watch?v=' + it.id; clear(); go.click(); });
      box.appendChild(b);
    });
    box.hidden = false;
  }
  function search() {
    var q = input.value.trim(), k = q.toLowerCase(), n = ++seq;
    $('yt-err').textContent = '';
    if (cache[k]) return show(cache[k]);
    say(t('wait'));
    fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=8&q=' + encodeURIComponent(q) + '&key=' + KEY)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var items = (d.items || []).filter(function (x) { return x.id && /^[\w-]{11}$/.test(x.id.videoId); }).map(function (x) {
          return { id: x.id.videoId, title: decode(x.snippet.title), channel: decode(x.snippet.channelTitle) };
        });
        cache[k] = items; if (n === seq) show(items);
      })
      .catch(function () { if (n === seq) say(t('err')); });
  }
  // phase de capture : on intercepte avant le code de lecture quand le texte n'est pas un lien
  document.addEventListener('click', function (e) { if (go.contains(e.target) && wantsSearch()) { e.stopPropagation(); search(); } }, true);
  document.addEventListener('keydown', function (e) { if (e.target === input && e.key === 'Enter' && wantsSearch()) { e.preventDefault(); e.stopPropagation(); search(); } }, true);
  input.addEventListener('input', function () { clear(); label(); });
  // ouverture, changement de plateforme, retour, fermeture
  document.addEventListener('click', function (e) {
    if (e.target.closest('#pf-pick [data-pf], [data-quick]')) {
      reset(); if (onYt()) label();
    } else if (e.target.closest('#pf-back, #yt-cancel, #btn-yt')) reset();
  });
})();
