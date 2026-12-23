/* Finitions visuelles : pastille « en ligne » sur le logo de l'accueil (état du réseau de l'appareil). */
(function () {
  var icon = document.querySelector('#home .home-head .app-icon');
  if (!icon || !icon.parentNode) return;
  var wrap = document.createElement('span'); wrap.className = 'a2g-iconwrap';
  icon.parentNode.insertBefore(wrap, icon); wrap.appendChild(icon);
  var dot = document.createElement('i'); dot.className = 'a2g-net'; dot.setAttribute('role', 'status'); wrap.appendChild(dot);
  var L = { fr: ['En ligne', 'Hors ligne'], en: ['Online', 'Offline'], ar: ['متصل', 'غير متصل'] };
  function upd() {
    var on = navigator.onLine !== false, t = L[document.documentElement.lang] || L.en;
    dot.classList.toggle('off', !on); dot.title = on ? t[0] : t[1]; dot.setAttribute('aria-label', dot.title);
  }
  window.addEventListener('online', upd); window.addEventListener('offline', upd); upd();
})();
