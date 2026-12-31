/* Volet de réglages à gauche (bouton ≡) : thème, langue, réglages de la salle (hôte), lecture, réactions, données.
   S'appuie sur window.a2gRoom (js/app-3.js). Aucun réglage ne change le comportement tant qu'il n'est pas activé. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var R = function () { return window.a2gRoom || null; };

  /* ---------- textes ---------- */
  var L = {
    fr: {
      menu: 'Menu et réglages', title: 'Réglages', close: 'Fermer', help: 'Comment ça marche',
      s_look: 'Apparence', theme: '🎨 Thème et fond d\u2019écran', lang: 'Langue', chatsize: 'Taille du texte du chat',
      s_room: 'Réglages de la salle', host_only: 'Réservé à l\u2019hôte',
      c_content: 'Seul l\u2019hôte choisit le contenu', c_content_h: 'Vidéo, YouTube, livre : les autres peuvent proposer un lien YouTube.',
      c_control: 'Seul l\u2019hôte contrôle la lecture', c_control_h: 'Lecture, pause, avance rapide et vitesse.',
      c_games: 'Seul l\u2019hôte lance un jeu', c_games_h: 'Les autres peuvent rejoindre une partie.',
      c_lock: 'Verrouiller la salle', c_lock_h: 'Plus personne de nouveau ne peut entrer.',
      c_approve: 'Accepter chaque nouvel arrivant', c_approve_h: 'Vous validez chaque entrée.',
      people: 'Personnes dans la salle', kick: 'Retirer', nobody: 'Personne d\u2019autre pour le moment.', kick_q: 'Retirer cette personne de la salle ?',
      s_host_rules: 'Réglages de l\u2019hôte', r_content: 'Le contenu est choisi par l\u2019hôte.', r_control: 'La lecture est contrôlée par l\u2019hôte.', r_games: 'Seul l\u2019hôte lance les jeux.', r_lock: 'La salle est verrouillée.', r_none: 'Aucune restriction.',
      propose: 'Proposer une vidéo YouTube', propose_ph: 'Collez un lien YouTube', propose_go: 'Proposer', propose_ok: 'Proposition envoyée à l\u2019hôte.', propose_bad: 'Lien YouTube non reconnu.',
      s_play: 'Lecture', speed: 'Vitesse de lecture', speed_h: 'Partagée avec toute la salle.', subs: 'Ajouter des sous-titres (.srt, .vtt)', chat_toggle: 'Masquer / afficher le chat', chat_sound: 'Son des nouveaux messages', resume: 'Proposer de reprendre où vous vous étiez arrêtés',
      s_fx: 'Réactions', fx_show: 'Afficher les réactions des autres', fx_hint: 'Dans le chat, touche un emoji le champ vide pour le faire flotter.',
      s_data: 'Données', clear_hist: 'Effacer les salles récentes', cleared: 'Historique effacé.', install: 'Installer l\u2019application',
      resume_q: 'Reprendre à', resume_yes: 'Reprendre', resume_no: 'Non', react: 'Réagir'
    },
    en: {
      menu: 'Menu and settings', title: 'Settings', close: 'Close', help: 'How it works',
      s_look: 'Appearance', theme: '🎨 Theme and wallpaper', lang: 'Language', chatsize: 'Chat text size',
      s_room: 'Room settings', host_only: 'Host only',
      c_content: 'Only the host picks the content', c_content_h: 'Video, YouTube, book: others can suggest a YouTube link.',
      c_control: 'Only the host controls playback', c_control_h: 'Play, pause, seek and speed.',
      c_games: 'Only the host starts a game', c_games_h: 'Others can still join a game.',
      c_lock: 'Lock the room', c_lock_h: 'No new person can come in.',
      c_approve: 'Approve every new arrival', c_approve_h: 'You accept each entry.',
      people: 'People in the room', kick: 'Remove', nobody: 'Nobody else yet.', kick_q: 'Remove this person from the room?',
      s_host_rules: 'Host settings', r_content: 'The host picks the content.', r_control: 'The host controls playback.', r_games: 'Only the host starts games.', r_lock: 'The room is locked.', r_none: 'No restrictions.',
      propose: 'Suggest a YouTube video', propose_ph: 'Paste a YouTube link', propose_go: 'Suggest', propose_ok: 'Suggestion sent to the host.', propose_bad: 'YouTube link not recognised.',
      s_play: 'Playback', speed: 'Playback speed', speed_h: 'Shared with the whole room.', subs: 'Add subtitles (.srt, .vtt)', chat_toggle: 'Hide / show the chat', chat_sound: 'New message sound', resume: 'Offer to resume where you stopped',
      s_fx: 'Reactions', fx_show: 'Show other people\u2019s reactions', fx_hint: 'In the chat, tap an emoji with an empty message box to float it.',
      s_data: 'Data', clear_hist: 'Clear recent rooms', cleared: 'History cleared.', install: 'Install the app',
      resume_q: 'Resume at', resume_yes: 'Resume', resume_no: 'No', react: 'React'
    },
    ar: {
      menu: 'القائمة والإعدادات', title: 'الإعدادات', close: 'إغلاق', help: 'كيف يعمل',
      s_look: 'المظهر', theme: '🎨 السمة والخلفية', lang: 'اللغة', chatsize: 'حجم نص الدردشة',
      s_room: 'إعدادات الغرفة', host_only: 'للمضيف فقط',
      c_content: 'المضيف وحده يختار المحتوى', c_content_h: 'فيديو، يوتيوب، كتاب: يمكن للآخرين اقتراح رابط يوتيوب.',
      c_control: 'المضيف وحده يتحكم في التشغيل', c_control_h: 'تشغيل، إيقاف، تقديم وسرعة.',
      c_games: 'المضيف وحده يبدأ اللعبة', c_games_h: 'يمكن للآخرين الانضمام إلى لعبة.',
      c_lock: 'قفل الغرفة', c_lock_h: 'لا يمكن لأي شخص جديد الدخول.',
      c_approve: 'قبول كل قادم جديد', c_approve_h: 'أنت توافق على كل دخول.',
      people: 'الأشخاص في الغرفة', kick: 'إزالة', nobody: 'لا أحد آخر حتى الآن.', kick_q: 'إزالة هذا الشخص من الغرفة؟',
      s_host_rules: 'إعدادات المضيف', r_content: 'المضيف يختار المحتوى.', r_control: 'المضيف يتحكم في التشغيل.', r_games: 'المضيف وحده يبدأ الألعاب.', r_lock: 'الغرفة مقفلة.', r_none: 'لا توجد قيود.',
      propose: 'اقتراح فيديو يوتيوب', propose_ph: 'الصق رابط يوتيوب', propose_go: 'اقتراح', propose_ok: 'تم إرسال الاقتراح إلى المضيف.', propose_bad: 'رابط يوتيوب غير معروف.',
      s_play: 'التشغيل', speed: 'سرعة التشغيل', speed_h: 'مشتركة مع الغرفة كلها.', subs: 'إضافة ترجمة (.srt, .vtt)', chat_toggle: 'إخفاء / إظهار الدردشة', chat_sound: 'صوت الرسائل الجديدة', resume: 'اقتراح المتابعة من حيث توقفتم',
      s_fx: 'التفاعلات', fx_show: 'إظهار تفاعلات الآخرين', fx_hint: 'في الدردشة، اضغط رمزاً تعبيرياً والحقل فارغ ليطفو.',
      s_data: 'البيانات', clear_hist: 'مسح الغرف الأخيرة', cleared: 'تم مسح السجل.', install: 'تثبيت التطبيق',
      resume_q: 'المتابعة من', resume_yes: 'متابعة', resume_no: 'لا', react: 'تفاعل'
    }
  };
  function lang() { return (document.documentElement.lang || 'en').slice(0, 2); }
  function T(k) { var d = L[lang()]; return (d && d[k]) || L.en[k] || k; }

  /* ---------- préférences locales ---------- */
  var PK = 'a2g-prefs', prefs = { resume: true, fx: true };
  try { var sv = JSON.parse(localStorage.getItem(PK) || 'null'); if (sv && typeof sv === 'object') { if (sv.resume === false) prefs.resume = false; if (sv.fx === false) prefs.fx = false; } } catch (e) {}
  function savePrefs() { try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch (e) {} }
  function applyPrefs() { document.body.classList.toggle('no-fx', !prefs.fx); }

  /* ---------- petits outils DOM ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>';

  var drawer, scrim, bodyBox, titleEl, closeBtn, helpBtn, openFlag = false, pollT = null, deferredInstall = null;

  /* ---------- construction ---------- */
  function build() {
    scrim = el('div'); scrim.id = 'a2g-scrim';
    drawer = el('aside'); drawer.id = 'a2g-drawer'; drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true');
    var head = el('div', 'a2g-dh'); titleEl = el('b'); closeBtn = el('button', 'a2g-x'); closeBtn.type = 'button'; closeBtn.textContent = '\u2715';
    helpBtn = el('button', 'a2g-x a2g-help'); helpBtn.type = 'button'; helpBtn.textContent = 'i';
    helpBtn.addEventListener('click', function () {   // ouvre la vidéo « Comment ça marche »
      close();
      setTimeout(function () { var box = $('intro-box'), b = $('how-btn'); if (b && box && box.hidden) b.click(); }, 280);
    });
    head.appendChild(titleEl); head.appendChild(helpBtn); head.appendChild(closeBtn);
    bodyBox = el('div', 'a2g-db');
    drawer.appendChild(head); drawer.appendChild(bodyBox);
    document.body.appendChild(scrim); document.body.appendChild(drawer);
    scrim.addEventListener('click', close);
    closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openFlag) close(); });
    // glisser vers la gauche pour fermer
    var x0 = null, y0 = 0;
    drawer.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
    drawer.addEventListener('touchend', function (e) {
      if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); x0 = null;
      if (dx < -70 && dy < 60) close();
    }, { passive: true });
  }
  function makeMenuButtons() {
    var home = $('home');
    var ph = $('a2g-ph'); if (ph) ph.remove();   // bouton provisoire de app.html : remplacé par le vrai
    if (home) {
      var hb = el('button', 'btn small a2g-menu a2g-menu-home'); hb.type = 'button'; hb.innerHTML = ICON; hb.setAttribute('aria-label', T('menu')); hb.title = T('menu');
      hb.addEventListener('click', open); home.insertBefore(hb, home.firstChild);
    }
    var row = $('btn-change') && $('btn-change').parentNode;
    if (row) {
      var rb = el('button', 'btn small a2g-menu a2g-menu-room'); rb.type = 'button'; rb.innerHTML = ICON; rb.setAttribute('aria-label', T('menu')); rb.title = T('menu');
      rb.addEventListener('click', open); row.insertBefore(rb, row.firstChild);
    }
  }
  function refreshMenuLabels() {
    Array.prototype.forEach.call(document.querySelectorAll('.a2g-menu'), function (b) { b.setAttribute('aria-label', T('menu')); b.title = T('menu'); });
  }

  /* ---------- briques d'interface ---------- */
  function section(title, hint) {
    var d = el('details', 'a2g-sec'); d.open = true;
    var s = el('summary'); s.appendChild(el('span', null, title)); if (hint) s.appendChild(el('em', null, hint));
    d.appendChild(s); var inner = el('div', 'a2g-sin'); d.appendChild(inner);
    bodyBox.appendChild(d); return inner;
  }
  function toggleRow(parent, label, hint, on, onChange, disabled) {
    var row = el('label', 'a2g-row a2g-tg'); var txt = el('span', 'a2g-tx'); txt.appendChild(el('b', null, label)); if (hint) txt.appendChild(el('small', null, hint));
    var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!on; cb.disabled = !!disabled;
    var sw = el('i', 'a2g-sw'); sw.setAttribute('aria-hidden', 'true');
    cb.addEventListener('change', function () { onChange(cb.checked); });
    row.appendChild(txt); row.appendChild(cb); row.appendChild(sw); parent.appendChild(row); return row;
  }
  function btnRow(parent, label, fn) {
    var b = el('button', 'btn a2g-btn', label); b.type = 'button'; b.addEventListener('click', fn); parent.appendChild(b); return b;
  }
  function selectRow(parent, label, hint, options, value, onChange, disabled) {
    var row = el('label', 'a2g-row'); var txt = el('span', 'a2g-tx'); txt.appendChild(el('b', null, label)); if (hint) txt.appendChild(el('small', null, hint));
    var sel = el('select', 'a2g-sel'); sel.disabled = !!disabled;
    options.forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; sel.appendChild(op); });
    sel.value = value; sel.addEventListener('change', function () { onChange(sel.value); });
    row.appendChild(txt); row.appendChild(sel); parent.appendChild(row); return row;
  }

  /* ---------- contenu ---------- */
  function render() {
    var r = R(); if (!r) return;
    var host = r.isHost(), inRoom = r.inRoom(), cfg = r.getCfg();
    if (titleEl.textContent !== T('title')) titleEl.textContent = T('title'); closeBtn.setAttribute('aria-label', T('close')); helpBtn.hidden = !!inRoom; helpBtn.title = T('help'); helpBtn.setAttribute('aria-label', T('help')); drawer.setAttribute('aria-label', T('title'));
    drawer.dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    // le contenu est préparé à part : l'affichage n'est remplacé que s'il a changé (sinon le menu clignotait toutes les 2,5 s)
    var keepScroll = bodyBox.scrollTop, shown = bodyBox; bodyBox = el('div', 'a2g-db');

    // Apparence
    var a = section(T('s_look'));
    btnRow(a, T('theme'), function () {
      close();
      setTimeout(function () { var b = $(inRoom ? 'btn-theme' : 'home-theme'); if (b) b.click(); }, 280);
    });
    var push = window.a2gPush && window.a2gPush.row(); if (push) a.appendChild(push);
    var ls = $('lang-sel');
    if (ls && ls.options.length) {
      var opts = Array.prototype.map.call(ls.options, function (o) { return [o.value, o.textContent]; });
      selectRow(a, T('lang'), null, opts, ls.value, function (v) { ls.value = v; ls.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(function () { refreshMenuLabels(); render(); }, 250); });
    }
    if (inRoom && $('chatsize')) {
      var cs = $('chatsize'), co = Array.prototype.map.call(cs.options, function (o) { return [o.value, o.textContent]; });
      selectRow(a, T('chatsize'), null, co, cs.value, function (v) { cs.value = v; cs.dispatchEvent(new Event('change', { bubbles: true })); });
    }

    if (inRoom) {
      // Réglages de la salle
      if (host) {
        var s = section(T('s_room'), T('host_only'));
        toggleRow(s, T('c_content'), T('c_content_h'), cfg.contentHost, function (v) { r.setCfg('contentHost', v); });
        toggleRow(s, T('c_control'), T('c_control_h'), cfg.controlHost, function (v) { r.setCfg('controlHost', v); });
        toggleRow(s, T('c_games'), T('c_games_h'), cfg.gamesHost, function (v) { r.setCfg('gamesHost', v); });
        toggleRow(s, T('c_lock'), T('c_lock_h'), cfg.lock, function (v) { r.setCfg('lock', v); });
        toggleRow(s, T('c_approve'), T('c_approve_h'), cfg.approve, function (v) { r.setCfg('approve', v); });
        var pp = section(T('people')), mem = r.members();
        if (!mem.length) pp.appendChild(el('p', 'a2g-muted', T('nobody')));
        mem.forEach(function (m) {
          var row = el('div', 'a2g-row a2g-person'); row.appendChild(el('b', null, m.name));
          var kb = el('button', 'btn small', T('kick')); kb.type = 'button';
          kb.addEventListener('click', function () { window.a2gAsk('kick').then(function (ok) { if (ok) { r.kick(m.key); setTimeout(render, 600); } }); });
          row.appendChild(kb); pp.appendChild(row);
        });
      } else {
        var g = section(T('s_host_rules')), any = false;
        [['contentHost', 'r_content'], ['controlHost', 'r_control'], ['gamesHost', 'r_games'], ['lock', 'r_lock']].forEach(function (x) { if (cfg[x[0]]) { any = true; g.appendChild(el('p', 'a2g-rule', '\uD83D\uDD12 ' + T(x[1]))); } });
        if (!any) g.appendChild(el('p', 'a2g-muted', T('r_none')));
        if (cfg.contentHost) {
          var pr = el('div', 'a2g-prop'); pr.appendChild(el('b', null, T('propose')));
          var inp = el('input'); inp.type = 'text'; inp.placeholder = T('propose_ph'); inp.autocomplete = 'off'; inp.setAttribute('autocapitalize', 'off'); inp.spellcheck = false;
          var go = el('button', 'btn small primary', T('propose_go')); go.type = 'button';
          function send() { var ok = r.propose(inp.value.trim()); r.toast(ok ? T('propose_ok') : T('propose_bad')); if (ok) inp.value = ''; }
          go.addEventListener('click', send); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
          var line = el('div', 'a2g-line'); line.appendChild(inp); line.appendChild(go); pr.appendChild(line); g.appendChild(pr);
        }
      }

      // Lecture
      var p = section(T('s_play'));
      var canCtl = host || !cfg.controlHost;
      var rates = [['0.5', '0.5×'], ['0.75', '0.75×'], ['1', '1×'], ['1.25', '1.25×'], ['1.5', '1.5×'], ['2', '2×']];
      var cur = String(r.getSpeed()); if (!rates.some(function (x) { return x[0] === cur; })) rates.push([cur, cur + '×']);
      selectRow(p, T('speed'), T('speed_h'), rates, cur, function (v) { r.setSpeed(parseFloat(v)); }, !canCtl);
      btnRow(p, T('subs'), function () { var f = $('subfile'); if (f) f.click(); });
      btnRow(p, T('chat_toggle'), function () { var b = $('btn-chat'); if (b) b.click(); });
      var cc = r.chatCfg();
      toggleRow(p, T('chat_sound'), null, cc.sound, function (v) { cc.sound = v; r.saveChatCfg(); });
      toggleRow(p, T('resume'), null, prefs.resume, function (v) { prefs.resume = v; savePrefs(); });

      // Réactions
      var f = section(T('s_fx'), T('fx_hint'));
      toggleRow(f, T('fx_show'), null, prefs.fx, function (v) { prefs.fx = v; savePrefs(); applyPrefs(); });
    }

    // Données
    var d = section(T('s_data'));
    btnRow(d, T('clear_hist'), function () { r.clearHistory(); r.toast(T('cleared')); });
    if (deferredInstall) btnRow(d, T('install'), function () { var ev = deferredInstall; deferredInstall = null; try { ev.prompt(); } catch (e) {} render(); });
    // les sections repliées par l'utilisateur le restent
    var closed = Array.prototype.map.call(shown.querySelectorAll('details:not([open]) > summary span'), function (x) { return x.textContent; });
    Array.prototype.forEach.call(bodyBox.querySelectorAll('details'), function (x) { if (closed.indexOf(x.querySelector('summary span').textContent) >= 0) x.open = false; });
    if (snap(shown) === snap(bodyBox)) { bodyBox = shown; return; }
    drawer.replaceChild(bodyBox, shown); bodyBox.scrollTop = keepScroll;
  }
  // image du contenu, y compris l'état des cases et des listes
  function snap(box) {
    return box.innerHTML + Array.prototype.map.call(box.querySelectorAll('input, select'), function (x) { return x.type === 'checkbox' ? x.checked : x.type === 'text' ? '' : x.value; }).join('|');
  }

  window.addEventListener('a2g-push', function () { if (openFlag) render(); });

  /* ---------- ouverture / fermeture ---------- */
  function open() {
    if (!drawer) build();
    if (!R()) return;
    render(); openFlag = true;
    scrim.classList.add('on'); drawer.classList.add('open');
    clearInterval(pollT); pollT = setInterval(function () {            // met à jour la liste des personnes et les réglages reçus
      if (!openFlag) return;
      var a = document.activeElement;
      if (a && drawer.contains(a) && (a.tagName === 'INPUT' && a.type === 'text')) return;   // on ne dérange pas une saisie
      render();
    }, 2500);
    setTimeout(function () { try { closeBtn.focus(); } catch (e) {} }, 60);
  }
  function close() {
    if (!drawer) return;
    openFlag = false; clearInterval(pollT);
    scrim.classList.remove('on'); drawer.classList.remove('open');
  }

  /* ---------- bouton de réactions sur la vidéo ---------- */
  function buildFx() {
    var st = $('stage'), r = R(); if (!st || !r) return;
    var wrap = el('div', 'a2g-fxw'), tog = el('button', 'a2g-fxb'); tog.type = 'button'; tog.textContent = '\uD83D\uDE0A'; tog.setAttribute('aria-label', T('react')); tog.title = T('react');
    var bar = el('div', 'a2g-fxbar'); bar.setAttribute('aria-hidden', 'true'); tog.setAttribute('aria-expanded', 'false');
    r.fxList.forEach(function (e, i) { var b = el('button', null, e); b.type = 'button'; b.tabIndex = -1; b.style.setProperty('--k', i); b.addEventListener('click', function (ev) { ev.stopPropagation(); r.fx(e); }); bar.appendChild(b); });
    function setBar(on) {
      bar.classList.toggle('open', on); wrap.classList.toggle('pin', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true'); tog.setAttribute('aria-expanded', on ? 'true' : 'false');
      Array.prototype.forEach.call(bar.children, function (b) { b.tabIndex = on ? 0 : -1; });
    }
    tog.addEventListener('click', function (ev) { ev.stopPropagation(); setBar(!bar.classList.contains('open')); });
    document.addEventListener('click', function (ev) { if (!wrap.contains(ev.target)) setBar(false); });
    wrap.appendChild(bar); wrap.appendChild(tog); st.appendChild(wrap);
    // YouTube / écran partagé : le lecteur est masqué, la touche reste alors visible
    var vpEl = $('vp');
    function follow() { wrap.classList.toggle('free', !!vpEl && vpEl.offsetWidth === 0); }
    if (vpEl && window.ResizeObserver) new ResizeObserver(follow).observe(vpEl);
    follow();
  }

  /* ---------- reprendre où on s'était arrêtés (hôte) ---------- */
  var video = $('video');
  function vkey() {
    var n = $('fname') ? $('fname').textContent.trim() : '', d = video ? Math.round(video.duration || 0) : 0;
    return (n && isFinite(d) && d > 120) ? 'a2g-pos:' + n + '|' + d : null;
  }
  function fmt(t) { t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function offerResume() {
    var r = R(); if (!r || !prefs.resume || !r.isHost() || !r.hasVideo()) return;
    var k = vkey(); if (!k) return;
    var t = 0; try { t = parseInt(localStorage.getItem(k), 10) || 0; } catch (e) {}
    if (t < 30 || t > video.duration - 30) return;
    var st = $('stage'); if (!st || st.querySelector('.a2g-resume')) return;
    var card = el('div', 'a2g-resume'); card.appendChild(el('span', null, T('resume_q') + ' ' + fmt(t) + ' ?'));
    var yes = el('button', 'btn small primary', T('resume_yes')), no = el('button', 'btn small', T('resume_no')); yes.type = 'button'; no.type = 'button';
    function gone() { if (card.parentNode) card.parentNode.removeChild(card); }
    yes.addEventListener('click', function () { try { video.currentTime = t; } catch (e) {} gone(); });
    no.addEventListener('click', gone);
    card.appendChild(yes); card.appendChild(no); st.appendChild(card); setTimeout(gone, 14000);
  }
  function watchPosition() {
    if (!video) return;
    video.addEventListener('loadedmetadata', function () { setTimeout(offerResume, 700); });
    setInterval(function () {
      if (!prefs.resume || video.paused || !video.duration || !isFinite(video.duration)) return;
      var k = vkey(); if (!k) return;
      try {
        if (video.currentTime > 30 && video.currentTime < video.duration - 30) localStorage.setItem(k, String(Math.floor(video.currentTime)));
        else if (video.currentTime >= video.duration - 30) localStorage.removeItem(k);
      } catch (e) {}
    }, 5000);
  }

  /* ---------- styles ---------- */
  function injectCss() {
    var css = [
      '#home-theme, #btn-theme { display: none !important; }',
      '.a2g-menu { display: inline-flex; align-items: center; justify-content: center; padding: 6px 9px; -webkit-tap-highlight-color: transparent; }',
      '.a2g-menu-home { position: absolute; z-index: 3; top: calc(10px + env(safe-area-inset-top, 0px)); left: max(12px, env(safe-area-inset-left, 0px)); }',
      '#a2g-scrim { position: fixed; inset: 0; z-index: 900; background: rgba(0,0,0,.5); opacity: 0; visibility: hidden; transform: translateZ(0); will-change: opacity; backface-visibility: hidden; -webkit-tap-highlight-color: transparent; transition: opacity .25s, visibility 0s .25s; }',
      '#a2g-scrim.on { opacity: 1; visibility: visible; transition: opacity .25s; }',
      '#a2g-drawer { position: fixed; z-index: 901; top: 0; bottom: 0; left: 0; width: min(340px, 88vw); display: flex; flex-direction: column; background: #1b1926; color: var(--fg, #fff); border-right: 1px solid var(--line, rgba(255,255,255,.12)); box-shadow: 6px 0 30px rgba(0,0,0,.4); transform: translate3d(-104%,0,0); will-change: transform; backface-visibility: hidden; visibility: hidden; transition: transform .26s cubic-bezier(.2,.8,.2,1), visibility 0s .26s; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }',
      '#a2g-drawer.open { transform: translate3d(0,0,0); visibility: visible; transition: transform .26s cubic-bezier(.2,.8,.2,1); }',
      '.a2g-dh { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--line, rgba(255,255,255,.12)); font-size: 16px; }',
      '.a2g-x { -webkit-tap-highlight-color: transparent; width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--line, rgba(255,255,255,.12)); background: var(--panel-2, rgba(255,255,255,.06)); color: inherit; cursor: pointer; }',
      '.a2g-db { flex: 1; overflow-y: auto; padding: 6px 12px 24px; }',
      '.a2g-sec { margin-top: 10px; border: 1px solid var(--line, rgba(255,255,255,.12)); border-radius: 12px; background: var(--panel-2, rgba(255,255,255,.04)); }',
      '.a2g-sec > summary { list-style: none; cursor: pointer; padding: 10px 12px; display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-weight: 700; font-size: 14px; }',
      '.a2g-sec > summary::-webkit-details-marker { display: none; }',
      '.a2g-sec > summary em { font-style: normal; font-weight: 500; font-size: 11px; color: var(--muted, #9b97ad); }',
      '.a2g-sin { display: grid; gap: 8px; padding: 2px 12px 12px; }',
      '.a2g-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; }',
      '.a2g-tx { display: grid; gap: 2px; min-width: 0; }',
      '.a2g-tx b { font-weight: 600; font-size: 13.5px; }',
      '.a2g-tx small { color: var(--muted, #9b97ad); font-size: 11.5px; line-height: 1.3; }',
      '.a2g-tg { cursor: pointer; position: relative; }',
      '.a2g-tg input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }',
      '.a2g-sw { flex: none; width: 40px; height: 22px; border-radius: 12px; background: rgba(255,255,255,.18); position: relative; transition: background .18s; }',
      '.a2g-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .18s; }',
      '.a2g-tg input:checked ~ .a2g-sw { background: var(--accent, #8ab4ff); }',
      '.a2g-tg input:checked ~ .a2g-sw::after { transform: translateX(18px); }',
      '.a2g-tg input:focus-visible ~ .a2g-sw { outline: 2px solid var(--accent, #8ab4ff); outline-offset: 2px; }',
      '.a2g-tg input:disabled ~ .a2g-sw { opacity: .45; }',
      '.a2g-sel { font: inherit; font-size: 13px; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--line, rgba(255,255,255,.12)); background: var(--bg, #12111a); color: inherit; max-width: 150px; }',
      '.a2g-sel:disabled { opacity: .45; }',
      '.a2g-btn { width: 100%; text-align: start; padding: 9px 12px; font-size: 13.5px; font-weight: 600; }',
      '.a2g-muted { margin: 0; font-size: 12.5px; color: var(--muted, #9b97ad); }',
      '.a2g-rule { margin: 0; font-size: 13px; }',
      '.a2g-person b { font-size: 13.5px; font-weight: 600; }',
      '.a2g-prop { display: grid; gap: 6px; margin-top: 4px; font-size: 13px; }',
      '.a2g-line { display: flex; gap: 6px; }',
      '.a2g-line input { flex: 1; min-width: 0; font: inherit; font-size: 13px; padding: 7px 9px; border-radius: 8px; border: 1px solid var(--line, rgba(255,255,255,.12)); background: var(--bg, #12111a); color: inherit; }',
      /* règles de l'hôte côté invités */
      '.cfg-content:not(.a2g-host) #btn-yt, .cfg-content:not(.a2g-host) #btn-change, .cfg-content:not(.a2g-host) #btn-queue { display: none !important; }',
      '.cfg-content:not(.a2g-host) .srctile:not(#src-games) { pointer-events: none; opacity: .4; filter: grayscale(.5); }',
      '.cfg-control:not(.a2g-host) .vp-big, .cfg-control:not(.a2g-host) .vp-play, .cfg-control:not(.a2g-host) .vp-seek, .cfg-control:not(.a2g-host) #btn-sync, .cfg-control:not(.a2g-host) .vp-sync { pointer-events: none; opacity: .5; }',
      /* cartes de l'hôte */
      '#a2g-asks { position: fixed; z-index: 950; top: calc(12px + env(safe-area-inset-top, 0px)); left: 50%; transform: translateX(-50%); display: grid; gap: 8px; width: min(360px, 92vw); }',
      '.a2g-ask { background: #1b1926; color: var(--fg, #fff); border: 1px solid var(--accent, #8ab4ff); border-radius: 12px; padding: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.45); }',
      '.a2g-ask p { margin: 0 0 8px; font-size: 14px; }',
      '.a2g-ask-row { display: flex; gap: 8px; }',
      /* réactions flottantes */
      '.a2g-fxw { position: absolute; z-index: 40; right: 8px; top: 8px; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; opacity: 0; transform: translateY(-10px) scale(.85); transform-origin: top right; pointer-events: none; transition: opacity .25s, transform .3s cubic-bezier(.34,1.56,.64,1); }',
      '.vp.show ~ .a2g-fxw, .a2g-fxw.pin, .a2g-fxw.free { opacity: 1; transform: none; pointer-events: auto; }',
      '.a2g-fxb { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(255,255,255,.25); background: rgba(0,0,0,.45); font-size: 18px; line-height: 1; cursor: pointer; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); transition: transform .3s cubic-bezier(.34,1.56,.64,1), background .2s; }',
      '.a2g-fxw.pin .a2g-fxb { transform: rotate(18deg) scale(1.1); background: rgba(0,0,0,.65); }',
      '.a2g-fxbar { display: flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; max-width: 190px; padding: 6px; border-radius: 14px; background: rgba(0,0,0,.6); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); transform-origin: top right; opacity: 0; transform: translateY(-8px) scale(.6); visibility: hidden; pointer-events: none; transition: transform .2s ease-in, opacity .16s ease-in, visibility 0s .2s; }',
      '.a2g-fxbar.open { opacity: 1; transform: none; visibility: visible; pointer-events: auto; transition: transform .38s cubic-bezier(.34,1.56,.64,1), opacity .2s ease-out; }',
      '.a2g-fxbar button { width: 34px; height: 34px; border: 0; border-radius: 8px; background: transparent; font-size: 20px; cursor: pointer; opacity: 0; transform: scale(.3) translateY(6px); transition: transform .15s, opacity .12s; }',
      '.a2g-fxbar.open button { opacity: 1; transform: none; transition: transform .42s cubic-bezier(.34,1.56,.64,1) calc(var(--k, 0) * 35ms + 70ms), opacity .2s ease-out calc(var(--k, 0) * 35ms + 70ms); }',
      '.a2g-fxbar.open button:active { transform: scale(.85); transition-delay: 0s; }',
      '.a2g-fx { position: absolute; z-index: 41; bottom: 70px; font-size: 34px; pointer-events: none; animation: a2gFx 2.2s cubic-bezier(.2,.7,.3,1) forwards; }',
      '.a2g-bit { font-size: 22px; animation: a2gBit 1.2s cubic-bezier(.15,.7,.3,1) forwards; }',
      '@keyframes a2gPop { 0% { transform: scale(.2); opacity: 0; } 35% { transform: scale(1.4); opacity: 1; } 70% { transform: scale(1.25); opacity: 1; } 100% { transform: scale(1.1); opacity: 0; } }',
      '@keyframes a2gBit { 0% { transform: translate(0, 0) scale(1); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(.35); opacity: 0; } }',
      '@keyframes a2gFx { 0% { transform: translate(0, 10px) scale(.2); opacity: 0; } 10% { transform: translate(0, -14px) scale(1.35); opacity: 1; } 22% { transform: translate(-8px, -50px) scale(1); } 40% { transform: translate(9px, -95px) scale(1.05); } 60% { transform: translate(-9px, -140px) scale(1); opacity: 1; } 80% { transform: translate(8px, -180px) scale(.95); opacity: .7; } 100% { transform: translate(0, -225px) scale(.8); opacity: 0; } }',
      'body.no-fx .a2g-fx, body.no-fx .a2g-fxw { display: none; }',
      '@media (prefers-reduced-motion: reduce) { .a2g-bit { display: none; } .a2g-fx { animation: a2gFxR 1.2s forwards; } .a2g-fxw, .a2g-fxbar, .a2g-fxbar button, .a2g-fxb { transition: opacity .1s !important; transform: none !important; } #a2g-drawer, #a2g-scrim { transition: none; } }',
      '@keyframes a2gFxR { 0% { opacity: 0; } 15% { opacity: 1; } 100% { opacity: 0; } }',
      /* reprise de lecture */
      '.a2g-resume { position: absolute; z-index: 42; left: 50%; bottom: 76px; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 12px; background: rgba(0,0,0,.72); color: #fff; font-size: 13px; backdrop-filter: blur(6px); white-space: nowrap; }'
    ].join('\n');
    var st = document.createElement('style'); st.id = 'a2g-drawer-css'; st.textContent = css; document.head.appendChild(st);
  }

  /* ---------- démarrage ---------- */
  function init() {
    if (!R()) { setTimeout(init, 100); return; }
    injectCss(); applyPrefs(); makeMenuButtons(); watchPosition();
    // publicité : désactivée tant que window.A2G_ADS.enabled n'est pas vrai (aucun script de régie n'est chargé sinon)
    var ads = window.A2G_ADS;
    if (ads && ads.enabled && ads.load) {
      var slot = $('ad-slot'); if (slot) slot.hidden = false;
      try { ads.load($('ad-box')); } catch (e) {}
    }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); if (!(window.a2gInstalled && window.a2gInstalled())) deferredInstall = e; });
    window.addEventListener('appinstalled', function () { deferredInstall = null; });
    R().onCfg(function () { if (openFlag) render(); });
    window.a2gDrawer = { open: open, close: close };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
