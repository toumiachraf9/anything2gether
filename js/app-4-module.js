/* Comptes : Firebase Authentication (e-mail, Google) + profil (pseudo, photo 128 px) dans Firestore. Les clés sont publiques. */
(async function () {
  try {
    var base = 'https://www.gstatic.com/firebasejs/11.0.2/';
    // les trois modules sont téléchargés en parallèle (avant : l'un après l'autre)
    var mods = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
    var A = mods[0], U = mods[1], F = mods[2];
    var app = A.initializeApp({
      apiKey: "AIzaSyBMLpHz3JBPI1_RFYXcl4PdHhE10FB_v8Q",
      authDomain: "anything2gether-9be31.firebaseapp.com",
      projectId: "anything2gether-9be31",
      storageBucket: "anything2gether-9be31.firebasestorage.app",
      messagingSenderId: "904544548153",
      appId: "1:904544548153:web:9d38f5cee9b80af31de4e8",
      measurementId: "G-V8HE0YQ3HR"
    });
    // Statistiques d'audience (Firebase Analytics, anonymes, sans contenu ni données personnelles).
    // Ne s'active que si l'identifiant de mesure G-… est renseigné ci-dessous (console Firebase > Paramètres > Application web).
    var MEASUREMENT_ID = 'G-V8HE0YQ3HR';
    if (MEASUREMENT_ID) { try { var an = await import(base + 'firebase-analytics.js'); an.getAnalytics(app); } catch (e) {} }
    var auth = U.getAuth(app);
    auth.languageCode = 'fr';
    var db = F.getFirestore(app);
    var prof = null, profUid = null;
    function fallbackName(u) { return (u.displayName || (u.email || '').split('@')[0]).slice(0, 20); }   // même longueur max que l'inscription par e-mail
    function build(u, p) {
      if (!u) return null;
      var pid = (u.providerData && u.providerData[0] && u.providerData[0].providerId) || 'password';
      return { uid: u.uid, name: (p && p.name) || fallbackName(u), email: u.email || '', avatar: (p && p.avatar) || u.photoURL || '',
               provider: pid, created: (u.metadata && u.metadata.creationTime) || '', lastSignIn: (u.metadata && u.metadata.lastSignInTime) || '', googlePhoto: !!(u.photoURL && !(p && p.avatar)), theme: (p && p.theme) || '',
               wallpaper: (p && p.wallpaper) || '', hasPassword: !!(u.providerData && u.providerData.some(function (x) { return x.providerId === 'password'; })) };
    }
    function emit(o) { window.__a2gUser = o; window.dispatchEvent(new CustomEvent('a2g-user', { detail: o })); }
    async function loadProf(u) {
      try { var s = await F.getDoc(F.doc(db, 'profiles', u.uid)); return s.exists() ? s.data() : null; } catch (e) { return null; }
    }
    // 1) affichage immédiat avec ce que donne l'authentification (nom, e-mail, photo Google), marqué profLoaded:false
    // 2) puis le profil Firestore (pseudo, photo choisie) est lu et l'interface est mise à jour
    async function pub(u) {
      if (!u) { prof = null; profUid = null; emit(null); return; }
      var known = profUid === u.uid;
      var first = build(u, known ? prof : null); first.profLoaded = known; emit(first);
      if (!known) { prof = await loadProf(u); profUid = u.uid; emit(build(u, prof)); }
    }
    U.onAuthStateChanged(auth, function (u) { pub(u); });
    U.getRedirectResult(auth).catch(function () {});
    // Une adresse ne peut avoir qu'un compte : on regarde comment elle est déjà connectée (Google ou mot de passe)
    var pendingLink = null;   // identifiant Google en attente, à lier après une connexion par mot de passe
    async function methodsFor(em) { try { return await U.fetchSignInMethodsForEmail(auth, em); } catch (e) { return []; } }
    function fail(code, extra) { var e = new Error(code); e.code = code; Object.assign(e, extra || {}); return e; }
    function googleOnly(m) { return m.indexOf('google.com') >= 0 && m.indexOf('password') < 0; }
    window.a2gAuth = {
      signIn: async function (em, pw) {
        var c;
        try { c = await U.signInWithEmailAndPassword(auth, em, pw); }
        catch (e) {
          if (e && ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].indexOf(e.code) >= 0 && googleOnly(await methodsFor(em))) throw fail('a2g/google-account');
          throw e;
        }
        // le compte existait avec mot de passe et Google a été tenté : on lie maintenant Google à ce compte
        if (pendingLink && pendingLink.email.toLowerCase() === String(em).trim().toLowerCase()) {
          var pl = pendingLink; pendingLink = null;
          try { await U.linkWithCredential(c.user, pl.cred); } catch (e) { console.warn('[comptes] liaison Google :', e && e.code); }
        }
        return c;
      },
      signUp: function (em, pw, name) {
        return U.createUserWithEmailAndPassword(auth, em, pw).then(function (c) {
          return U.updateProfile(c.user, { displayName: String(name || '').slice(0, 20) }).then(function () { return pub(auth.currentUser); });
        }, async function (e) {
          if (e && e.code === 'auth/email-already-in-use' && googleOnly(await methodsFor(em))) throw fail('a2g/google-account');
          throw e;
        });
      },
      google: function () {
        var p = new U.GoogleAuthProvider();
        p.setCustomParameters({ prompt: 'select_account' });   // toujours proposer le choix du compte Google
        return U.signInWithPopup(auth, p).catch(async function (e) {
          if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return U.signInWithRedirect(auth, p);
          if (e && e.code === 'auth/account-exists-with-different-credential') {
            var cred = U.GoogleAuthProvider.credentialFromError(e), em = (e.customData && e.customData.email) || '';
            var m = em ? await methodsFor(em) : [];
            if (cred && em && m.indexOf('password') >= 0) { pendingLink = { cred: cred, email: em }; throw fail('a2g/link-password', { email: em }); }
            if (cred && em && m.length && m.indexOf('google.com') < 0) throw fail('a2g/other-provider');
          }
          throw e;
        });
      },
      reset: function (em) { return U.sendPasswordResetEmail(auth, em); },
      out: function () { return U.signOut(auth); },
      // supprime le profil enregistré puis le compte ; Firebase demande une connexion récente (code auth/requires-recent-login)
      deleteAccount: async function () {
        var u = auth.currentUser; if (!u) throw new Error('not-signed-in');
        try { await window.a2gSocial.wipe(); } catch (e) {}
        try { await F.deleteDoc(F.doc(db, 'profiles', u.uid)); } catch (e) {}
        await U.deleteUser(u);
      },
      // ajoute un mot de passe à un compte créé avec Google : l'utilisateur peut ensuite se connecter avec son e-mail
      setPassword: async function (pw) {
        var u = auth.currentUser; if (!u || !u.email) throw fail('not-signed-in');
        await U.linkWithCredential(u, U.EmailAuthProvider.credential(u.email, String(pw)));
        await pub(auth.currentUser);
      },
      // thème (couleurs, 2000 caractères max) + fond d'écran (image JPEG/PNG/WebP en texte, max ~900 Ko : limite d'un document Firestore)
      // fond trop grand pour le compte : le thème est enregistré, le fond reste seulement sur cet appareil (wallpaperSkipped)
      saveTheme: async function (themeJson, wallpaper) {
        var u = auth.currentUser; if (!u) throw new Error('not-signed-in');
        var wp = String(wallpaper || ''), skipped = false, data = { theme: String(themeJson || '').slice(0, 2000) };
        if (wp) { if (wp.length > 900000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(wp)) skipped = true; else data.wallpaper = wp; }
        else data.wallpaper = '';   // pas de fond sur cet appareil : on retire celui du compte
        await F.setDoc(F.doc(db, 'profiles', u.uid), data, { merge: true });
        prof = Object.assign({}, prof || {}, { theme: data.theme }, skipped ? {} : { wallpaper: data.wallpaper }); emit(build(u, prof));
        return { wallpaperSkipped: skipped };
      },
      saveProfile: async function (name, avatar) {
        var u = auth.currentUser; if (!u) throw new Error('not-signed-in');
        var data = { name: String(name || '').trim().slice(0, 20) || fallbackName(u), avatar: avatar || '' };
        await F.setDoc(F.doc(db, 'profiles', u.uid), data, { merge: true });
        prof = data; emit(build(u, prof));
      }
    };

    /* ---------- amis : fiche publique, demandes, liste d'amis, invitations (droits : voir firestore.rules) ---------- */
    function me() { var u = auth.currentUser; if (!u) throw fail('not-signed-in'); return u.uid; }
    function pairId(a, b) { return a < b ? a + '_' + b : b + '_' + a; }
    function ref(c, id) { return F.doc(db, c, id); }
    function newTag() {
      var A2 = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', v = crypto.getRandomValues(new Uint8Array(6));
      return Array.from(v, function (x) { return A2[x % A2.length]; }).join('');
    }
    function cardOf(d) { var x = d.data(); return { uid: d.id, name: String(x.name || ''), tag: String(x.tag || ''), avatar: String(x.avatar || ''), hidden: !!x.hidden }; }
    async function list(c, conds) {
      var q = await F.getDocs(F.query.apply(null, [F.collection(db, c)].concat(conds)));
      return q.docs;
    }
    function drop(c, id) { return F.deleteDoc(ref(c, id)).catch(function () {}); }
    window.a2gSocial = {
      // crée ou met à jour ma fiche (pseudo + photo seulement, jamais l'e-mail)
      ensureCard: async function () {
        var u = auth.currentUser, uid = me(), s = await F.getDoc(ref('users', uid)), old = s.exists() ? s.data() : null;
        var tag = (old && old.tag) || newTag(), hidden = !!(old && old.hidden);
        var name = String((prof && prof.name) || u.displayName || ('user-' + tag)).slice(0, 20);
        var avatar = String((prof && prof.avatar) || u.photoURL || ''); if (avatar.length > 100000) avatar = '';
        var card = { name: name, nameLower: hidden ? '' : name.toLowerCase(), tag: tag, avatar: avatar, hidden: hidden };
        if (!old || Object.keys(card).some(function (k) { return old[k] !== card[k]; })) await F.setDoc(ref('users', uid), card);
        return Object.assign({ uid: uid }, card);
      },
      setHidden: async function (on) {
        var s = await F.getDoc(ref('users', me())), c = s.data();
        c.hidden = !!on; c.nameLower = on ? '' : c.name.toLowerCase();
        await F.setDoc(ref('users', me()), c);
      },
      card: async function (uid) { var s = await F.getDoc(ref('users', uid)); return s.exists() ? cardOf(s) : null; },
      search: async function (text) {
        var t = String(text || '').trim(), m = /#\s*([A-Za-z0-9]{6})$/.exec(t), docs;
        if (m) docs = await list('users', [F.where('tag', '==', m[1].toUpperCase()), F.limit(10)]);
        else {
          var q = t.toLowerCase().slice(0, 20); if (q.length < 2) return [];
          docs = await list('users', [F.where('nameLower', '>=', q), F.where('nameLower', '<=', q + '\uf8ff'), F.limit(10)]);
        }
        var uid = me();
        return docs.map(cardOf).filter(function (c) { return c.uid !== uid; });
      },
      request: async function (to) {
        var uid = me();
        var inc = await list('friendReq', [F.where('to', '==', uid)]);
        if (inc.some(function (d) { return d.data().from === to; })) return window.a2gSocial.accept(to);   // il m'avait déjà demandé
        await F.setDoc(ref('friendReq', uid + '_' + to), { from: uid, to: to, at: Date.now() });
        if (window.a2gPush) window.a2gPush.send('req', to);
      },
      accept: async function (from) {
        var uid = me();
        await F.setDoc(ref('friends', pairId(uid, from)), { users: [uid, from].sort(), at: Date.now() });
        await drop('friendReq', from + '_' + uid); await drop('friendReq', uid + '_' + from);
      },
      refuse: function (from) { return drop('friendReq', from + '_' + me()); },
      cancel: function (to) { return drop('friendReq', me() + '_' + to); },
      unfriend: async function (other) {
        var uid = me();
        await F.deleteDoc(ref('friends', pairId(uid, other)));
        await drop('invites', uid + '_' + other); await drop('invites', other + '_' + uid);
      },
      invite: function (to, room) { var uid = me(); return F.setDoc(ref('invites', uid + '_' + to), { from: uid, to: to, room: room, at: Date.now() }).then(function () { if (window.a2gPush) window.a2gPush.send('inv', to); }); },
      dropInvite: function (from) { return drop('invites', from + '_' + me()); },
      // écoute en direct ; cb reçoit { requests, sent, friends, invites }
      watch: function (cb, err) {
        var uid = me(), st = { requests: null, sent: null, friends: null, invites: null, since: {} };
        function on(key, c, cond, map) {
          return F.onSnapshot(F.query(F.collection(db, c), cond), function (q) {
            st[key] = q.docs.map(function (d) { return map(d.data()); });
            if (st.requests && st.sent && st.friends && st.invites) cb(st);
          }, function (e) { console.warn('[amis]', e && e.code); if (err) err(e); });
        }
        var offs = [
          on('requests', 'friendReq', F.where('to', '==', uid), function (x) { return x.from; }),
          on('sent', 'friendReq', F.where('from', '==', uid), function (x) { return x.to; }),
          on('friends', 'friends', F.where('users', 'array-contains', uid), function (x) { var o = x.users[0] === uid ? x.users[1] : x.users[0]; st.since[o] = x.at; return o; }),
          on('invites', 'invites', F.where('to', '==', uid), function (x) { return { from: x.from, room: x.room, at: x.at }; })
        ];
        return function () { offs.forEach(function (f) { f(); }); };
      },
      wipe: async function () {
        var uid = me(), sets = [
          ['friendReq', F.where('to', '==', uid)], ['friendReq', F.where('from', '==', uid)], ['friends', F.where('users', 'array-contains', uid)],
          ['invites', F.where('to', '==', uid)], ['invites', F.where('from', '==', uid)]
        ];
        for (var i = 0; i < sets.length; i++) {
          try { var docs = await list(sets[i][0], [sets[i][1]]); for (var j = 0; j < docs.length; j++) await drop(sets[i][0], docs[j].id); } catch (e) {}
        }
        await drop('users', uid);
      }
    };

    window.a2gToken = function () { return auth.currentUser ? auth.currentUser.getIdToken() : Promise.resolve(''); };
    window.dispatchEvent(new Event('a2g-auth-ready'));

    // YouTube (lecture seule) : abonnements -> vidéos de moins de 60 s (Shorts)
    var ytToken = null, ytExp = 0;
    async function ytAuth() {
      if (ytToken && Date.now() < ytExp) return ytToken;
      var p = new U.GoogleAuthProvider();
      p.addScope('https://www.googleapis.com/auth/youtube.readonly');
      var res = await U.signInWithPopup(auth, p);
      var cred = U.GoogleAuthProvider.credentialFromResult(res);
      ytToken = cred && cred.accessToken; ytExp = Date.now() + 50 * 60 * 1000;
      return ytToken;
    }
    async function yt(path, params) {
      var r = await fetch('https://www.googleapis.com/youtube/v3/' + path + '?' + new URLSearchParams(params).toString(),
        { headers: { Authorization: 'Bearer ' + ytToken } });
      if (!r.ok) throw new Error('yt-' + r.status);
      return r.json();
    }
    function isoSecs(d) { var x = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ''); return x ? (+x[1] || 0) * 3600 + (+x[2] || 0) * 60 + (+x[3] || 0) : 9999; }
    window.a2gShorts = async function () {
      await ytAuth();
      var subs = await yt('subscriptions', { part: 'snippet', mine: 'true', maxResults: '50' });
      var chans = (subs.items || []).map(function (x) { return x.snippet.resourceId.channelId; });
      if (!chans.length) return [];
      var ch = await yt('channels', { part: 'contentDetails', id: chans.join(','), maxResults: '50' });
      var pls = (ch.items || []).map(function (x) { return x.contentDetails.relatedPlaylists.uploads; });
      var lists = await Promise.all(pls.map(function (pl) { return yt('playlistItems', { part: 'contentDetails', playlistId: pl, maxResults: '10' }); }));
      var ids = [];
      lists.forEach(function (l) { (l.items || []).forEach(function (x) { ids.push(x.contentDetails.videoId); }); });
      var out = [];
      for (var j = 0; j < ids.length; j += 50) {
        var vs = await yt('videos', { part: 'contentDetails,snippet', id: ids.slice(j, j + 50).join(','), maxResults: '50' });
        (vs.items || []).forEach(function (v) {
          if (isoSecs(v.contentDetails.duration) <= 60) out.push({ id: v.id, title: v.snippet.title, pub: v.snippet.publishedAt });
        });
      }
      out.sort(function (a, b) { return a.pub < b.pub ? 1 : -1; });
      return out.slice(0, 200);
    };
  } catch (e) {
    console.error('[comptes]', e);
    if (!window.a2gAuth) { window.__a2gAuthFailed = true; window.dispatchEvent(new Event('a2g-auth-failed')); }
  }
})();
