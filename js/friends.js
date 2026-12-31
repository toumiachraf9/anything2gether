/* Amis et notifications (comptes connectés seulement).
   friends.html : page complète (recherche, demandes, liste). Ailleurs : la cloche ouvre seulement les notifications (+ « inviter » dans une salle). */
(function () {
  var TXT = {
    fr: { back: 'Retour au salon…', here: 'Déjà ici', invCard: 't’invite dans sa salle', later: 'Ignorer', joining: 'Connexion à la salle…', slow: 'Cela peut prendre jusqu’à 30 secondes selon le réseau.', stop: 'Annuler', title: 'Amis', bell: 'Notifications', manage: 'Mes amis', invTitle: 'Inviter un ami', noFriend: 'Pas encore d’ami.', login: 'Connecte-toi pour ajouter des amis.', signin: 'Se connecter', wait: 'Chargement…', notif: 'Notifications', none: 'Aucune notification.', wants: 'veut être ton ami', inv: 't’invite dans sa salle', ok: 'Accepter', no: 'Refuser', join: 'Rejoindre',
      search: 'Chercher un pseudo (ou pseudo#CODE)', nores: 'Aucun résultat.', add: 'Ajouter', sent: 'Demande envoyée', cancel: 'Annuler', friend: 'Déjà ami', mine: 'Mon nom à partager', copy: 'Copier', copied: 'Copié',
      list: 'Mes amis', empty: 'Pas encore d’ami. Cherche un pseudo ci-dessus.', invite: 'Inviter', invited: 'Invité ✓', remove: 'Retirer', sure: 'Confirmer ?', hide: 'Ne pas apparaître dans la recherche',
      err: 'Impossible pour le moment. Réessaie plus tard.', ldAcct: 'Chargement de votre compte…', ldNotif: 'Chargement des notifications…', ldFriends: 'Chargement de vos amis…', ldName: 'Chargement de votre nom…', ldProf: 'Chargement du profil…', ldSearch: 'Recherche en cours…', ldBusy: 'Patientez…', info: 'Voir le profil', close: 'Fermer', since: 'Amis depuis le', unfriend: 'Retirer des amis', inviteRoom: 'Inviter' },
    en: { back: 'Going back to your room…', here: 'Already here', invCard: 'invites you to their room', later: 'Ignore', joining: 'Joining the room…', slow: 'This can take up to 30 seconds depending on the network.', stop: 'Cancel', title: 'Friends', bell: 'Notifications', manage: 'My friends', invTitle: 'Invite a friend', noFriend: 'No friends yet.', login: 'Sign in to add friends.', signin: 'Sign in', wait: 'Loading…', notif: 'Notifications', none: 'No notifications.', wants: 'wants to be your friend', inv: 'invites you to their room', ok: 'Accept', no: 'Decline', join: 'Join',
      search: 'Search a nickname (or nickname#CODE)', nores: 'No results.', add: 'Add', sent: 'Request sent', cancel: 'Cancel', friend: 'Already friends', mine: 'My name to share', copy: 'Copy', copied: 'Copied',
      list: 'My friends', empty: 'No friends yet. Search a nickname above.', invite: 'Invite', invited: 'Invited ✓', remove: 'Remove', sure: 'Confirm?', hide: 'Do not show me in search',
      err: 'Not possible right now. Try again later.', ldAcct: 'Loading your account…', ldNotif: 'Loading notifications…', ldFriends: 'Loading your friends…', ldName: 'Loading your name…', ldProf: 'Loading profile…', ldSearch: 'Searching…', ldBusy: 'Please wait…', info: 'View profile', close: 'Close', since: 'Friends since', unfriend: 'Unfriend', inviteRoom: 'Invite' },
    ar: { back: 'العودة إلى الغرفة…', here: 'موجود هنا', invCard: 'يدعوك إلى غرفته', later: 'تجاهل', joining: 'جارٍ دخول الغرفة…', slow: 'قد يستغرق الأمر حتى 30 ثانية حسب الشبكة.', stop: 'إلغاء', title: 'الأصدقاء', bell: 'الإشعارات', manage: 'أصدقائي', invTitle: 'ادعُ صديقًا', noFriend: 'لا يوجد أصدقاء بعد.', login: 'سجّل الدخول لإضافة أصدقاء.', signin: 'تسجيل الدخول', wait: 'جارٍ التحميل…', notif: 'الإشعارات', none: 'لا توجد إشعارات.', wants: 'يريد أن يكون صديقك', inv: 'يدعوك إلى غرفته', ok: 'قبول', no: 'رفض', join: 'انضمام',
      search: 'ابحث عن اسم مستعار', nores: 'لا توجد نتائج.', add: 'إضافة', sent: 'تم إرسال الطلب', cancel: 'إلغاء', friend: 'صديق بالفعل', mine: 'اسمي للمشاركة', copy: 'نسخ', copied: 'تم النسخ',
      list: 'أصدقائي', empty: 'لا يوجد أصدقاء بعد. ابحث عن اسم أعلاه.', invite: 'دعوة', invited: 'تمت الدعوة ✓', remove: 'حذف', sure: 'تأكيد؟', hide: 'عدم الظهور في البحث',
      err: 'تعذر ذلك الآن. حاول لاحقًا.', ldAcct: 'جارٍ تحميل حسابك…', ldNotif: 'جارٍ تحميل الإشعارات…', ldFriends: 'جارٍ تحميل أصدقائك…', ldName: 'جارٍ تحميل اسمك…', ldProf: 'جارٍ تحميل الملف…', ldSearch: 'جارٍ البحث…', ldBusy: 'انتظر…', info: 'عرض الملف الشخصي', close: 'إغلاق', since: 'أصدقاء منذ', unfriend: 'حذف الصديق', inviteRoom: 'دعوة' }
  };
  var LIFE = 30 * 60 * 1000;
  var user = null, card = null, data = { requests: [], sent: [], friends: [], invites: [] }, cards = {}, off = null, results = null, seq = 0, seen = null, invited = {}, broken = false, loaded = false, searching = false, authFailed = !!window.__a2gAuthFailed;
  function T(k) { var l = (document.documentElement.lang || 'en').slice(0, 2); return (TXT[l] || TXT.en)[k]; }
  var page = document.getElementById('fr-page'), authKnown = false;
  function api() { return window.a2gSocial; }
  function room() { return window.a2gRoom; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, fn, cls) { var b = el('button', 'btn small' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.addEventListener('click', function () { fn(b); }); return b; }

  function loading(key) { var d = el('div', 'fr-load'); d.setAttribute('role', 'status'); d.appendChild(el('span', 'fr-mini')); d.appendChild(el('span', '', T(key))); return d; }
  function busy(b) { b.disabled = true; b.textContent = ''; b.appendChild(el('span', 'fr-mini')); b.appendChild(el('span', '', ' ' + T('ldBusy'))); }
  var OKPIC = /^(data:image\/(jpeg|png|webp);base64,|https:\/\/lh3\.googleusercontent\.com\/)[^"')\s]+$/;
  function closeInfo() { var o = document.getElementById('fr-info'); if (o) o.remove(); }
  function showInfo(uid) {                 // fiche : photo agrandie, nom, code ; pour un ami : date, inviter (en salle), retirer
    var c = cards[uid]; if (!c) return;
    closeInfo();
    var ov = el('div', 'fr-ov'); ov.id = 'fr-info';
    var cd = el('div', 'fr-info-card'); cd.setAttribute('role', 'dialog'); cd.setAttribute('aria-modal', 'true'); cd.setAttribute('aria-label', c.name);
    var pic = el('span', 'fr-big');
    if (OKPIC.test(c.avatar)) pic.style.backgroundImage = 'url("' + c.avatar.replace(/=s96-c$/, '=s480-c') + '")';
    else pic.textContent = (c.name || '?').charAt(0).toUpperCase();
    var x = btn('✕', closeInfo, 'fr-x'); x.setAttribute('aria-label', T('close'));
    cd.appendChild(x); cd.appendChild(pic); cd.appendChild(el('b', '', c.name));
    var friend = data.friends.indexOf(uid) >= 0, at = (data.since || {})[uid], line = c.tag ? '#' + c.tag : '';
    if (friend && at) line += (line ? ' · ' : '') + T('since') + ' ' + new Date(at).toLocaleDateString(document.documentElement.lang || undefined);
    if (line) cd.appendChild(el('small', '', line));
    if (friend) {
      var acts = el('div', 'fr-btns'), tok = !page && room() && room().token && document.body.classList.contains('in-room') ? room().token() : '';
      acts.appendChild(btn(T('unfriend'), function () {
        closeInfo();                                          // confirmation avant de retirer
        window.a2gAsk('unfriend').then(function (ok) { if (ok) run(api().unfriend(uid)).catch(paint); });
      }, 'danger'));
      if (tok && !(room().here && room().here(uid))) {
        var done = Date.now() - (invited[uid + tok] || 0) < 20000;
        var ib = btn(done ? T('invited') : T('inviteRoom'), function (bt) {
          busy(bt);
          run(api().invite(uid, tok)).then(function () { invited[uid + tok] = Date.now(); closeInfo(); paint(); }, function () { closeInfo(); paint(); });
        }, 'primary');
        ib.disabled = done; acts.appendChild(ib);
      }
      cd.appendChild(acts);
    }
    ov.appendChild(cd); ov.addEventListener('click', function (e) { if (e.target === ov) closeInfo(); });
    (document.fullscreenElement || document.body).appendChild(ov); x.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeInfo(); });

  var css = el('style');
  css.textContent =
    '.fr-inv{min-width:40px;min-height:40px;padding:6px 9px}.fr-inv[hidden]{display:none}.fr-inv svg{width:20px;height:20px;display:block}.fr-bell{position:relative;min-width:40px;min-height:40px;padding:6px 9px}.fr-bell[hidden]{display:none}.fr-bell svg{width:20px;height:20px;display:block}' +
    '.fr-bell b{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#ff5d73;color:#fff;font-size:11px;line-height:18px;text-align:center}' +
    '.fr-back{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}.fr-back[hidden]{display:none}' +
    '.fr-box{width:100%;max-width:440px;max-height:90dvh;overflow:auto;background:#16181f;color:#f1f1f6;border:1px solid var(--accent);border-radius:16px;padding:14px;display:grid;gap:10px;align-content:start}' +
    '.fr-head{display:flex;justify-content:space-between;align-items:center}.fr-box h3{margin:6px 0 0;font-size:14px;color:var(--accent)}' +
    '.fr-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.fr-av{width:34px;height:34px;border-radius:50%;background:#2b2e3a center/cover;display:grid;place-items:center;font-weight:600;flex:none}' +
    '.fr-who{flex:1;min-width:120px;display:grid;overflow-wrap:anywhere}.fr-who small{color:#a9a9b8}.fr-muted{color:#a9a9b8;font-size:13px;margin:0}' +
    '.fr-box input[type=search]{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid #444a5c;background:#0f1116;color:inherit;font:inherit}' +
    '.fr-page{display:grid;gap:10px;align-content:start}.fr-page h3{margin:6px 0 0;font-size:14px;color:var(--accent)}.fr-page .fr-muted{color:var(--muted)}.fr-page .fr-who small{color:var(--muted)}' +
    '.fr-page input[type=search]{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:inherit;font:inherit}' +
    '.fr-page label.fr-row{flex-direction:row;flex-wrap:nowrap;align-items:center}.fr-page label.fr-row input{width:18px;height:18px;flex:none}' +
    '.fr-ov{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,7,12,.72);animation:frIn .25s ease both}' +
    '#fr-card{z-index:2147482000}#fr-wait{z-index:2147482500}' +
    '.fr-card{width:min(340px,100%);box-sizing:border-box;display:grid;gap:12px;justify-items:center;text-align:center;padding:24px 20px;border-radius:22px;background:var(--panel-solid,#161a22);color:var(--fg,#eee);border:2px solid var(--accent);box-shadow:0 20px 60px rgba(0,0,0,.55);animation:frPop .45s cubic-bezier(.2,1.4,.4,1) both;font-family:Poppins,Cairo,system-ui,sans-serif}' +
    '.fr-card .fr-av{width:84px;height:84px;font-size:32px;animation:frRing 1.4s ease-out infinite}.fr-card b{font-size:21px}.fr-card p{margin:0;font-size:15px;opacity:.85}.fr-card .btn{width:100%;font-family:inherit}.fr-card .btn.primary{font-size:17px;padding:14px}' +
    '.fr-spin{width:52px;height:52px;border-radius:50%;border:5px solid var(--line);border-top-color:var(--accent);animation:frTurn .8s linear infinite}' +
    '@keyframes frIn{from{opacity:0}}@keyframes frPop{from{transform:scale(.8) translateY(30px);opacity:0}}@keyframes frTurn{to{transform:rotate(360deg)}}@keyframes frRing{from{box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 70%,transparent)}to{box-shadow:0 0 0 18px transparent}}' +
    '@media (prefers-reduced-motion:reduce){.fr-ov,.fr-card,.fr-card .fr-av{animation:none}}' +
    /* bannière en haut, façon notification du téléphone */
    '#fr-wait{align-items:flex-start;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px;background:rgba(5,7,12,.35)}#fr-card{align-items:flex-end;padding:0;background:transparent;pointer-events:none}' +
    '.fr-card{pointer-events:auto;width:min(420px,100%);justify-items:stretch;text-align:start;padding:14px;gap:12px;border:1px solid rgba(255,255,255,.1);border-radius:24px;background:rgba(34,40,56,.97);color:#f3f5fa;box-shadow:0 14px 40px rgba(0,0,0,.65);animation:frDrop .4s cubic-bezier(.2,1.2,.4,1) both}' +
    '#fr-card .fr-card{width:min(480px,100%);max-height:92vh;overflow:auto;border-radius:28px 28px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom,0px));animation:frUp .4s cubic-bezier(.2,1,.4,1) both}@keyframes frUp{from{transform:translateY(100%)}to{transform:none}}' +
    '.fr-ban{display:flex;align-items:center;gap:12px}.fr-ban div{flex:1;min-width:0}.fr-ban b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fr-card .fr-ban p{font-size:13px;opacity:.7}' +
    '#fr-card .fr-ban{flex-direction:column;text-align:center}#fr-card .fr-ban div{flex:none;width:100%}#fr-card .fr-ban b{font-size:20px}' +
    '.fr-card .fr-av{width:52px;height:52px;font-size:21px;flex:none;animation:none}#fr-card .fr-av{width:96px;height:96px;font-size:38px;box-shadow:0 0 0 6px rgba(138,180,255,.2)}' +
    '@media (max-height:480px){#fr-card .fr-ban{flex-direction:row;text-align:start}#fr-card .fr-av{width:52px;height:52px;font-size:21px}}' +
    '.fr-btns{display:flex;gap:10px}.fr-card .fr-btns .btn,.fr-card .fr-btns .btn.primary{flex:1;width:auto;border-radius:99px;padding:12px;font-size:15px}' +
    '@media (prefers-reduced-motion:reduce){#fr-card .fr-card{animation:none}}' +
    '.fr-card .fr-spin{width:30px;height:30px;border-width:4px;flex:none}' +
    '@keyframes frDrop{from{transform:translateY(-120%);opacity:0}}@media (prefers-reduced-motion:reduce){.fr-card{animation:none}}' +
    /* menu déroulant sous le bouton, comme le menu du compte */
    '#fr-modal{display:block;padding:0;background:transparent}#fr-modal[hidden]{display:none}' +
    '#fr-modal .fr-box{position:fixed;margin:0;width:min(320px,calc(100vw - 24px));box-sizing:border-box;overflow:auto;padding:12px 14px;gap:10px;background:#1b1926;border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 44px rgba(0,0,0,.55);animation:frMenu .16s ease-out both}' +
    '#fr-modal .fr-head button{display:none}#fr-modal .fr-head b{font-size:15px}@keyframes frMenu{from{opacity:0;transform:translateY(-6px) scale(.97)}}' +
    '#fr-here{display:grid;gap:8px;flex:none;padding:6px 2px}#fr-here[hidden]{display:none}#fr-here h3{margin:0;font-size:13px;color:var(--accent)}#fr-here p{margin:0;font-size:13px;color:var(--muted)}' +
    '.fr-load{display:flex;align-items:center;gap:10px;font-size:13px;opacity:.8;padding:4px 0}.fr-mini{display:inline-block;flex:none;width:16px;height:16px;box-sizing:border-box;border-radius:50%;border:2px solid rgba(138,180,255,.25);border-top-color:var(--accent);animation:frTurn .8s linear infinite;vertical-align:middle}' +
    '.fr-av .fr-mini{width:20px;height:20px}.fr-tap{cursor:pointer}' +
    '#fr-info{z-index:2147482600}.fr-info-card{position:relative;width:min(320px,100%);box-sizing:border-box;display:grid;justify-items:center;gap:10px;text-align:center;padding:28px 20px 22px;border-radius:24px;background:#1b1f2c;color:#f3f5fa;border:1px solid var(--accent);box-shadow:0 20px 60px rgba(0,0,0,.6);animation:frPop .3s ease both}' +
    '.fr-big{width:min(220px,60vw);aspect-ratio:1;border-radius:50%;background:#2b2e3a center/cover;display:grid;place-items:center;font-size:72px;font-weight:600}.fr-info-card b{font-size:22px;overflow-wrap:anywhere}.fr-info-card small{font-size:15px;color:#a9a9b8}.fr-info-card .fr-x{position:absolute;top:10px;inset-inline-end:10px}' +
    '.fr-link{color:var(--accent);text-align:center;padding:6px}.fr-toast{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2001;background:#16181f;color:#f1f1f6;border:1px solid var(--accent);border-radius:12px;padding:10px 14px;max-width:90vw;cursor:pointer}';
  document.head.appendChild(css);

  /* ---- la cloche : accueil et salle ---- */
  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
  var bells = [];
  function makeBell(before) {
    if (!before) return null;
    var b = el('button', 'btn fr-bell'); b.type = 'button'; b.hidden = true; b.innerHTML = BELL; b.appendChild(el('b'));
    b.addEventListener('click', function () { open('notif', b); }); before.parentNode.insertBefore(b, before); bells.push(b);
    return b;
  }
  makeBell(document.getElementById('acct-btn'));
  var leave = document.getElementById('btn-leave'), rb = makeBell(leave);
  var mode = 'notif';
  if (rb) { rb.style.marginLeft = 'auto'; leave.style.marginLeft = '8px'; }
  /* « Inviter un ami » : un bloc en bas de l'onglet Personnes (app-3 le replace à chaque rafraîchissement de la liste) */
  var here = el('div', 'fr-here'), hereSig = ''; here.id = 'fr-here'; here.hidden = true;
  if (!page) window.a2gInviteEl = here;

  var back = el('div', 'fr-back'); back.id = 'fr-modal'; back.hidden = true;
  var box = el('div', page ? 'fr-page' : 'fr-box');
  var head = el('div', 'fr-head'), htitle = el('b'), hclose = btn('✕', close); head.appendChild(htitle); head.appendChild(hclose);
  var top = el('div'), input = el('input'), found = el('div'), bottom = el('div'), msg = el('p', 'fr-muted');
  input.type = 'search'; input.id = 'fr-search'; input.autocomplete = 'off'; input.maxLength = 30;
  top.style.display = bottom.style.display = found.style.display = 'grid'; top.style.gap = bottom.style.gap = found.style.gap = '10px';
  if (page) { [msg, top, input, found, bottom].forEach(function (n) { box.appendChild(n); }); page.appendChild(box); }
  else {
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); back.appendChild(box); document.body.appendChild(back);
    [head, msg, top, bottom].forEach(function (n) { box.appendChild(n); });
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !back.hidden) close(); });
  }
  var accMenu = document.getElementById('acct-profile'), accFr = null;     // « Mes amis » dans le menu du compte
  if (accMenu) {
    accFr = el('button', 'acct-item'); accFr.type = 'button'; accFr.id = 'acct-friends'; accFr.setAttribute('role', 'menuitem');
    accFr.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M18 8v6M15 11h6"/></svg>';
    accFr.appendChild(el('span'));
    accFr.addEventListener('click', function () { location.href = 'friends.html'; });
    accMenu.parentNode.insertBefore(accFr, accMenu.nextSibling);
  }
  var typeT = null;
  input.addEventListener('input', function () { clearTimeout(typeT); typeT = setTimeout(search, 400); });

  var anchor = null;
  function place() {
    if (page || back.hidden) return;
    var a = anchor && anchor.getClientRects().length ? anchor : [].filter.call(document.querySelectorAll('.fr-bell'), function (b) { return b.getClientRects().length; })[0];
    var w = box.offsetWidth, r = a ? a.getBoundingClientRect() : { bottom: 56, right: innerWidth - 12 };
    var top = Math.max(8, r.bottom + 8);
    box.style.top = top + 'px'; box.style.left = Math.max(12, Math.min(r.right - w, innerWidth - w - 12)) + 'px';
    box.style.maxHeight = Math.max(160, innerHeight - top - 12) + 'px';
  }
  window.addEventListener('resize', place);
  function open(m, a) { if (!user) return; mode = m || 'notif'; anchor = a || null; if (page) { window.scrollTo(0, 0); return; } msg.textContent = ''; (document.fullscreenElement || document.body).appendChild(back); back.hidden = false; paint(); place(); }
  function close() { back.hidden = true; }
  function fail() { msg.textContent = T('err'); }
  function run(p) { msg.textContent = ''; return Promise.resolve(p).catch(function (e) { console.warn('[amis]', e && e.code || e); fail(); throw e; }); }

  function search() {
    var q = input.value, n = ++seq;
    if (q.trim().length < 2) { results = null; searching = false; paint(); return; }
    searching = true; results = null; paint();
    api().search(q).then(function (r) {
      if (n !== seq) return;
      searching = false; results = r; r.forEach(function (c) { cards[c.uid] = c; }); paint();
    }).catch(function () { if (n !== seq) return; searching = false; paint(); fail(); });
  }
  function need(uid) {                     // fiche (pseudo, photo) d'un autre compte, lue une fois
    if (cards[uid] !== undefined) return;
    cards[uid] = null;
    api().card(uid).then(function (c) { cards[uid] = c || { uid: uid, name: '?', tag: '', avatar: '' }; paint(); }).catch(function () { delete cards[uid]; });
  }
  function who(uid, sub) {
    need(uid);
    var c = cards[uid], row = el('div', 'fr-row'), av = el('span', 'fr-av'), txt = el('span', 'fr-who');
    if (!c) { av.appendChild(el('span', 'fr-mini')); txt.appendChild(el('small', '', T('ldProf'))); }
    else {
      if (OKPIC.test(c.avatar)) av.style.backgroundImage = 'url("' + c.avatar + '")';
      else av.textContent = (c.name || '?').charAt(0).toUpperCase();
      txt.appendChild(el('span', '', c.name)); txt.appendChild(el('small', '', sub || (c.tag ? '#' + c.tag : '')));
      [av, txt].forEach(function (n) { n.classList.add('fr-tap'); n.title = T('info'); n.addEventListener('click', function () { showInfo(uid); }); });
      av.setAttribute('role', 'button'); av.setAttribute('aria-label', T('info') + ' : ' + c.name); av.tabIndex = 0;
      av.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showInfo(uid); } });
    }
    row.appendChild(av); row.appendChild(txt);
    return row;
  }
  function freshInvites() { var cur = room() && room().token ? room().token() : ''; return data.invites.filter(function (i) { return i.room !== cur && Date.now() - i.at < LIFE && /^[A-Za-z0-9]{12}$/.test(i.room) && data.friends.indexOf(i.from) >= 0; }); }

  function mount(n) { (document.fullscreenElement || document.body).appendChild(n); }
  /* grande carte quand on reçoit une invitation (la cloche seule passait inaperçue) */
  var cardEl = null, cardKey = '', skipped = {};
  function inviteUI() {
    var tok = room() && room().token ? room().token() : '';
    var i = freshInvites().filter(function (x) { return !skipped[x.from + x.at]; }).sort(function (a, b) { return b.at - a.at; })[0];
    var key = i ? i.from + i.at : '';
    if (key === cardKey && (!key || (cardEl && cardEl.isConnected))) return;
    if (cardEl) cardEl.remove(); cardEl = null; cardKey = '';
    if (!i || document.getElementById('fr-wait')) return;
    var c = cards[i.from];
    if (!c) { need(i.from); return; }          // la fiche arrive : paint() rappellera inviteUI
    cardKey = key;
    var ov = el('div', 'fr-ov'); ov.id = 'fr-card';
    var cd = el('div', 'fr-card'); cd.setAttribute('role', 'alertdialog'); cd.dir = document.documentElement.lang === 'ar' ? 'rtl' : 'ltr';
    var av = el('span', 'fr-av', c.avatar ? '' : (c.name || '?').charAt(0).toUpperCase()); if (c.avatar) av.style.backgroundImage = 'url("' + c.avatar.replace(/["\\\n]/g, '') + '")';
    var head = el('div', 'fr-ban'), who = el('div'), acts = el('div', 'fr-btns');
    who.appendChild(el('b', '', c.name)); who.appendChild(el('p', '', T('invCard'))); head.appendChild(av); head.appendChild(who);
    acts.appendChild(btn(T('later'), function () { skipped[key] = 1; inviteUI(); }));
    acts.appendChild(btn(T('join'), function () { skipped[key] = 1; inviteUI(); joinRoomOf(i); }, 'primary'));
    cd.appendChild(head); cd.appendChild(acts);
    ov.appendChild(cd); mount(ov); if (ov.id === 'fr-card') cardEl = ov;
    if (room() && room().warm) room().warm();
    try { if (navigator.vibrate) navigator.vibrate([150, 80, 150]); } catch (e) {}
  }
  /* attente pendant la connexion : visible jusqu'à l'entrée dans la salle (ou un message d'erreur) */
  function waiting(label) {
    if (document.getElementById('fr-wait')) return;
    var ov = el('div', 'fr-ov'); ov.id = 'fr-wait';
    var cd = el('div', 'fr-card'), p = el('p', '', label || T('joining')), slow = el('p', '', T('slow'));
    cd.setAttribute('role', 'status'); slow.hidden = true;
    var head = el('div', 'fr-ban'), who = el('div'); who.appendChild(p); who.appendChild(slow); head.appendChild(el('span', 'fr-spin')); head.appendChild(who); cd.appendChild(head);
    var acts = el('div', 'fr-btns'); acts.appendChild(btn(T('stop'), function () { location.assign('app.html' + location.search); })); cd.appendChild(acts);
    ov.appendChild(cd); mount(ov); if (ov.id === 'fr-card') cardEl = ov;
    var t0 = Date.now(), timer = setInterval(function () {
      var dt = Date.now() - t0, err = document.getElementById('home-error');
      var failed = dt > 1500 && err && err.textContent.trim() && !document.getElementById('btn-join').disabled;
      if (dt > 7000) slow.hidden = false;
      if (document.body.classList.contains('in-room') || failed || dt > 45000) { clearInterval(timer); ov.remove(); }
    }, 300);
  }

  var rj = document.getElementById('rejoin-go');   // « Retour au salon » : même attente que pour une invitation
  if (rj) rj.addEventListener('click', function () { waiting(T('back')); });

  function renderHere() {
    if (page) return;
    var tok = user && room() && room().token ? room().token() : '';
    here.hidden = !tok; if (!tok) { hereSig = ''; here.textContent = ''; return; }
    var rows = data.friends.map(function (uid) {
      need(uid);
      var c = cards[uid] || {}, inside = !!(room().here && room().here(uid)), done = Date.now() - (invited[uid + tok] || 0) < 20000;
      return { uid: uid, inside: inside, done: done, key: [uid, c.name, c.tag, (c.avatar || '').length, inside, done].join(',') };
    });
    var sig = [document.documentElement.lang, tok, broken].concat(rows.map(function (r) { return r.key; })).join('|');
    if (sig === hereSig && here.firstChild) return;      // rien de neuf : on ne reconstruit pas (évite de rater un toucher)
    hereSig = sig; here.textContent = '';
    here.appendChild(el('h3', '', T('invTitle')));
    if (broken) here.appendChild(el('p', 'fr-muted', T('err')));
    else if (!rows.length) here.appendChild(el('p', 'fr-muted', T('noFriend')));
    rows.forEach(function (r) {
      var row = who(r.uid);
      if (r.inside) row.appendChild(el('small', 'fr-muted', T('here')));
      else {
        var b = btn(r.done ? T('invited') : T('invite'), function (bt) {
          busy(bt);
          run(api().invite(r.uid, tok)).then(function () { invited[r.uid + tok] = Date.now(); renderHere(); }, function () { hereSig = ''; renderHere(); });
        }, 'primary');
        b.disabled = r.done; row.appendChild(b);
      }
      here.appendChild(row);
    });
  }

  function joinRoomOf(inv) {
    var tok = inv.room;
    api().dropInvite(inv.from);
    close();
    if (room() && room().token && room().token() === tok) return;
    if (page || document.body.classList.contains('in-room')) {   // depuis la page Amis ou une autre salle : on (re)charge l'application, puis on entre
      waiting();
      try { sessionStorage.setItem('a2g-invite', tok); sessionStorage.setItem('a2g-invite-name', user.name || ''); } catch (e) {}
      location.assign('app.html' + location.search);
    } else if (room() && room().joinInvite) { waiting(); room().joinInvite(tok, user.name); }
  }

  function paint() {
    var inv = freshInvites(), count = data.requests.length + inv.length;
    bells.forEach(function (b) {
      b.hidden = !user; b.title = T('bell'); b.setAttribute('aria-label', T('bell') + (count ? ' (' + count + ')' : ''));
      var n = b.querySelector('b'); n.textContent = count > 9 ? '9+' : String(count); n.hidden = !count;
    });
    renderHere();
    if (accFr) accFr.querySelector('span').textContent = T('manage');
    if (page) {
      var h = document.getElementById('fr-title'); if (h) h.textContent = T('title');
      input.hidden = !user;
      if (!user) {
        top.textContent = found.textContent = bottom.textContent = '';
        top.appendChild(authFailed ? el('p', 'fr-muted', T('err')) : authKnown ? el('p', 'fr-muted', T('login')) : loading('ldAcct'));
        if (authKnown) { var a = el('a', 'fr-link', T('signin')); a.href = 'login.html'; top.appendChild(a); }
        return;
      }
    } else if (back.hidden) return;
    if (broken) msg.textContent = T('err');   // ex. règles Firebase pas encore publiées : le dire au lieu d'afficher une liste vide
    var here = !page && document.body.classList.contains('in-room');
    htitle.textContent = T(mode === 'invite' ? 'invTitle' : 'notif'); hclose.setAttribute('aria-label', T('close')); input.placeholder = T('search'); box.dir = (document.documentElement.lang || '').slice(0, 2) === 'ar' ? 'rtl' : 'ltr';

    top.textContent = '';
    top.style.display = mode === 'invite' ? 'none' : 'grid';
    if (page) top.appendChild(el('h3', '', T('notif')));
    if (mode !== 'invite' && !count) top.appendChild(loaded || broken ? el('p', 'fr-muted', T('none')) : loading('ldNotif'));
    inv.forEach(function (i) {
      var row = who(i.from, T('inv'));
      row.appendChild(btn(T('join'), function () { joinRoomOf(i); }, 'primary'));
      row.appendChild(btn('✕', function (b) { busy(b); run(api().dropInvite(i.from)).catch(paint); }));
      top.appendChild(row);
    });
    data.requests.forEach(function (uid) {
      var row = who(uid, T('wants'));
      row.appendChild(btn(T('ok'), function (b) { busy(b); run(api().accept(uid)).catch(paint); }, 'primary'));
      row.appendChild(btn(T('no'), function (b) { busy(b); run(api().refuse(uid)).catch(paint); }));
      top.appendChild(row);
    });

    if (mode !== 'invite' && window.a2gPush) { var pr = window.a2gPush.row(); if (pr) top.appendChild(pr); }

    found.textContent = '';
    if (searching) found.appendChild(loading('ldSearch'));
    if (results) {
      if (!results.length) found.appendChild(el('p', 'fr-muted', T('nores')));
      results.forEach(function (c) {
        var row = who(c.uid);
        if (data.friends.indexOf(c.uid) >= 0) row.appendChild(el('small', 'fr-muted', T('friend')));
        else if (data.sent.indexOf(c.uid) >= 0) {
          row.appendChild(el('small', 'fr-muted', T('sent')));
          row.appendChild(btn(T('cancel'), function (b) { busy(b); run(api().cancel(c.uid)).catch(paint); }));
        } else row.appendChild(btn(T('add'), function (b) { busy(b); run(api().request(c.uid)).catch(paint); }, 'primary'));
        found.appendChild(row);
      });
    }

    bottom.textContent = '';
    var tok = here && room() && room().token ? room().token() : '';
    if (!page) {                                  // panneaux : « inviter » (salle) ou notifications ; la gestion des amis est sur la page
      if (mode === 'invite') {
        if (!tok) { close(); return; }
        if (!data.friends.length) bottom.appendChild(el('p', 'fr-muted', T('noFriend')));
      } else {
        return;
      }
    } else {
      bottom.appendChild(el('h3', '', T('list')));
      if (!data.friends.length) bottom.appendChild(loaded || broken ? el('p', 'fr-muted', T('empty')) : loading('ldFriends'));
    }
    data.friends.forEach(function (uid) {
      var row = who(uid);
      if (tok && room().here && room().here(uid)) row.appendChild(el('small', 'fr-muted', T('here')));
      else if (tok) {
        var done = Date.now() - (invited[uid + tok] || 0) < 20000;   // on peut réinviter après 20 s
        var ib = btn(done ? T('invited') : T('invite'), function (b) {
          busy(b);
          run(api().invite(uid, tok)).then(function () { invited[uid + tok] = Date.now(); paint(); }, function () { paint(); });
        }, 'primary');
        ib.disabled = !!done; row.appendChild(ib);
      }
      if (page) row.appendChild(btn(T('remove'), function (b) {       // deux touches pour éviter une suppression par erreur
        if (b.dataset.sure) { busy(b); run(api().unfriend(uid)).catch(paint); } else { b.dataset.sure = '1'; b.textContent = T('sure'); }
      }));
      bottom.appendChild(row);
    });
    if (page && !card && !broken) { bottom.appendChild(el('h3', '', T('mine'))); bottom.appendChild(loading('ldName')); }
    if (page && card) {
      bottom.appendChild(el('h3', '', T('mine')));
      var me = el('div', 'fr-row'); me.id = 'fr-me'; var full = card.name + '#' + card.tag;
      me.appendChild(el('span', 'fr-who', full));
      me.appendChild(btn(T('copy'), function (b) { if (navigator.clipboard) navigator.clipboard.writeText(full).then(function () { b.textContent = T('copied'); }, function () {}); }));
      bottom.appendChild(me);
      var lab = el('label', 'fr-row'); lab.id = 'fr-hidelab'; var ck = el('input'); ck.type = 'checkbox'; ck.id = 'fr-hide'; ck.checked = !!card.hidden;
      ck.addEventListener('change', function () { var on = ck.checked; card.hidden = on; run(api().setHidden(on)).catch(function () { card.hidden = !on; paint(); }); });
      lab.appendChild(ck); lab.appendChild(el('span', '', T('hide'))); bottom.appendChild(lab);
    }
  }

  function toast(text) {
    var t = el('div', 'fr-toast', text);
    t.addEventListener('click', function () { t.remove(); open('notif'); });
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 8000);
  }
  function announce() {                    // petit message quand une demande ou une invitation arrive
    var now = data.requests.map(function (u) { return { id: 'r' + u, uid: u, k: 'wants' }; })
      .concat(freshInvites().map(function (i) { return { id: 'i' + i.from + i.at, uid: i.from, k: 'inv' }; }));
    now.forEach(function (n) {
      if (seen && seen[n.id]) return;
      api().card(n.uid).then(function (c) { if (c) { cards[n.uid] = c; if (!page && back.hidden && n.k !== 'inv') toast(c.name + ' ' + T(n.k)); paint(); inviteUI(); } }).catch(function () {});
    });
    if (document.hidden && window.a2gPush) now.forEach(function (n) {
      if (seen && seen[n.id]) return;
      api().card(n.uid).then(function (c) { if (c) window.a2gPush.local(n.k === 'inv' ? 'inv' : 'req', c.name, n.uid); }).catch(function () {});
    });
    seen = seen || {}; now.forEach(function (n) { seen[n.id] = 1; });
  }

  var myUid = '', lastKey = '';
  function setUser(u) {
    user = u; authKnown = true; window.a2gUid = u ? u.uid : '';
    if (accFr) accFr.hidden = !u;
    if (!u) {
      if (off) off(); off = null; myUid = ''; lastKey = ''; card = null; cards = {}; results = null; seen = null; loaded = false; searching = false; closeInfo();
      data = { requests: [], sent: [], friends: [], invites: [] }; input.value = ''; close(); paint(); inviteUI(); return;
    }
    var key = u.uid + '|' + u.name + '|' + (u.avatar || '').length;
    if (!api() || u.profLoaded === false || key === lastKey) { paint(); return; }
    lastKey = key;
    paint();                              // indicateurs de chargement tout de suite
    api().ensureCard().then(function (c) {
      card = c; broken = false;
      if (myUid !== u.uid) {
        if (off) off(); myUid = u.uid; seen = null; loaded = false;
        off = api().watch(function (st) { data = st; loaded = true; announce(); paint(); inviteUI(); }, function () { broken = true; paint(); });
      }
      paint();
    }).catch(function (e) { lastKey = ''; broken = true; console.warn('[amis]', e && e.code || e); paint(); });
  }
  window.addEventListener('a2g-push', function () { paint(); });
  window.addEventListener('a2g-auth-failed', function () { authFailed = true; paint(); });
  window.addEventListener('a2g-user', function (e) { setUser(e.detail); });
  if (window.__a2gUser) setUser(window.__a2gUser);
  else if (page) paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setInterval(function () { paint(); inviteUI(); }, 60000);
  setInterval(function () { renderHere(); inviteUI(); }, 2500);     // « Déjà ici » à jour                     // les invitations expirent après 30 minutes

  // invitation acceptée depuis une autre salle : la page s'est rechargée, on entre maintenant
  var pend = null; if (!page) try { pend = sessionStorage.getItem('a2g-invite'); sessionStorage.removeItem('a2g-invite'); } catch (e) {}
  if (pend && room() && room().joinInvite) { waiting(); var n = ''; try { n = sessionStorage.getItem('a2g-invite-name') || JSON.parse(localStorage.getItem('a2g-mine') || '{}').name || ''; sessionStorage.removeItem('a2g-invite-name'); } catch (e) {} room().joinInvite(pend, n); }
})();
