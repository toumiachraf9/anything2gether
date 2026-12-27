// Écran des jeux : affiche la partie et envoie les actions à la salle (les règles sont validées par l'hôte).
function $(id) { return document.getElementById(id); }
var STATE = { g: null, me: '', host: false, ui: 'fr' };
var GAME_ACT = function () {};
var PICK = null;
var QUIZ_WAIT = 0;                               // > 0 : une partie de quiz est demandée, on attend sa réponse                                   // jeu dont on choisit la langue
var GAME_TWO = { ttt: 1, rps: 1, memory: 1 };
var RPS_CH = ['Pierre', 'Feuille', 'Ciseaux'];
var RPS_KIND = { Pierre: 'rock', Feuille: 'paper', Ciseaux: 'scissors' };
var LANG_LABEL = { fr: 'Français', en: 'English', ar: 'العربية' };
var HS = '#f5a07f', HL = '#d9826a', HY = '#e8a722';
var NEEDS_LANG = { quiz: 1, series: 1 };
// icône de chaque jeu (menu des jeux)
var GAME_ICON = {
  wheel: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="27" r="17"/><path d="M24 10v34M9.5 18.5l29 17M38.5 18.5l-29 17" stroke-width="2"/><path d="M20 3h8l-4 8z" fill="currentColor"/></svg>',
  ttt: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6v36M30 6v36M6 18h36M6 30h36"/><path d="M8 8l8 8M16 8l-8 8" stroke-width="2.5"/><circle cx="36" cy="36" r="4" stroke-width="2.5"/></svg>',
  rps: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="18" width="14" height="16" rx="6"/><path d="M21 22h8a4 4 0 0 1 0 8h-8"/><path d="M29 14l5-6M34 14l-2-7M37 14l3-6" stroke-width="2.5"/></svg>',
  series: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="36" height="24" rx="4"/><path d="M18 40h12M24 34v6M15 6l9 4 9-4"/></svg>',
  color: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M24 6C12 6 6 14 6 24s6 18 14 18c4 0 4-4 2-7s0-6 4-6h6c8 0 12-5 12-11C44 12 36 6 24 6z"/><circle cx="15" cy="20" r="3" fill="currentColor"/><circle cx="24" cy="14" r="3" fill="currentColor"/><circle cx="33" cy="20" r="3" fill="currentColor"/></svg>',
  quiz: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="24" r="18"/><path d="M18 19a6 6 0 1 1 8 5.5c-1.5.7-2 2-2 3.5v1"/><circle cx="24" cy="34" r="1.6" fill="currentColor"/></svg>',
  memory: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="12" width="20" height="26" rx="4"/><rect x="22" y="8" width="20" height="26" rx="4" transform="rotate(8 32 21)"/><path d="M28 16c0-2 2-3 3-3s3 1 3 3c0 2-3 3-3 5M31 26v.5"/></svg>'
};
var GAME_KEYS = ['wheel', 'ttt', 'rps', 'series', 'color', 'quiz', 'memory'];

