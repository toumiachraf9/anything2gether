/* Comptes : Firebase Authentication (e-mail, Google) + profil (pseudo, photo 128 px) dans Firestore. Les clés sont publiques. */
(async function () {
  try {
    var base = 'https://www.gstatic.com/firebasejs/11.0.2/';
    var A = await import(base + 'firebase-app.js');
    var U = await import(base + 'firebase-auth.js');
    var F = await import(base + 'firebase-firestore.js');
    var app = A.initializeApp({
      apiKey: "AIzaSyBMLpHz3JBPI1_RFYXcl4PdHhE10FB_v8Q",
      authDomain: "anything2gether-9be31.firebaseapp.com",
      projectId: "anything2gether-9be31",
      storageBucket: "anything2gether-9be31.firebasestorage.app",
      messagingSenderId: "904544548153",
      appId: "1:904544548153:web:9d38f5cee9b80af31de4e8"
    });
    var auth = U.getAuth(app);
    auth.languageCode = 'fr';
    var db = F.getFirestore(app);
    var prof = null;
    function fallbackName(u) { return u.displayName || (u.email || '').split('@')[0]; }
    function build(u, p) {
      if (!u) return null;
      var pid = (u.providerData && u.providerData[0] && u.providerData[0].providerId) || 'password';
      return { uid: u.uid, name: (p && p.name) || fallbackName(u), email: u.email || '', avatar: (p && p.avatar) || u.photoURL || '',
               provider: pid, created: (u.metadata && u.metadata.creationTime) || '', googlePhoto: !!(u.photoURL && !(p && p.avatar)), theme: (p && p.theme) || '' };
    }
    function emit(o) { window.__a2gUser = o; window.dispatchEvent(new CustomEvent('a2g-user', { detail: o })); }
    async function loadProf(u) {
      try { var s = await F.getDoc(F.doc(db, 'profiles', u.uid)); return s.exists() ? s.data() : null; } catch (e) { return null; }
    }
    async function pub(u) { prof = u ? await loadProf(u) : null; emit(build(u, prof)); }
    U.onAuthStateChanged(auth, function (u) { pub(u); });
    U.getRedirectResult(auth).catch(function () {});
    window.a2gAuth = {
      signIn: function (em, pw) { return U.signInWithEmailAndPassword(auth, em, pw); },
      signUp: function (em, pw, name) {
        return U.createUserWithEmailAndPassword(auth, em, pw).then(function (c) {
          return U.updateProfile(c.user, { displayName: String(name || '').slice(0, 20) }).then(function () { return pub(auth.currentUser); });
        });
      },
      google: function () {
        var p = new U.GoogleAuthProvider();
        return U.signInWithPopup(auth, p).catch(function (e) {
          if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return U.signInWithRedirect(auth, p);
          throw e;
        });
      },
      reset: function (em) { return U.sendPasswordResetEmail(auth, em); },
      out: function () { return U.signOut(auth); },
      saveTheme: async function (themeJson) {
        var u = auth.currentUser; if (!u) throw new Error('not-signed-in');
        await F.setDoc(F.doc(db, 'profiles', u.uid), { theme: String(themeJson || '').slice(0, 2000) }, { merge: true });
        prof = Object.assign({}, prof || {}, { theme: String(themeJson || '') }); emit(build(u, prof));
      },
      saveProfile: async function (name, avatar) {
        var u = auth.currentUser; if (!u) throw new Error('not-signed-in');
        var data = { name: String(name || '').trim().slice(0, 20) || fallbackName(u), avatar: avatar || '' };
        await F.setDoc(F.doc(db, 'profiles', u.uid), data, { merge: true });
        prof = data; emit(build(u, prof));
      }
    };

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
  } catch (e) { console.error('[comptes]', e); }
})();
