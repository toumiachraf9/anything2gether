/* Fenêtre de confirmation du site (remplace la boîte grise du navigateur). a2gAsk('kick' | 'clear') -> Promise<oui/non> */
(function () {
  'use strict';
  var TXT = {
    fr: { kick: ['Retirer cette personne ?', 'Elle sera retirée de la salle.', 'Retirer'], clear: ['Effacer les messages ?', 'Seulement sur votre écran. Vos amis gardent les leurs.', 'Effacer'], unfriend: ['Retirer de vos amis ?', 'Vous ne pourrez plus vous inviter.', 'Retirer'], no: 'Annuler' },
    en: { kick: ['Remove this person?', 'They will be removed from the room.', 'Remove'], clear: ['Clear the messages?', 'Only on your screen. Your friends keep theirs.', 'Clear'], unfriend: ['Remove this friend?', 'You will no longer be able to invite each other.', 'Remove'], no: 'Cancel' },
    ar: { kick: ['إزالة هذا الشخص؟', 'ستتم إزالته من الغرفة.', 'إزالة'], clear: ['مسح الرسائل؟', 'من شاشتك فقط. يحتفظ أصدقاؤك برسائلهم.', 'مسح'], unfriend: ['حذف هذا الصديق؟', 'لن تتمكنا من دعوة بعضكما.', 'حذف'], no: 'إلغاء' }
  };
  var ICON = {
    kick: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 8l5 5M22 8l-5 5"/>',
    unfriend: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 11h6"/>',
    clear: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>'
  };
  window.a2gAsk = function (kind) {
    var lang = (document.documentElement.lang || 'en').slice(0, 2), T = TXT[lang] || TXT.en, t = T[kind];
    return new Promise(function (done) {
      var before = document.activeElement, back = document.createElement('div');
      back.className = 'mmodal a2g-confirm';
      back.setAttribute('data-k', kind);
      back.innerHTML = '<div class="mmodal-box" role="alertdialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-text">' +
        '<div class="mm-ic danger" aria-hidden="true"><svg viewBox="0 0 24 24">' + ICON[kind] + '</svg></div><h2 id="ask-title"></h2><p id="ask-text"></p>' +
        '<div class="mmodal-btns"><button class="btn" type="button"></button><button class="btn primary danger" type="button"></button></div></div>';
      back.querySelector('h2').textContent = t[0]; back.querySelector('p').textContent = t[1];
      var b = back.querySelectorAll('button'); b[0].textContent = T.no; b[1].textContent = t[2];
      function end(ok) { document.removeEventListener('keydown', key, true); back.remove(); if (before && before.focus) before.focus(); done(ok); }
      function key(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); }
        else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === b[0] ? b[1] : b[0]).focus(); }
      }
      b[0].addEventListener('click', function (e) { e.stopPropagation(); end(false); });
      b[1].addEventListener('click', function (e) { e.stopPropagation(); end(true); });
      back.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === back) end(false); });
      document.addEventListener('keydown', key, true);
      (document.fullscreenElement || document.body).appendChild(back); b[0].focus();
    });
  };
})();