function gEl(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function T(key, vars) { return GT(STATE.ui, key, vars); }
function gName(g, i) { return g.players[i] ? g.players[i].name : '?'; }
function gPlayerIndex(g, cid) { if (!g || !g.players) return -1; for (var i = 0; i < g.players.length; i++) if (g.players[i].cid === cid) return i; return -1; }
function gBtn(text, fn, dis) {
  var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = text;
  if (dis) b.disabled = true; else b.addEventListener('click', fn);
  return b;
}
function handSVG(kind) {
  if (kind === 'rock') return '<svg viewBox="0 0 160 160" class="hsvg"><rect x="20" y="80" width="46" height="36" rx="18" fill="' + HS + '"/><rect x="40" y="56" width="94" height="90" rx="36" fill="' + HS + '"/><path d="M58 98h58M58 118h58M58 138h58" stroke="' + HL + '" stroke-width="3" stroke-linecap="round"/></svg>';
  if (kind === 'paper') return '<svg viewBox="0 0 160 160" class="hsvg">' +
    '<rect x="40" y="16" width="20" height="84" rx="10" fill="' + HS + '" transform="rotate(-14 50 100)"/>' +
    '<rect x="64" y="8" width="20" height="92" rx="10" fill="' + HS + '"/>' +
    '<rect x="88" y="14" width="20" height="88" rx="10" fill="' + HS + '" transform="rotate(12 98 100)"/>' +
    '<rect x="110" y="30" width="18" height="72" rx="9" fill="' + HS + '" transform="rotate(26 119 100)"/>' +
    '<rect x="36" y="84" width="96" height="66" rx="32" fill="' + HS + '"/>' +
    '<rect x="14" y="98" width="38" height="22" rx="11" fill="' + HS + '" transform="rotate(-32 33 109)"/>' +
    '<path d="M70 100v28M96 100v28" stroke="' + HL + '" stroke-width="3" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 160 160" class="hsvg">' +
    '<rect x="54" y="14" width="22" height="94" rx="11" fill="' + HS + '" transform="rotate(-16 65 100)"/>' +
    '<rect x="84" y="14" width="22" height="94" rx="11" fill="' + HS + '" transform="rotate(16 95 100)"/>' +
    '<rect x="44" y="90" width="78" height="60" rx="30" fill="' + HS + '"/>' +
    '<rect x="18" y="104" width="38" height="20" rx="10" fill="' + HS + '" transform="rotate(-30 37 114)"/>' +
    '<path d="M76 102v40" stroke="' + HL + '" stroke-width="3" stroke-linecap="round"/></svg>';
}

// ---------- messages et actions ----------
function flash(t) {
  var body = $('gbody'); if (!body) return;
  var p = $('gflash');
  if (!p) { p = gEl('p', 'gscore'); p.id = 'gflash'; body.insertBefore(p, body.firstChild); }
  p.textContent = t;
}
function sendAct(a) {
  if (window.parent && typeof window.parent.gameAct === 'function') { window.parent.gameAct(a); flash(T('sent', { a: a.a })); }
  else flash(T('not_linked'));
}
// une action (choix, réponse, arrivée, coup) est renvoyée tant que la salle ne l'a pas confirmée
var PENDING = null, PENDING_TRIES = 0, PENDING_T = null;
function pendingDone(a) {
  var g = STATE.g; if (!g) return true;
  if (a.a === 'pick') return !!(g.picked && g.picked[STATE.me]) || !!g.result;
  if (a.a === 'join') return g.status !== 'lobby' || (g.players || []).some(function (p) { return p.cid === STATE.me; });
  if (a.a === 'answer') return a.qi !== g.qi || !!(g.answers && g.answers[STATE.me] !== undefined) || !!g.revealed;
  if (a.a === 'move' && g.type === 'ttt') return !!g.board[a.i];
  if (a.a === 'paint') return !!(g.regions && g.regions[a.r] !== null);
  return true;
}
var MY_ANS = null;                                // mon choix à la question en cours (les réponses des autres restent cachées jusqu'à la révélation)
function act(a) {
  if (a.a === 'answer' && STATE.g) MY_ANS = { id: STATE.g.id, qi: a.qi, k: a.k };
  sendAct(a);
  if (['pick', 'join', 'answer', 'move', 'paint'].indexOf(a.a) < 0) return;
  PENDING = a; PENDING_TRIES = 0; clearInterval(PENDING_T);
  PENDING_T = setInterval(function () {
    if (!PENDING || pendingDone(PENDING) || ++PENDING_TRIES > 5) { clearInterval(PENDING_T); PENDING = null; return; }
    sendAct(PENDING);
  }, 1200);
}

// ---------- textes d'état ----------
function gStatus(g, mine) {
  if (g.status === 'lobby') return T('lobby');
  if (g.type === 'memory') {
    if (g.status === 'over') return T('g_mem_done');
    var mp = g.players[g.turn];
    return T('g_mem_turn', { n: mp ? mp.name : '?' });
  }
  if (g.type === 'ttt') {
    if (g.status === 'over') return g.winner < 0 ? T('draw') : T('win_named', { n: gName(g, g.winner) });
    return T('turn', { n: gName(g, g.turn) }) + (g.turn === mine ? ' ' + T('you') : '');
  }
  if (g.type === 'rps') {
    if (g.result) return g.result.w < 0 ? T('rps_draw') : T('rps_win', { n: gName(g, g.result.w) });
    if (mine < 0) return T('rps_secret');
    if (g.picked[STATE.me]) return T('rps_sent');
    return T('rps_pick');
  }
  if (g.type === 'wordle') {
    if (g.status === 'over') return g.won ? T('wordle_win') : T('wordle_lose', { w: g.word });
    return T('wordle_status', { i: g.rows.length + 1 });
  }
  if (g.type === 'color') { var who = g.players[g.turn % g.players.length]; return g.status === 'over' ? T('color_done') : T('turn', { n: who ? who.name : '?' }) + (g.turn % g.players.length === mine ? ' ' + T('you') : ''); }
  if (g.type === 'quiz' && g.status === 'batchdone') return T('quiz_batch_done');
  if (g.type === 'quiz') return g.status === 'over' ? T('quiz_done') : T('quiz_q', { i: g.qi + 1, n: g.qs.length });
  return '';
}
function gScoreText(g) {
  return Object.keys(g.pn || {}).map(function (k) { return g.pn[k] + ' : ' + (g.scores[k] || 0); }).join(' · ');
}
function rpsLabel(c) { return T('rps_' + c.toLowerCase()); }

// ---------- dessin des jeux ----------
function drawRps(body, g, mine) {
  var blob = gEl('div', 'blob rpsblob');
  [['14%', '6%', -38, 74], ['10%', '78%', 14, 60], ['78%', '74%', 58, 46]].forEach(function (sp) {
    var e = gEl('i', 'spike'); e.style.top = sp[0]; e.style.left = sp[1]; e.style.width = sp[3] + 'px'; e.style.transform = 'rotate(' + sp[2] + 'deg)'; blob.appendChild(e);
  });
  var waiting = !g.result && Object.keys(g.picked || {}).length > 0;
  var bk = 'rock', tk = 'rock';
  if (g.result) { bk = RPS_KIND[g.result.c[0]]; tk = RPS_KIND[g.result.c[1]]; }
  var topEl = gEl('div', 'hand top'), botEl = gEl('div', 'hand bottom');
  topEl.innerHTML = handSVG(tk); botEl.innerHTML = handSVG(bk);
  if (waiting) { topEl.classList.add('shake'); botEl.classList.add('shake'); }
  if (g.result) { topEl.classList.add('pop'); botEl.classList.add('pop'); }
  blob.appendChild(topEl); blob.appendChild(botEl);
  body.appendChild(blob);
  if (mine >= 0 && g.players.length === 2 && !g.result && !g.picked[STATE.me]) {
    var ch = gEl('div', 'choices');
    RPS_CH.forEach(function (c) {
      var b = gEl('button', 'choice', rpsLabel(c)); b.type = 'button';
      b.insertAdjacentHTML('afterbegin', handSVG(RPS_KIND[c]));
      b.addEventListener('click', function () { act({ a: 'pick', c: c }); });
      ch.appendChild(b);
    });
    body.appendChild(ch);
  }
  if (g.result && mine >= 0) body.appendChild(gBtn(T('next_round'), function () { act({ a: 'next' }); }));
  body.appendChild(gEl('p', 'gscore', T('score_line') + ' ' + gName(g, 0) + ' ' + g.score[0] + ' · ' + (g.players[1] ? g.players[1].name : '—') + ' ' + g.score[1] + ' · ' + T('draws') + ' ' + g.score[2]));
}
function drawTtt(body, g, mine) {
  var blob = gEl('div', 'blob tttblob'), grid = gEl('div', 'cgrid');
  g.board.forEach(function (v, i) {
    var can = g.status === 'play' && mine === g.turn && !v;
    var cell = gEl('button', 'cell' + (g.line && g.line.indexOf(i) >= 0 ? ' hit' : '')); cell.type = 'button';
    cell.disabled = !can;
    if (v === 'X') cell.innerHTML = '<svg viewBox="0 0 60 60" class="mark"><path class="draw" d="M14 14L46 46M46 14L14 46" stroke="' + HS + '" stroke-width="7" stroke-linecap="round" fill="none"/></svg>';
    if (v === 'O') cell.innerHTML = '<svg viewBox="0 0 60 60" class="mark"><circle class="draw" cx="30" cy="30" r="19" fill="none" stroke="' + HY + '" stroke-width="7"/></svg>';
    cell.addEventListener('click', function () { act({ a: 'move', i: i }); });
    grid.appendChild(cell);
  });
  blob.appendChild(grid); body.appendChild(blob);
}
function drawWordle(body, g) {
  var blob = gEl('div', 'blob wblob'), grid = gEl('div', 'wgrid2');
  for (var r = 0; r < 6; r++) {
    var rw = g.rows[r];
    for (var j = 0; j < 5; j++) {
      var letter = rw ? rw.d[j] : '';
      var t = gEl('div', 'tile' + (rw ? ' ' + rw.r[j] : '') + (rw && r === g.rows.length - 1 ? ' flip' : ''), letter.toUpperCase());
      t.style.animationDelay = (j * 120) + 'ms';
      grid.appendChild(t);
    }
  }
  blob.appendChild(grid); body.appendChild(blob);
  if (g.status === 'play') {
    var f = gEl('div', 'wrow');
    var inp = gEl('input', 'wig'); inp.type = 'text'; inp.maxLength = 12; inp.autocomplete = 'off'; inp.placeholder = T('word_ph');
    var go = gBtn(T('validate'), function () { var v = inp.value; inp.value = ''; act({ a: 'guess', w: v }); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
    f.appendChild(inp); f.appendChild(go); body.appendChild(f);
  }
}
// noms des joueurs ayant choisi cette réponse (-1 = je ne sais pas) : seulement après la révélation
function quizWho(g, k) {
  if (!g.revealed) return '';
  return Object.keys(g.answers || {}).filter(function (c) { return g.answers[c] === k; })
    .map(function (c) { return (g.pn && g.pn[c]) || '?'; }).join(', ');
}
// mon choix : jamais celui des autres avant que tout le monde ait répondu
function quizMine(g) {
  var v = g.answers && g.answers[STATE.me];
  if (typeof v === 'number') return v;
  if (v !== undefined && MY_ANS && MY_ANS.id === g.id && MY_ANS.qi === g.qi) return MY_ANS.k;
  return v !== undefined ? -2 : undefined;           // -2 : j'ai répondu, choix inconnu de cet écran
}
// ---------- affichage du quiz : couleurs, animations, retour sur la réponse ----------
var QSHAPE = ['▲', '◆', '●', '■'];
var QLET = ['A', 'B', 'C', 'D'];
var FX = { q: '', r: '', gid: 0, streak: 0, t: '', t0: 0 };         // pour ne jouer chaque animation qu'une seule fois
function nameColor(n) { var h = 0; String(n).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) % 360; }); return 'hsl(' + h + ',62%,52%)'; }
function chip(name, extra) {
  var c = gEl('span', 'pchip' + (extra ? ' ' + extra : ''));
  var av = gEl('i', 'pav', (Array.from(name || '?')[0] || '?').toUpperCase()); av.style.background = nameColor(name);
  c.appendChild(av); c.appendChild(gEl('span', 'pnm', name)); return c;
}
function confetti(host) {
  var cols = ['#ffb347', '#2eaf62', '#2d7dd2', '#e2445c', '#f2b705', '#a57bd9'];
  var layer = gEl('div', 'fxlayer');
  for (var i = 0; i < 30; i++) {
    var p = gEl('i', 'conf');
    p.style.left = (10 + Math.random() * 80) + '%'; p.style.background = cols[i % cols.length];
    p.style.setProperty('--dx', ((Math.random() - .5) * 220) + 'px'); p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    p.style.animationDelay = (Math.random() * 120) + 'ms'; layer.appendChild(p);
  }
  host.appendChild(layer); setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1900);
}
// tableau des scores : classé, avec médailles et « +1 » de la question qui vient d'être révélée
function drawBoard(body, g, gained) {
  var ids = Object.keys(g.pn || {});
  if (!ids.length) return;
  ids.sort(function (x, y) { return (g.scores[y] || 0) - (g.scores[x] || 0); });
  var box = gEl('div', 'board');
  var medals = ['🥇', '🥈', '🥉'];
  ids.forEach(function (c, i) {
    var row = gEl('div', 'brow' + (c === STATE.me ? ' me' : ''));
    row.appendChild(gEl('span', 'brank', medals[i] || String(i + 1)));
    row.appendChild(chip(g.pn[c]));
    var sc = gEl('b', 'bscore', String(g.scores[c] || 0)); row.appendChild(sc);
    if (gained && gained[c]) row.appendChild(gEl('span', 'bplus', '+1'));
    box.appendChild(row);
  });
  body.appendChild(box);
}
function drawQuiz(body, g, mine) {
  if (g.id !== FX.gid) { FX = { q: '', r: '', gid: g.id, streak: 0, t: '', t0: 0 }; }
  if (g.status === 'over' || g.status === 'batchdone') {
    var fin = gEl('div', 'qend');
    if (g.status === 'over') fin.appendChild(gEl('div', 'qtrophy', '🏆'));
    fin.appendChild(gEl('p', 'gmsg', g.status === 'over' ? T('quiz_done') : T('quiz_batch_done')));
    body.appendChild(fin);
    drawBoard(body, g);
    if (g.status === 'batchdone') {
      var br = gEl('div', 'grow');
      br.appendChild(gBtn(T('more10'), function () { act({ a: 'more' }); }));
      br.appendChild(gBtn(T('end_quiz'), function () { act({ a: 'end' }); }));
      body.appendChild(br);
    }
    return;
  }
  if (g.src === 'api') body.appendChild(gEl('p', 'gscore', T('quiz_src')));
  if (g.lang === 'ar' && g.bank === 'general') body.appendChild(gEl('p', 'gscore', T('quiz_src_ar')));
  var Q = g.qs[g.qi], mineA = quizMine(g);
  var qkey = g.id + ':' + g.qi, newQ = FX.q !== qkey; FX.q = qkey;
  var rkey = g.revealed ? qkey : '', newR = !!rkey && FX.r !== rkey; if (rkey) FX.r = rkey;
  var iRight = g.revealed && mineA === g.correct, iNone = g.revealed && (mineA === undefined || mineA === -1 || mineA === -2);
  if (newR) {
    FX.streak = iRight ? FX.streak + 1 : 0;
    try { if (navigator.vibrate) navigator.vibrate(iRight ? [30, 40, 30] : 120); } catch (e) {}
  }
  var gained = null;
  if (g.revealed) { gained = {}; Object.keys(g.answers || {}).forEach(function (c) { if (g.answers[c] === g.correct) gained[c] = 1; }); }

  var card = gEl('div', 'qcard qv2' + (newQ ? ' enter' : '') + (newR ? (iRight ? ' fxright' : ' fxwrong') : ''));
  var top = gEl('div', 'qtop');
  top.appendChild(gEl('span', 'qbadge', T('quiz_q', { i: g.qi + 1, n: g.qs.length })));
  if (FX.streak >= 2 && g.revealed) top.appendChild(gEl('span', 'qstreak', '🔥 ' + T('fx_streak', { n: FX.streak })));
  card.appendChild(top);
  var bar = gEl('div', 'qbar'), fill = gEl('i', ''); fill.style.width = (((g.qi + (g.revealed ? 1 : 0)) / g.qs.length) * 100) + '%'; bar.appendChild(fill); card.appendChild(bar);
  card.appendChild(gEl('p', 'qq', Q.q));

  var opts = gEl('div', 'qopts');
  var answered = mineA !== undefined;
  Q.c.forEach(function (txt, k) {
    var b = gEl('button', 'qopt q' + k); b.type = 'button';
    b.appendChild(gEl('span', 'qico', g.revealed && k === g.correct ? '✓' : (g.revealed && mineA === k ? '✗' : QSHAPE[k])));
    b.appendChild(gEl('span', 'qtxt', txt));
    b.disabled = g.revealed || answered;
    if (newQ) b.style.animationDelay = (k * 70) + 'ms';
    if (!g.revealed && mineA === k) b.classList.add('mine');
    if (!g.revealed && answered && mineA !== k) b.classList.add('dim');
    if (g.revealed) {
      if (k === g.correct) b.classList.add('right'); else if (mineA === k) b.classList.add('wrong'); else b.classList.add('dim');
    }
    b.addEventListener('click', function () { act({ a: 'answer', k: k, qi: g.qi }); });
    var wrap = gEl('div', 'qwrap'); wrap.appendChild(b);
    var who = quizWho(g, k); if (who) wrap.appendChild(gEl('span', 'qwho', '👥 ' + who));
    opts.appendChild(wrap);
  });
  var dk = gEl('button', 'qopt qdk'); dk.type = 'button';
  dk.appendChild(gEl('span', 'qico', '🤷')); dk.appendChild(gEl('span', 'qtxt', T('dont_know')));
  dk.disabled = g.revealed || answered;
  if (!g.revealed && mineA === -1) dk.classList.add('mine');
  if (!g.revealed && answered && mineA !== -1) dk.classList.add('dim');
  if (g.revealed) dk.classList.add(mineA === -1 ? 'wrong' : 'dim');
  dk.addEventListener('click', function () { act({ a: 'answer', k: -1, qi: g.qi }); });
  var dwrap = gEl('div', 'qwrap qwide'); dwrap.appendChild(dk);
  var dwho = quizWho(g, -1); if (dwho) dwrap.appendChild(gEl('span', 'qwho', '👥 ' + dwho));
  opts.appendChild(dwrap);
  card.appendChild(opts);

  if (g.revealed) {                                    // retour sur ma réponse
    var fb = gEl('div', 'qfb ' + (iRight ? 'good' : (iNone ? 'none' : 'bad')) + (newR ? ' pop' : ''));
    fb.appendChild(gEl('span', 'qfbico', iRight ? '🎉' : (iNone ? '🤔' : '😅')));
    var tx = gEl('div', 'qfbtx');
    tx.appendChild(gEl('b', '', iRight ? T('fx_right') : (iNone ? T('fx_none') : T('fx_wrong'))));
    if (!iRight) tx.appendChild(gEl('span', '', T('fx_was', { a: Q.c[g.correct] })));
    else tx.appendChild(gEl('span', '', '+1'));
    fb.appendChild(tx); card.appendChild(fb);
    if (newR && iRight) confetti(card);
  } else {                                             // attente : qui a répondu (pas quoi)
    if (g.warn) {                                      // 1 min sans réponse de quelqu'un : compte à rebours visible
      if (FX.t !== qkey) { FX.t = qkey; FX.t0 = Date.now(); }
      var cd = gEl('div', 'qtimer'); cd.setAttribute('data-ms', String(g.warn)); cd.setAttribute('data-t0', String(FX.t0));
      cd.appendChild(gEl('span', 'qtico', '⏱'));
      cd.appendChild(gEl('b', 'qtnum', Math.ceil(Math.max(0, g.warn - (Date.now() - FX.t0)) / 1000) + ' s'));
      card.appendChild(cd);
    }
    var done = Object.keys(g.answers || {});
    if (answered) {
      var w = gEl('div', 'qwait'); w.appendChild(gEl('span', 'qdots', '●●●')); w.appendChild(gEl('span', '', T('waiting')));
      card.appendChild(w);
    }
    var cr = gEl('div', 'qchips');
    done.forEach(function (c) { cr.appendChild(chip((g.pn && g.pn[c]) || '?', 'pop')); });
    if (!done.length) cr.appendChild(gEl('span', 'qnone', T('no_answer_yet')));
    card.appendChild(cr);
  }
  body.appendChild(card);

  var qrow = gEl('div', 'grow');
  // plus de bouton « Question suivante » : la question suivante arrive 2 secondes après les résultats
  body.appendChild(qrow);
  drawBoard(body, g, newR ? gained : null);
}

