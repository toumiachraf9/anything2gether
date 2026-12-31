/* Style « billet » des fenêtres du site (choisi : C2 graphite). Les couleurs suivent le thème de chacun (--tc0, --tc1, --accent). */
(function () {
  'use strict';
  var BOX = 'html body .mmodal .mmodal-box, html body #fr-card .fr-card, html body #fr-info .fr-info-card';
  function each(suffix) { return BOX.split(',').map(function (s) { return s.trim() + suffix; }).join(','); }
  /* titre de catégorie, en haut de chaque billet */
  var HEAD = {
    '#logout-modal .mmodal-box': ['Compte', 'Account', 'الحساب'],
    '#mode-modal .mmodal-box': ['Envoi vidéo', 'Send video', 'إرسال الفيديو'],
    '.a2g-confirm[data-k=kick] .mmodal-box': ['Salle', 'Room', 'الغرفة'],
    '.a2g-confirm[data-k=clear] .mmodal-box': ['Messages', 'Messages', 'الرسائل'],
    '.a2g-confirm[data-k=unfriend] .mmodal-box': ['Amis', 'Friends', 'الأصدقاء'],
    '#fr-card .fr-card': ['Invitation', 'Invitation', 'دعوة'],
    '#fr-info .fr-info-card': ['Profil', 'Profile', 'الملف الشخصي']
  };
  var labels = Object.keys(HEAD).map(function (k) {
    var t = HEAD[k];
    return 'html body ' + k + '::before{content:"' + t[1] + '"}html[lang^=fr] body ' + k + '::before{content:"' + t[0] + '"}html[lang^=ar] body ' + k + '::before{content:"' + t[2] + '"}';
  }).join('');

  var NOTCH = 'radial-gradient(circle 11px at 0 52px,transparent 97%,#000) left/51% 100% no-repeat,radial-gradient(circle 11px at 100% 52px,transparent 97%,#000) right/51% 100% no-repeat';
  var css = document.createElement('style');
  css.textContent =
    'html body .mmodal,html body #fr-card,html body #fr-info{display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px))}' +
    'html body .mmodal[hidden]{display:none}html body .a2g-confirm{z-index:2147482700}' +
    'html body .mmodal,html body #fr-info{background:rgba(4,7,12,.66)}' +
    each('') + '{--tk-card:color-mix(in srgb,var(--tc1,#1c1f26) 50%,#1c1f26);--tk-soft:color-mix(in srgb,var(--tc1,#1c1f26) 40%,#333844);--tk-line:color-mix(in srgb,var(--tc1,#1c1f26) 40%,#505665);--tk-ink:#f4f5f7;--tk-mute:color-mix(in srgb,var(--tc1,#1c1f26) 18%,#a6acbe);' +
      'box-sizing:border-box;width:min(400px,100%);max-width:100%;max-height:calc(100dvh - 24px);overflow:auto;display:flex;flex-direction:column;align-items:stretch;gap:12px;margin:0;padding:0 18px 18px;border:0;border-radius:28px;' +
      'background:var(--tk-card);color:var(--tk-ink);text-align:center;box-shadow:none;-webkit-mask:' + NOTCH + ';mask:' + NOTCH + ';font-family:Poppins,Cairo,system-ui,sans-serif}' +
    each('>*') + '{flex:none}' +
    each('::before') + '{display:block;flex:none;height:53px;box-sizing:border-box;margin:0 -2px 4px;padding:19px 0 0;border-bottom:1.5px dashed var(--tk-line);text-align:start;font-size:13px;font-weight:600;line-height:18px;color:var(--tk-mute)}' +
    labels +
    'html body .mmodal .mmodal-box h2{margin:0;font-size:18px;color:var(--tk-ink)}html body .mmodal .mmodal-box p{margin:0;font-size:14px;color:var(--tk-mute)}' +
    'html body .mmodal .mm-ic{align-self:center;width:46px;height:46px;margin:0;border-radius:15px;display:grid;place-items:center;background:var(--tk-soft)}' +
    'html body .mmodal .mm-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}html body .mmodal .mm-ic.danger{color:#ff6b81}' +
    'html body .mmodal .mm-opt{background:var(--tk-soft);border:1.5px solid transparent;border-radius:16px;text-align:start}' +
    'html body .mmodal .mm-opt:has(input:checked){border-color:var(--accent,#f4f5f7)}html body .mmodal .mm-opt small{color:var(--tk-mute)}' +
    /* boutons : côte à côte, taille normale */
    'html body .mmodal .mmodal-btns,html body #fr-card .fr-btns,html body #fr-info .fr-btns{display:flex;flex-direction:row;justify-content:center;gap:10px;margin:2px 0 0}' +
    'html body .mmodal .mmodal-btns .btn,html body #fr-card .fr-btns .btn,html body #fr-info .fr-btns .btn{flex:1;width:auto;max-width:170px;min-height:40px;margin:0;padding:8px 10px;border:0;border-radius:13px;background:var(--tk-soft);color:var(--tk-ink);font-family:inherit;font-size:14px;font-weight:600;line-height:1.3;box-shadow:none}' +
    'html body .mmodal .mmodal-btns .btn.primary,html body #fr-card .fr-btns .btn.primary,html body #fr-info .fr-btns .btn.primary{background:var(--accent,#f4f5f7);color:var(--accent-ink,#14161b)}' +
    'html body #fr-info .fr-btns .btn.danger{background:var(--tk-soft);color:#ff9aa8}' +
    /* invitation et profil */
    'html body #fr-card .fr-ban p{color:var(--tk-mute);opacity:1}' +
    'html body #fr-card .fr-av,html body #fr-info .fr-big{border-radius:32px;box-shadow:none;background-color:var(--tk-soft)}' +
    'html body #fr-info .fr-big{align-self:center;width:min(190px,52vw)}html body #fr-info .fr-info-card b{font-size:21px}' +
    'html body #fr-info .fr-info-card small{margin-top:-8px;font-size:14px;color:var(--tk-mute)}' +
    'html body #fr-info .fr-x{position:absolute;top:11px;inset-inline-end:14px;width:32px;height:32px;min-height:0;padding:0;border:0;border-radius:50%;background:var(--tk-soft);color:var(--tk-ink)}' +
    '@media (min-width:720px){html body .mmodal,html body #fr-card,html body #fr-info{align-items:center}}';
  document.head.appendChild(css);
})();
