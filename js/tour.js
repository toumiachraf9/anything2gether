/* Guide de première visite : projecteur + flèche animée + bulle. Un guide sur l'accueil, un à la première salle. */
(function () {
  var L = (document.documentElement.lang || 'en').slice(0, 2);
  var UI = {
    fr: { skip: 'Passer', prev: 'Retour', next: 'Suivant', done: 'Terminé', replay: 'Revoir le guide' },
    en: { skip: 'Skip', prev: 'Back', next: 'Next', done: 'Done', replay: 'Replay the guide' },
    ar: { skip: 'تخطي', prev: 'السابق', next: 'التالي', done: 'تم', replay: 'إعادة الدليل' }
  };
  /* ordre = importance : d'abord l'indispensable, puis le confort. Une étape dont l'élément est absent est ignorée. */
  var STEPS = {
    home: [
      ['#card-create .namefield, #name', { fr: ['Ton pseudo', 'Écris le nom que tes amis verront.'], en: ['Your nickname', 'Type the name your friends will see.'], ar: ['اسمك', 'اكتب الاسم الذي سيراه أصدقاؤك.'] }],
      ['#create-next, #btn-create', { fr: ['Créer une salle', 'Appuie ici pour ouvrir ta salle, puis partage-la.'], en: ['Create a room', 'Tap here to open your room, then share it.'], ar: ['أنشئ غرفة', 'اضغط هنا لفتح غرفتك ثم شاركها.'] }],
      ['#tab-join', { fr: ['Rejoindre', 'Un ami t’a envoyé un ID et un code ? C’est ici.'], en: ['Join', 'A friend sent you an ID and a code? Go here.'], ar: ['انضم', 'أرسل لك صديق رقم الغرفة والرمز؟ من هنا.'] }],
      ['#acct-btn', { fr: ['Ton compte', 'Facultatif : connecte-toi pour ajouter des amis. La page « Mes amis » est dans ce menu.'], en: ['Your account', 'Optional: sign in to add friends. The “My friends” page is in this menu.'], ar: ['حسابك', 'اختياري: سجّل الدخول لإضافة أصدقاء. صفحة «أصدقائي» في هذه القائمة.'] }],
      ['#home .fr-bell', { fr: ['Notifications', 'Demandes d’amis et invitations arrivent ici.'], en: ['Notifications', 'Friend requests and invitations show up here.'], ar: ['الإشعارات', 'طلبات الصداقة والدعوات تظهر هنا.'] }],
      ['#home .a2g-menu-home', { fr: ['Menu', 'Thème et réglages.'], en: ['Menu', 'Theme and settings.'], ar: ['القائمة', 'المظهر والإعدادات.'] }]
    ],
    room: [
      ['#msgs .invite, #msgs .msg:has(button)', { fr: ['Invite tes amis', 'Copie le lien, ou l’ID et le code, et envoie-les.'], en: ['Invite friends', 'Copy the link, or the ID and code, and send them.'], ar: ['ادعُ أصدقاءك', 'انسخ الرابط أو رقم الغرفة والرمز وأرسلها.'] }],
      ['#room .srcgrid', { fr: ['Choisis quoi regarder', 'YouTube, un fichier vidéo, des jeux… tout le monde voit la même chose.'], en: ['Pick something', 'YouTube, a video file, games… everyone sees the same thing.'], ar: ['اختر ما تشاهده', 'يوتيوب أو ملف فيديو أو ألعاب… الجميع يرى الشيء نفسه.'] }],
      ['#fr-invite', { fr: ['Inviter un ami', 'Choisis un ami : il reçoit ton invitation.'], en: ['Invite a friend', 'Pick a friend: they get your invitation.'], ar: ['ادعُ صديقًا', 'اختر صديقًا ليتلقى دعوتك.'] }],
      ['#room .fr-bell', { fr: ['Notifications', 'Les demandes et invitations arrivent ici.'], en: ['Notifications', 'Requests and invitations arrive here.'], ar: ['الإشعارات', 'تصل الطلبات والدعوات هنا.'] }],
      ['#send', { fr: ['Discute', 'Écris un message ; le + ajoute d’autres options.'], en: ['Chat', 'Write a message; the + has more options.'], ar: ['الدردشة', 'اكتب رسالة؛ زر + فيه خيارات أخرى.'] }],
      ['#tab-people', { fr: ['Les personnes', 'Vois qui est dans la salle.'], en: ['People', 'See who is in the room.'], ar: ['الأشخاص', 'اعرف من في الغرفة.'] }],
      ['#btn-leave', { fr: ['Quitter', 'Hôte : ce bouton ferme la salle pour tous. Si ton navigateur se ferme ou plante, l’accueil te proposera de revenir au salon.'], en: ['Leave', 'Host: this closes the room for everyone. If your browser closes or crashes, the home screen offers to take you back.'], ar: ['مغادرة', 'المضيف: هذا الزر يغلق الغرفة للجميع. إذا أُغلق المتصفح أو تعطل، تعرض الصفحة الرئيسية العودة إلى الغرفة.'] }]
    ],
    friends: [
      ['#fr-search', { fr: ['Trouver un ami', 'Tape son pseudo, ou pseudo#CODE, puis « Ajouter ». Il doit accepter.'], en: ['Find a friend', 'Type a nickname, or nickname#CODE, then “Add”. They must accept.'], ar: ['ابحث عن صديق', 'اكتب الاسم المستعار أو الاسم#الرمز ثم «إضافة». يجب أن يقبل.'] }],
      ['#fr-me', { fr: ['Ton nom à partager', 'Copie-le et envoie-le pour qu’on te trouve sans erreur.'], en: ['Your name to share', 'Copy and send it so people find exactly you.'], ar: ['اسمك للمشاركة', 'انسخه وأرسله ليجدك الآخرون بدقة.'] }],
      ['#fr-hidelab', { fr: ['Discrétion', 'Coche ici pour ne pas apparaître dans la recherche.'], en: ['Privacy', 'Tick this to stay out of search results.'], ar: ['الخصوصية', 'فعّل هذا حتى لا تظهر في البحث.'] }],
      ['#fr-title', { fr: ['Inviter un ami', 'Ouvre une salle, puis touche le bouton « Inviter un ami » en haut.'], en: ['Invite a friend', 'Open a room, then tap the “Invite a friend” button at the top.'], ar: ['ادعُ صديقًا', 'افتح غرفة ثم اضغط زر «ادعُ صديقًا» في الأعلى.'] }]
    ]
  };
  /* pour qui se connecte après avoir déjà vu les guides : seulement ce qui est nouveau pour lui */
  STEPS.acct = STEPS.home.filter(function (s) { return s[0] === '#acct-btn' || s[0] === '#home .fr-bell'; });
  STEPS.roomacct = STEPS.room.filter(function (s) { return s[0] === '#fr-invite' || s[0] === '#room .fr-bell'; });
  var T = UI[L] || UI.en, cur = null;
  function seen(k) { try { return !!localStorage.getItem('a2g-tour-' + k); } catch (e) { return true; } }
  function mark(k, v) { try { v ? localStorage.setItem('a2g-tour-' + k, '1') : localStorage.removeItem('a2g-tour-' + k); } catch (e) {} }
  function shown(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.right > 0 && r.left < innerWidth && getComputedStyle(el).visibility !== 'hidden'; }
  function find(sel) { var a = document.querySelectorAll(sel); for (var i = 0; i < a.length; i++) if (shown(a[i])) return a[i]; return null; }
  function inRoom() { return document.body.classList.contains('in-room'); }

  var css = document.createElement('style');
  css.textContent =
    '#tour{font-family:Poppins,Cairo,system-ui,sans-serif;position:fixed;inset:0;z-index:2147483000;animation:tourIn .35s ease both}' +
    '#tour .hole{position:fixed;border-radius:14px;box-shadow:0 0 0 200vmax rgba(5,7,12,.74);transition:all .45s cubic-bezier(.2,.8,.2,1);pointer-events:none}' +
    '#tour .hole::after{content:"";position:absolute;inset:-3px;border-radius:16px;border:2px solid var(--accent,#8ab4ff);animation:tourPulse 1.4s ease-out infinite}' +
    '#tour .arrow{position:fixed;width:40px;height:44px;color:var(--accent,#8ab4ff);pointer-events:none;transition:left .45s,top .45s}' +
    '#tour .arrow svg{width:100%;height:100%;animation:tourBob .9s ease-in-out infinite alternate}' +
    '#tour .arrow.down{transform:rotate(180deg)}' +
    '#tour .bubble{position:fixed;width:min(300px,calc(100vw - 24px));box-sizing:border-box;padding:14px 16px;border-radius:16px;background:var(--panel-solid,#161a22);color:var(--fg,#eee);border:1px solid var(--accent,#8ab4ff);box-shadow:0 14px 40px rgba(0,0,0,.45);transition:top .45s cubic-bezier(.2,.8,.2,1),left .45s cubic-bezier(.2,.8,.2,1)}' +
    '#tour button{font-family:inherit}#tour h3{margin:0 0 4px;font-size:16px;color:var(--accent,#8ab4ff)}#tour p{margin:0 0 10px;font-size:14px;line-height:1.4}' +
    '#tour .dots{display:flex;gap:5px;margin-bottom:10px}#tour .dots i{width:7px;height:7px;border-radius:9px;background:currentColor;opacity:.25;transition:all .3s}#tour .dots i.on{width:18px;opacity:1;background:var(--accent,#8ab4ff)}' +
    '#tour .row{display:flex;gap:8px;align-items:center}#tour .row .sp{flex:1}' +
    '.tour-replay{display:block;margin:8px auto 0;background:none;border:0;color:inherit;opacity:.75;text-decoration:underline;cursor:pointer;font:inherit;font-size:13px}' +
    '@keyframes tourIn{from{opacity:0}}@keyframes tourPulse{from{transform:scale(1);opacity:1}to{transform:scale(1.08);opacity:0}}@keyframes tourBob{from{transform:translateY(5px)}to{transform:translateY(-3px)}}' +
    '@media (prefers-reduced-motion:reduce){#tour,#tour *,#tour *::after{animation:none!important;transition:none!important}}';
  document.head.appendChild(css);

  function end(done) {
    if (!cur) return;
    if (done) {
      mark(cur.kind, true);
      if (cur.steps.some(function (s) { return s[0] === '#home .fr-bell'; })) mark('acct', true);
      if (cur.steps.some(function (s) { return s[0] === '#fr-invite'; })) mark('roomacct', true);
    }
    clearInterval(cur.timer); removeEventListener('resize', place); removeEventListener('keydown', key, true);
    cur.box.remove(); cur = null;
  }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(true); }
    else if (e.key === 'Tab') { var b = [].slice.call(cur.box.querySelectorAll('button:not([hidden])')); e.preventDefault(); b[(b.indexOf(document.activeElement) + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); }
  }
  function place() {
    if (!cur) return;
    var el = find(cur.steps[cur.i][0]);
    if (!el) return;
    var r = el.getBoundingClientRect(), pad = 6, q = function (s) { return cur.box.querySelector(s); };
    var h = q('.hole'), a = q('.arrow'), b = q('.bubble');
    h.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
    var bw = b.offsetWidth, bh = b.offsetHeight, cx = r.left + r.width / 2, under = innerHeight - r.bottom > bh + 64 || innerHeight - r.bottom > r.top;
    var top = under ? r.bottom + pad + 48 : r.top - pad - 48 - bh;
    top = Math.max(8, Math.min(top, innerHeight - bh - 8));
    b.style.left = Math.max(12, Math.min(cx - bw / 2, innerWidth - bw - 12)) + 'px'; b.style.top = top + 'px';
    a.className = 'arrow' + (under ? '' : ' down');
    a.style.left = Math.max(4, Math.min(cx - 20, innerWidth - 44)) + 'px';
    a.style.top = (under ? r.bottom + pad + 2 : r.top - pad - 46) + 'px';
  }
  function show(i) {
    cur.i = i;
    var s = cur.steps[i], txt = s[1][L] || s[1].en, q = function (x) { return cur.box.querySelector(x); };
    q('h3').textContent = txt[0]; q('p').textContent = txt[1];
    [].forEach.call(cur.box.querySelectorAll('.dots i'), function (d, n) { d.className = n === i ? 'on' : ''; });
    q('.prev').hidden = i === 0; q('.next').textContent = i === cur.steps.length - 1 ? T.done : T.next;
    var el = find(s[0]); if (el) el.scrollIntoView({ block: 'nearest' });
    place(); q('.next').focus({ preventScroll: true });
  }
  function start(kind) {
    var steps = STEPS[kind].filter(function (s) { return find(s[0]); });
    if (steps.length < 2) return;
    var box = document.createElement('div');
    box.id = 'tour'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.dir = L === 'ar' ? 'rtl' : 'ltr';
    box.innerHTML = '<div class="hole"></div><div class="arrow"><svg viewBox="0 0 40 44" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 40V6M7 19 20 5l13 14"/></svg></div>' +
      '<div class="bubble"><h3></h3><p></p><div class="dots">' + steps.map(function () { return '<i></i>'; }).join('') + '</div><div class="row"><button type="button" class="btn small skip"></button><span class="sp"></span><button type="button" class="btn small prev"></button><button type="button" class="btn small primary next"></button></div></div>';
    document.documentElement.appendChild(box);
    cur = { kind: kind, steps: steps, box: box, i: 0 };
    box.querySelector('.skip').textContent = T.skip; box.querySelector('.prev').textContent = T.prev;
    box.querySelector('.skip').onclick = function () { end(true); };
    box.querySelector('.prev').onclick = function () { show(cur.i - 1); };
    box.querySelector('.next').onclick = function () { cur.i < cur.steps.length - 1 ? show(cur.i + 1) : end(true); };
    addEventListener('resize', place); addEventListener('keydown', key, true);
    cur.timer = setInterval(function () {
      if (!cur) return;
      var busy = [].some.call(document.querySelectorAll('.mmodal,.tmodal,.mm-back,.ginvite'), shown);   // une question arrive (demande d'entrée, jeu…) : le guide s'efface
      if (busy || /^room/.test(cur.kind) !== inRoom()) end(false); else place();
    }, 300);
    show(0);
  }
  /* démarre seulement quand l'écran est prêt et libre, après deux vérifications calmes de suite */
  var calm = 0;
  function ready() {
    var h = document.documentElement;
    if (cur || document.hidden || h.classList.contains('boot-wait') || h.classList.contains('i18n-wait') || document.body.classList.contains('leaving')) return '';
    if ([].some.call(document.querySelectorAll('.mmodal,.tmodal,.mm-back,.ginvite,#fr-modal'), shown)) return '';
    if (document.getElementById('fr-page')) return !seen('friends') && find('#fr-me') ? 'friends' : '';
    if (inRoom()) return !seen('room') ? 'room' : !seen('roomacct') && find('#fr-invite') ? 'roomacct' : '';
    var home = document.getElementById('home');
    if ((seen('home') && (seen('acct') || !find('#home .fr-bell'))) || !home || home.classList.contains('p-invite') || location.hash.length > 1 || find('#rejoin') || !find('#create-next, #btn-create')) return '';
    return seen('home') ? 'acct' : 'home';
  }
  var last = '';
  setInterval(function () {
    var k = ready(); calm = k && k === last ? calm + 1 : 0; last = k;
    if (calm >= 2) { calm = 0; start(k); }
    var bottom = document.querySelector('#home .home-bottom');
    if (bottom && !bottom.querySelector('.tour-replay')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tour-replay'; b.textContent = T.replay;
      b.onclick = function () { ['home', 'room', 'acct', 'roomacct', 'friends'].forEach(function (k) { mark(k, false); }); };
      bottom.appendChild(b);
    }
  }, 700);
})();