// décompte du minuteur (sans redessiner l'écran)
setInterval(function () {
  var el = document.querySelector('.qtimer'); if (!el) return;
  var left = Math.max(0, (+el.getAttribute('data-ms')) - (Date.now() - (+el.getAttribute('data-t0'))));
  var n = el.querySelector('.qtnum'); if (n) n.textContent = Math.ceil(left / 1000) + ' s';
  el.classList.toggle('low', left <= 10000);
}, 250);

// ---------- coloriage : un tour par joueur, une couleur et une zone à chaque tour ----------
var PAINT_C = null;
function drawColor(body, g, mine) {
  var sub = COLOR_SUBJECTS.filter(function (x) { return x.id === g.subject; })[0];
  if (!sub) return;
  var myTurn = g.status === 'play' && mine >= 0 && (g.turn % g.players.length) === mine;
  var wrap = gEl('div', 'blob colorblob');
  wrap.innerHTML = '<svg viewBox="0 0 300 300" class="csvg">' + colorMarkup(sub, g.regions) + '</svg>';
  wrap.querySelectorAll('[data-r]').forEach(function (el) {
    var i = +el.getAttribute('data-r');
    if (myTurn && g.regions[i] === null) {
      el.style.cursor = 'pointer';
      el.addEventListener('click', function () {
        if (!PAINT_C) { flash(T('pick_color')); return; }
        act({ a: 'paint', r: i, c: PAINT_C }); PAINT_C = null;
      });
    }
  });
  body.appendChild(wrap);
  if (g.status === 'play' && myTurn) {
    body.appendChild(gEl('p', 'gscore', T('pick_color')));
    var pal = gEl('div', 'palette');
    COLOR_PALETTE.forEach(function (c) {
      var b = gEl('button', 'swatch' + (PAINT_C === c ? ' on' : '')); b.type = 'button'; b.style.background = c;
      b.addEventListener('click', function () { PAINT_C = c; renderGame(); });
      pal.appendChild(b);
    });
    body.appendChild(pal);
  }
  if (g.status === 'over') {
    var crow = gEl('div', 'grow');
    crow.appendChild(gBtn(T('save_img'), function () { saveColorImage(g, sub); }));
    crow.appendChild(gBtn(T('next_img'), function () { PAINT_C = null; act({ a: 'nextimg' }); }));
    body.appendChild(crow);
  }
}
// sauvegarde l'image terminée au format PNG
function saveColorImage(g, sub) {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#ffffff"/>' +
    colorMarkup(sub, g.regions).replace(/ data-r="\d+"/g, '') + '</svg>';
  var img = new Image();
  img.onload = function () {
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 900;
    cv.getContext('2d').drawImage(img, 0, 0, 900, 900);
    cv.toBlob(function (blob) {
      if (!blob) { flash('Sauvegarde impossible sur cet appareil.'); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'coloriage.png';
      document.body.appendChild(a); a.click(); a.remove();
    }, 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// ---------- choix de la langue (quiz et Lost / The 100) ----------
// ---------- Devine le personnage, Pendu, Dessin et devinette, Memory ----------
function drawMemory(body, g, mine) {
  var grid = gEl('div', 'mgrid');
  var n = g.faces.length;
  for (var i = 0; i < n; i++) (function (idx) {
    var face = g.faces[idx];
    var b = gEl('button', 'mcard2' + (g.done[idx] ? ' done' : (face ? ' open' : '')), face || '?'); b.type = 'button';
    b.disabled = !(g.status === 'play' && mine === g.turn && face === null && !g.done[idx]);
    b.addEventListener('click', function () { act({ a: 'flip', i: idx }); });
    grid.appendChild(b);
  })(i);
  body.appendChild(grid);
  var p0 = g.players[0] ? g.players[0].name : '—', p1 = g.players[1] ? g.players[1].name : '—';
  body.appendChild(gEl('p', 'gscore', T('g_scores') + p0 + ' ' + g.pts[0] + ' · ' + p1 + ' ' + g.pts[1]));
}

function drawPicker(body) {
  body.appendChild(gEl('p', 'gmsg', T('pick_lang')));
  var row = gEl('div', 'menu');
  GAME_LANGS_LIST().forEach(function (lg) {
    var b = gEl('button', 'mcard'); b.type = 'button';
    b.appendChild(gEl('span', 'mname', LANG_LABEL[lg]));
    b.addEventListener('click', function () {
      act({ a: 'open', type: PICK, lang: lg });
      if (PICK === 'quiz' || PICK === 'series') { QUIZ_WAIT = Date.now(); setTimeout(renderGame, 20000); }   // attente de la partie : spinner
      PICK = null; renderGame();
    });
    row.appendChild(b);
  });
  body.appendChild(row);
  body.appendChild(gBtn(T('lang_back'), function () { PICK = null; renderGame(); }));
}
function GAME_LANGS_LIST() { return ['fr', 'en', 'ar']; }

// ---------- écran ----------
function renderGame() {
  var body = $('gbody'), title = $('gtitle'), box = $('gbox'); if (!body) return;
  if (box) box.dir = STATE.ui === 'ar' ? 'rtl' : 'ltr';
  if (title) title.textContent = T('games_title');
  var closeBtn = $('g-close'); if (closeBtn) closeBtn.textContent = T('close');
  body.textContent = '';
  if (!STATE.g) {
    title.textContent = T('games_title');
    if (QUIZ_WAIT && Date.now() - QUIZ_WAIT < 20000) {                  // partie de quiz en préparation (questions en cours de chargement)
      var sp = gEl('div', 'gspin'); sp.setAttribute('role', 'status'); sp.setAttribute('aria-live', 'polite');
      sp.appendChild(gEl('span', 'gspin-ring')); sp.appendChild(gEl('p', 'gmsg', T('quiz_loading')));
      body.appendChild(sp); return;
    }
    if (PICK) { drawPicker(body); return; }
    body.appendChild(gEl('p', 'gmsg', T('menu_intro')));
    var menu = gEl('div', 'menu');
    GAME_KEYS.forEach(function (k, i) {
      var mb = gEl('button', 'mcard'); mb.type = 'button'; mb.style.setProperty('--i', i);
      var mico = gEl('span', 'mico'); mico.innerHTML = GAME_ICON[k] || ''; mb.appendChild(mico);
      mb.appendChild(gEl('span', 'mname', T('name_' + k)));
      mb.appendChild(gEl('span', 'mdesc', T('desc_' + k)));
      mb.addEventListener('click', function () {
        if (NEEDS_LANG[k]) { PICK = k; renderGame(); }
        else act({ a: 'open', type: k });
      });
      menu.appendChild(mb);
    });
    body.appendChild(menu); return;
  }
  var g = STATE.g, mine = gPlayerIndex(g, STATE.me);
  title.textContent = T('name_' + g.type);
  if (g.type !== 'wheel' && !(g.type === 'quiz' && g.status === 'play')) body.appendChild(gEl('p', 'gmsg', gStatus(g, mine)));   // le quiz affiche déjà « Question i / n » dans sa carte
  if (g.type === 'ttt') drawTtt(body, g, mine);
  if (g.type === 'rps') drawRps(body, g, mine);
  if (g.type === 'wordle') drawWordle(body, g);
  if (g.type === 'quiz') drawQuiz(body, g, mine);
  if (g.type === 'color') drawColor(body, g, mine);
  if (g.type === 'memory') drawMemory(body, g, mine);
  if (g.type === 'wheel' && window.drawWheel) window.drawWheel(body, g, STATE.wheelMe, STATE.host, STATE.ui, act);
  if (g.msg) body.appendChild(gEl('p', 'gmsg', g.msg));
  var row = gEl('div', 'grow');
  if (((GAME_TWO[g.type] && g.status === 'lobby') || (g.type === 'color' && g.status === 'play')) && mine < 0) row.appendChild(gBtn(g.type === 'color' ? T('color_join') : T('join'), function () { act({ a: 'join' }); }));
  if (mine >= 0 || STATE.host || g.status === 'over') row.appendChild(gBtn(T('stop'), function () { act({ a: 'close' }); }));
  body.appendChild(row);
}

// appelé par la salle : affiche la partie en cours et envoie les actions à la salle
window.GameUI = {
  show: function (game, me, host, actFn, ui, tab) {
    STATE.wheelMe = tab;
    STATE.g = game || null; STATE.me = me; STATE.host = !!host; GAME_ACT = actFn;
    if (game) QUIZ_WAIT = 0;                                         // la partie est arrivée : fin de l'attente
    if (ui && GAME_LANGS_LIST().indexOf(ui) >= 0) STATE.ui = ui;
    renderGame();
  }
};
$('g-close').addEventListener('click', function () {
  if (window.parent && window.parent.closeGamesFromFrame) window.parent.closeGamesFromFrame();
});
