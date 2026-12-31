/* Page « Mon profil » : autonome (ses propres textes fr / en / ar), même compte que l'application. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var D = {
    en: { theme_def_btn: 'Reset to default theme', theme_def_ok: 'Default theme restored.', theme_def_err: "Couldn't restore the default theme.", rec_h: 'Recent rooms', rec_go: 'Open', rec_note: 'Opens the app with the room ID filled in. You still need the code.', lang_row: 'Language', lang_hint: 'Change it with the selector at the top of the app.', last_in: 'Last sign-in', del_h: 'Delete account', del_p: 'This permanently deletes your account and your saved profile and theme. This cannot be undone.', del_btn: 'Delete my account', del_yes: 'Yes, delete everything', del_cancel: 'Cancel', del_done: 'Account deleted.', del_err: "Couldn't delete the account. Try again.", del_recent: 'For security, sign out and sign back in, then try again.', title: 'My profile', back: 'Back', h_prof: 'Profile', h_theme: 'Theme', h_acct: 'Account', nick: 'Nickname', save: 'Save changes', saving: 'Saving…', saved: 'Profile saved.', save_err: "Couldn't save. Check your connection and try again.",
      photo: 'Change photo', photo_rm: 'Remove photo', photo_bad: "That file isn't a valid image.", photo_pend: 'New photo ready. Save to keep it.',
      theme_p: 'Save the colors you picked on the home screen to your account, so they follow you on every device.', theme_btn: 'Save my theme', theme_ok: 'Theme saved to your account.', theme_err: "Couldn't save the theme.",
      email: 'E-mail', via: 'Signed in with', pic: 'Photo', created: 'Member since', google: 'Google', mail: 'E-mail and password', pic_google: 'Google', pic_custom: 'Custom', pic_none: 'None',
      reset: 'Change password', reset_ok: 'Reset e-mail sent. Check your inbox.', reset_err: "Couldn't send the e-mail. Try again in a moment.", out: 'Log out', out_q: 'Do you really want to log out?', out_no: 'Cancel', wp_skip: "Theme saved. This background is too large to be saved to your account; it stays usable on this device.", pw_p: "Your account is linked to Google. Add a password to also log in with your e-mail.", pw_ph: "At least 6 characters", pw_btn: "Save password", pw_ok: "Password saved. You can now log in with your e-mail.", pw_short: "Use at least 6 characters.", pw_recent: "For security, log out, log back in with Google, and try again.", pw_err: "Couldn't save the password. Check your connection and try again.",
      err_t: "We couldn't load your account. Check your connection and try again.", retry: 'Try again', home: 'Back to the app', guest_t: 'You are not signed in.', guest_btn: 'Sign in' },
    fr: { theme_def_btn: 'Rétablir le thème par défaut', theme_def_ok: 'Thème par défaut rétabli.', theme_def_err: 'Impossible de rétablir le thème par défaut.', rec_h: 'Salles récentes', rec_go: 'Ouvrir', rec_note: "Ouvrez l'application avec l'ID de la salle rempli. Il vous faut encore le code.", lang_row: 'Langue', lang_hint: "Changez-la avec le sélecteur en haut de l'application.", last_in: 'Dernière connexion', del_h: 'Supprimer le compte', del_p: "Cela supprime définitivement votre compte, votre profil et votre thème enregistrés. Action irréversible.", del_btn: 'Supprimer mon compte', del_yes: 'Oui, tout supprimer', del_cancel: 'Annuler', del_done: 'Compte supprimé.', del_err: "Impossible de supprimer le compte. Réessayez.", del_recent: 'Pour des raisons de sécurité, déconnectez-vous puis reconnectez-vous, et réessayez.', title: 'Mon profil', back: 'Retour', h_prof: 'Profil', h_theme: 'Thème', h_acct: 'Compte', nick: 'Pseudo', save: 'Enregistrer', saving: 'Enregistrement…', saved: 'Profil enregistré.', save_err: "Impossible d'enregistrer. Vérifiez votre connexion et réessayez.",
      photo: 'Changer la photo', photo_rm: 'Retirer la photo', photo_bad: "Ce fichier n'est pas une image valide.", photo_pend: 'Nouvelle photo prête. Enregistrez pour la garder.',
      theme_p: "Enregistrez sur votre compte les couleurs choisies sur l'écran d'accueil pour les retrouver sur tous vos appareils.", theme_btn: 'Enregistrer mon thème', theme_ok: 'Thème enregistré sur votre compte.', theme_err: "Impossible d'enregistrer le thème.",
      email: 'E-mail', via: 'Connexion par', pic: 'Photo', created: 'Membre depuis', google: 'Google', mail: 'E-mail et mot de passe', pic_google: 'Google', pic_custom: 'Personnalisée', pic_none: 'Aucune',
      reset: 'Changer le mot de passe', reset_ok: 'E-mail de réinitialisation envoyé. Vérifiez votre boîte de réception.', reset_err: "Impossible d'envoyer l'e-mail. Réessayez dans un instant.", out: 'Se déconnecter', out_q: "Voulez-vous vraiment vous déconnecter ?", out_no: 'Annuler', wp_skip: "Thème enregistré. Ce fond est trop grand pour être enregistré sur votre compte ; il reste utilisable sur cet appareil.", pw_p: "Votre compte est lié à Google. Ajoutez un mot de passe pour vous connecter aussi avec votre e-mail.", pw_ph: "Au moins 6 caractères", pw_btn: "Enregistrer le mot de passe", pw_ok: "Mot de passe enregistré. Vous pouvez maintenant vous connecter avec votre e-mail.", pw_short: "Utilisez au moins 6 caractères.", pw_recent: "Pour des raisons de sécurité, déconnectez-vous, reconnectez-vous avec Google, puis réessayez.", pw_err: "Impossible d'enregistrer le mot de passe. Vérifiez votre connexion et réessayez.",
      err_t: "Impossible de charger votre compte. Vérifiez votre connexion et réessayez.", retry: 'Réessayer', home: "Retour à l'application", guest_t: "Vous n'êtes pas connecté.", guest_btn: 'Se connecter' },
    ar: { theme_def_btn: 'استعادة المظهر الافتراضي', theme_def_ok: 'تمت استعادة المظهر الافتراضي.', theme_def_err: 'تعذّر استعادة المظهر الافتراضي.', rec_h: 'الغرف الأخيرة', rec_go: 'فتح', rec_note: 'يفتح التطبيق مع تعبئة رقم الغرفة. ما زلت تحتاج الرمز.', lang_row: 'اللغة', lang_hint: 'غيّرها من القائمة في أعلى التطبيق.', last_in: 'آخر تسجيل دخول', del_h: 'حذف الحساب', del_p: 'سيؤدي هذا إلى حذف حسابك والملف الشخصي والمظهر المحفوظ نهائيًا. لا يمكن التراجع عن ذلك.', del_btn: 'حذف حسابي', del_yes: 'نعم، احذف كل شيء', del_cancel: 'إلغاء', del_done: 'تم حذف الحساب.', del_err: 'تعذّر حذف الحساب. أعد المحاولة.', del_recent: 'لأسباب أمنية، سجّل الخروج ثم ادخل مجددًا وأعد المحاولة.', title: 'ملفي الشخصي', back: 'رجوع', h_prof: 'الملف الشخصي', h_theme: 'المظهر', h_acct: 'الحساب', nick: 'الاسم المستعار', save: 'حفظ التغييرات', saving: 'جارٍ الحفظ…', saved: 'تم حفظ الملف الشخصي.', save_err: 'تعذّر الحفظ. تحقّق من اتصالك وأعد المحاولة.',
      photo: 'تغيير الصورة', photo_rm: 'إزالة الصورة', photo_bad: 'هذا الملف ليس صورة صالحة.', photo_pend: 'الصورة الجديدة جاهزة. احفظ للاحتفاظ بها.',
      theme_p: 'احفظ في حسابك الألوان التي اخترتها في الشاشة الرئيسية لتجدها على كل أجهزتك.', theme_btn: 'حفظ مظهري', theme_ok: 'تم حفظ المظهر في حسابك.', theme_err: 'تعذّر حفظ المظهر.',
      email: 'البريد الإلكتروني', via: 'طريقة الدخول', pic: 'الصورة', created: 'عضو منذ', google: 'Google', mail: 'البريد وكلمة المرور', pic_google: 'Google', pic_custom: 'مخصّصة', pic_none: 'لا يوجد',
      reset: 'تغيير كلمة المرور', reset_ok: 'تم إرسال رسالة إعادة التعيين. تحقّق من بريدك.', reset_err: 'تعذّر إرسال الرسالة. أعد المحاولة بعد قليل.', out: 'تسجيل الخروج', out_q: 'هل تريد تسجيل الخروج فعلاً؟', out_no: 'إلغاء', wp_skip: "تم حفظ المظهر. هذه الخلفية كبيرة جداً لحفظها في حسابك؛ ستبقى متاحة على هذا الجهاز.", pw_p: "حسابك مرتبط بـ Google. أضف كلمة مرور لتسجيل الدخول أيضاً بالبريد الإلكتروني.", pw_ph: "6 أحرف على الأقل", pw_btn: "حفظ كلمة المرور", pw_ok: "تم حفظ كلمة المرور. يمكنك الآن تسجيل الدخول بالبريد الإلكتروني.", pw_short: "استخدم 6 أحرف على الأقل.", pw_recent: "لأسباب أمنية، سجّل الخروج ثم ادخل بحساب Google وأعد المحاولة.", pw_err: "تعذّر حفظ كلمة المرور. تحقّق من اتصالك وأعد المحاولة.",
      err_t: 'تعذّر تحميل حسابك. تحقّق من اتصالك وأعد المحاولة.', retry: 'إعادة المحاولة', home: 'العودة إلى التطبيق', guest_t: 'لم تسجّل الدخول.', guest_btn: 'تسجيل الدخول' }
  };
  var lang = 'en';
  try { var sv = localStorage.getItem('a2g-lang'); if (sv && D[sv]) lang = sv; else { var nv = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase(); if (D[nv]) lang = nv; } } catch (e) {}
  var T = D[lang];
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = 'anything2gether';
  window.addEventListener('storage', function (e) { if (e.key === 'a2g-lang' && D[e.newValue] && e.newValue !== lang) location.reload(); });

  var acct = null, pending = null, removePhoto = false, dirty = false, settled = false, loaded = false;
  var KEY = 'a2g-acct';
  function hint() { try { var h = JSON.parse(localStorage.getItem(KEY) || 'null'); return h && h.u ? h.u : null; } catch (e) { return null; } }
  function setHint(u) { try { localStorage.setItem(KEY, JSON.stringify({ u: u ? { uid: u.uid, name: u.name, email: u.email, avatar: u.avatar && u.avatar.length < 3000 ? u.avatar : '' } : null })); } catch (e) {} }

  function txt() {
    $('pf-del-h').textContent = T.del_h; $('pf-del-p').textContent = T.del_p; $('pf-del').textContent = T.del_btn;
    $('pf-rec-h').textContent = T.rec_h; $('pf-rec-note').textContent = T.rec_note;
    $('pf-del-yes').textContent = T.del_yes; $('pf-del-no').textContent = T.del_cancel;
    $('pf-title').textContent = T.title; $('pf-back').setAttribute('aria-label', T.close || T.back); $('pf-back').title = T.close || T.back;
    $('pf-h-prof').textContent = T.h_prof; $('pf-h-theme').textContent = T.h_theme; $('pf-h-acct').textContent = T.h_acct;
    $('pf-l-name').textContent = T.nick; $('prof-save').textContent = T.save;
    $('pf-cam').title = T.photo; $('pf-cam').setAttribute('aria-label', T.photo); $('pf-rmphoto').textContent = T.photo_rm;
    $('pf-theme-p').textContent = T.theme_p; $('prof-theme-save').textContent = T.theme_btn; $('prof-theme-def').textContent = T.theme_def_btn;
    $('pf-pw-p').textContent = T.pw_p; $('pf-pw-set').textContent = T.pw_btn; $('pf-pw-new').placeholder = T.pw_ph;
    $('prof-reset').textContent = T.reset; $('pf-out').textContent = T.out; $('pf-out-q').textContent = T.out_q; $('pf-out-yes').textContent = T.out; $('pf-out-no').textContent = T.out_no;
    $('pf-err-t').textContent = T.err_t; $('pf-retry').textContent = T.retry; $('pf-err-home').textContent = T.home;
  }
  function initial(n) { n = (n || '').trim(); return n ? Array.from(n)[0].toUpperCase() : '·'; }
  function setStatus(id, msg, kind) { var e = $(id); e.textContent = msg || ''; e.className = 'pf-st' + (kind ? ' ' + kind : ''); }
  function busy(btn, on, label) { btn.classList.toggle('busy', !!on); btn.disabled = !!on; if (label) btn.textContent = label; }

  function showAvatar(src, name) {
    var img = $('prof-img'), face = $('pf-face');
    face.textContent = initial(name);
    if (!src) { img.hidden = true; img.removeAttribute('src'); return; }
    img.onload = function () { img.hidden = false; };
    img.onerror = function () { img.hidden = true; };
    if (img.getAttribute('src') !== src) { img.hidden = true; img.src = src; } else img.hidden = false;
  }
  var LANG_NAME = { fr: 'Français', en: 'English', ar: 'العربية' };
  function renderRecent() {
    var box = $('pf-rec-list'), card = $('pf-rec-card'); box.textContent = '';
    var ids = []; try { ids = JSON.parse(localStorage.getItem('a2g-history') || '[]'); } catch (e) {}
    ids = ids.map(function (x) { return x && typeof x === 'object' ? x.id : x; }).filter(function (x) { return /^[1-9][0-9]{8}$/.test(String(x)); }).slice(0, 5);
    card.hidden = !ids.length;
    ids.forEach(function (id) {
      var row = document.createElement('div'); row.className = 'pf-row';
      var a = document.createElement('span'); a.textContent = String(id).replace(/(\d{3})(?=\d)/g, '$1 ');
      var go = document.createElement('a'); go.className = 'pf-btn'; go.style.padding = '7px 12px'; go.style.fontSize = '13px';
      go.href = 'app.html?join=' + encodeURIComponent(id); go.textContent = T.rec_go;
      row.appendChild(a); row.appendChild(go); box.appendChild(row);
    });
  }
  function renderInfo() {
    renderRecent();
    var box = $('prof-info'); box.textContent = '';
    if (!acct) return;
    var d = null; try { d = acct.created ? new Date(acct.created).toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric' }) : ''; } catch (e) {}
    var li = null; try { li = acct.lastSignIn ? new Date(acct.lastSignIn).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' }) : ''; } catch (e) {}
    var rows = [[T.email, acct.email || '—'], [T.created, d || '—'], [T.last_in, li || '—'], [T.lang_row, LANG_NAME[lang] || 'English']];
    rows.forEach(function (r) {
      var row = document.createElement('div'); row.className = 'pf-row';
      var a = document.createElement('span'); a.textContent = r[0];
      var b = document.createElement('span'); b.textContent = r[1];
      row.appendChild(a); row.appendChild(b); box.appendChild(row);
    });
    $('prof-reset').hidden = !acct.hasPassword || !acct.email;
    $('pf-pw-box').hidden = !!acct.hasPassword || acct.provider !== 'google.com' || !acct.email;
  }
  function fill(u, partial) {
    acct = u;
    var name = u.name || '', avatar = pending !== null ? pending : (removePhoto ? '' : u.avatar);
    $('pf-hname').textContent = name; $('pf-hmail').textContent = u.email || '';
    showAvatar(avatar, name);
    if (!dirty) { $('prof-name').value = name; $('pf-count').textContent = Array.from(name).length + '/20'; }
    $('pf-rmphoto').hidden = !(pending || (u.avatar && !u.googlePhoto && !removePhoto));
    renderInfo();
    if (!partial) {
      loaded = true;
      $('pf-main').classList.remove('pf-loading');
      $('prof-name').disabled = false; $('prof-save').disabled = false; $('prof-theme-save').disabled = false; $('prof-theme-def').disabled = false;
    }
  }

  // état de départ : on affiche tout de suite ce que l'on sait (cache local), le reste arrive avec Firebase
  txt();
  var h0 = hint();
  if (h0) { $('pf-hname').textContent = h0.name || ''; $('pf-hmail').textContent = h0.email || ''; showAvatar(h0.avatar, h0.name); $('prof-name').value = h0.name || ''; }
  else $('pf-face').textContent = '';

  function showError() {
    if (settled) return; settled = true;
    $('pf-main').hidden = true; $('pf-err').hidden = false;
  }
  var timer = setTimeout(function () { if (!loaded) showError(); }, 12000);
  window.addEventListener('a2g-auth-failed', function () { if (!loaded) { clearTimeout(timer); showError(); } });

  function onUser(u) {
    if (u === undefined) return;
    if (!u) {                       // déconnecté (confirmé par Firebase) : retour à l'application
      clearTimeout(timer); setHint(null); location.replace('app.html'); return;
    }
    clearTimeout(timer); settled = true; $('pf-err').hidden = true; $('pf-main').hidden = false;
    var partial = u.profLoaded === false;
    if (!partial) setHint(u);
    fill(u, partial);
  }
  window.addEventListener('a2g-user', function (e) { onUser(e.detail); });
  if (window.__a2gUser !== undefined) onUser(window.__a2gUser);

  $('pf-retry').addEventListener('click', function () { location.reload(); });

  // photo : recadrée au centre et réduite à 128 px avant l'envoi
  function resizeAvatar(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var S = 128, c = document.createElement('canvas'); c.width = S; c.height = S;
          var side = Math.min(im.width, im.height), sx = (im.width - side) / 2, sy = (im.height - side) / 2;
          c.getContext('2d').drawImage(im, sx, sy, side, side, 0, 0, S, S);
          var url = c.toDataURL('image/webp', 0.85);
          if (url.indexOf('data:image/webp') !== 0) url = c.toDataURL('image/jpeg', 0.85);
          res(url);
        };
        im.onerror = function () { rej(new Error('image')); };
        im.src = fr.result;
      };
      fr.onerror = function () { rej(new Error('file')); };
      fr.readAsDataURL(file);
    });
  }
  $('pf-cam').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('prof-file').click(); } });
  $('prof-file').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f || !acct) return;
    resizeAvatar(f).then(function (url) { pending = url; removePhoto = false; fill(acct, false); setStatus('prof-msg', T.photo_pend); })
      .catch(function () { setStatus('prof-msg', T.photo_bad, 'err'); });
  });
  $('pf-rmphoto').addEventListener('click', function () {
    pending = null; removePhoto = true; if (acct) fill(acct, false); setStatus('prof-msg', T.photo_pend);
  });
  $('prof-name').addEventListener('input', function () { dirty = true; $('pf-count').textContent = Array.from(this.value).length + '/20'; });

  $('prof-save').addEventListener('click', function () {
    if (!window.a2gAuth || !acct || !loaded) return;
    var btn = this, keep = acct.avatar && acct.avatar.indexOf('data:') === 0 ? acct.avatar : '';
    var av = pending !== null ? pending : (removePhoto ? '' : keep);
    busy(btn, true, T.saving); setStatus('prof-msg', '');
    window.a2gAuth.saveProfile($('prof-name').value, av)
      .then(function () { pending = null; removePhoto = false; dirty = false; busy(btn, false, T.save); setStatus('prof-msg', T.saved, 'ok'); })
      .catch(function () { busy(btn, false, T.save); setStatus('prof-msg', T.save_err, 'err'); });
  });
  $('pf-pw-set').addEventListener('click', function () {
    var pw = $('pf-pw-new').value, btn = this;
    if (pw.length < 6) { setStatus('pf-pw-msg', T.pw_short, 'err'); return; }
    if (!window.a2gAuth || !window.a2gAuth.setPassword) return;
    busy(btn, true); setStatus('pf-pw-msg', '');
    window.a2gAuth.setPassword(pw).then(function () { busy(btn, false); $('pf-pw-new').value = ''; setStatus('prof-reset-msg', T.pw_ok, 'ok'); }, function (e) {
      busy(btn, false);
      var code = e && e.code;
      setStatus('pf-pw-msg', code === 'auth/requires-recent-login' ? T.pw_recent : code === 'auth/weak-password' ? T.pw_short : T.pw_err, 'err');
    });
  });
  $('prof-reset').addEventListener('click', function () {
    if (!window.a2gAuth || !acct || !acct.email) return;
    var btn = this; busy(btn, true); setStatus('prof-reset-msg', '');
    window.a2gAuth.reset(acct.email)
      .then(function () { busy(btn, false); setStatus('prof-reset-msg', T.reset_ok, 'ok'); })
      .catch(function () { busy(btn, false); setStatus('prof-reset-msg', T.reset_err, 'err'); });
  });
  $('prof-theme-save').addEventListener('click', function () {
    var btn = this, raw = null;
    try { raw = localStorage.getItem('samaraf-theme'); } catch (e) {}
    if (!window.a2gAuth || !acct) return;
    busy(btn, true); setStatus('prof-theme-msg', '');
    var wpd = null; try { wpd = localStorage.getItem('samaraf-wp'); } catch (e) {}
    window.a2gAuth.saveTheme(raw || '{}', wpd || '')
      .then(function (r) { busy(btn, false); setStatus('prof-theme-msg', r && r.wallpaperSkipped ? T.wp_skip : T.theme_ok, 'ok'); })
      .catch(function () { busy(btn, false); setStatus('prof-theme-msg', T.theme_err, 'err'); });
  });
  // thème par défaut du site (Nuit) : rétabli sur cet appareil, puis enregistré sur le compte s'il est connecté
  var THEME_DEFAULT = { amb: true, ambSet: 'ocean', c: ['#0b0d11', '#1c1f26', '#2a2e38'], a: 170, ac: '#f4f5f7', d: 20, p: 50, fit: 'cover', ts: 0, wpId: '', sync: true };
  $('prof-theme-def').addEventListener('click', function () {
    var btn = this, now = Date.now(), json = JSON.stringify(Object.assign({}, THEME_DEFAULT, { ts: now }));
    try { localStorage.setItem('samaraf-theme', json); localStorage.setItem('samaraf-theme-ts', String(now)); localStorage.removeItem('samaraf-wp'); } catch (e) {}
    window.dispatchEvent(new Event('a2g-theme-bg'));
    if (!window.a2gAuth || !acct) { setStatus('prof-theme-msg', T.theme_def_ok, 'ok'); return; }
    busy(btn, true); setStatus('prof-theme-msg', '');
    window.a2gAuth.saveTheme(json, '')
      .then(function () { busy(btn, false); setStatus('prof-theme-msg', T.theme_def_ok, 'ok'); })
      .catch(function () { busy(btn, false); setStatus('prof-theme-msg', T.theme_def_err, 'err'); });
  });
  $('pf-del').addEventListener('click', function () { $('pf-del-box').hidden = false; this.hidden = true; $('pf-del-no').focus(); });
  $('pf-del-no').addEventListener('click', function () { $('pf-del-box').hidden = true; $('pf-del').hidden = false; $('pf-del').focus(); });
  $('pf-del-yes').addEventListener('click', function () {
    if (!window.a2gAuth || !window.a2gAuth.deleteAccount) return;
    var btn = this; busy(btn, true); setStatus('pf-del-msg', '');
    window.a2gAuth.deleteAccount().then(function () { setHint(null); location.replace('app.html'); })
      .catch(function (e) { busy(btn, false); setStatus('pf-del-msg', e && e.code === 'auth/requires-recent-login' ? T.del_recent : T.del_err, 'err'); });
  });
  $('pf-out').addEventListener('click', function () { $('pf-out-box').hidden = false; this.hidden = true; $('pf-out-no').focus(); });
  $('pf-out-no').addEventListener('click', function () { $('pf-out-box').hidden = true; $('pf-out').hidden = false; $('pf-out').focus(); });
  $('pf-out-yes').addEventListener('click', function () {
    var btn = this; busy(btn, true);
    var done = function () { setHint(null); location.replace('app.html'); };
    if (window.a2gAuth && window.a2gAuth.out) window.a2gAuth.out().then(done, done); else done();
  });
})();

/* lien vers la page « Mes amis » */
(function () {
  var a = document.getElementById('pf-friends'); if (!a) return;
  a.textContent = { fr: 'Mes amis', ar: 'أصدقائي' }[(document.documentElement.lang || 'en').slice(0, 2)] || 'My friends';
})();
