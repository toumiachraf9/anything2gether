// Roue des mots : une case par personne dans le salon. Les règles sont validées par l'hôte (app-3.js) ; ici on dessine.
(function () {
  var TXT = {
    fr: { intro: '{n} / {m} cases remplies', ph: 'Votre mot', put: 'Mettre sur la roue', change: 'Changer mon mot', spin: 'Faire tourner', again: 'Nouvelle manche', host: "L'hôte peut lancer dès 2 mots. Tout le monde pourra lancer quand la roue sera pleine.", hostNow: 'Vous pouvez lancer dès 2 mots.', full: 'La roue est pleine : tout le monde peut la lancer !', spinning: 'La roue tourne…', win: 'La roue a choisi', by: 'mot de {n}' },
    en: { intro: '{n} / {m} slots filled', ph: 'Your word', put: 'Put it on the wheel', change: 'Change my word', spin: 'Spin', again: 'New round', host: 'The host can spin from 2 words. Everyone can spin once the wheel is full.', hostNow: 'You can spin from 2 words.', full: 'The wheel is full: anyone can spin it!', spinning: 'The wheel is spinning…', win: 'The wheel picked', by: '{n}’s word' },
    ar: { intro: '{n} / {m} خانات ممتلئة', ph: 'كلمتك', put: 'أضفها إلى العجلة', change: 'غيّر كلمتي', spin: 'أدر العجلة', again: 'جولة جديدة', host: 'يمكن للمضيف تدويرها بدءًا من كلمتين، وللجميع عندما تمتلئ.', hostNow: 'يمكنك تدويرها بدءًا من كلمتين.', full: 'العجلة ممتلئة: يمكن لأي شخص تدويرها!', spinning: 'العجلة تدور…', win: 'اختارت العجلة', by: 'كلمة {n}' }
  };
  var COLORS = ['#8ab4ff', '#f0709a', '#5fd3c4', '#b79cff', '#ffd07a', '#7fd0ff'];
  var NS = 'http://www.w3.org/2000/svg', DUR = 5000;
  var FX = { gid: 0, spin: 0, t0: 0, from: 0, to: 0 }, draft = '', typing = false;
  function el(tag, attrs, text) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function div(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pt(r, deg) { var a = (deg - 90) * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2); }

  window.drawWheel = function (body, g, me, host, ui, act) {
    var t = TXT[ui] || TXT.en, list = g.words || [], n = Math.max(g.slots || 1, list.length, 2), a = 360 / n;
    var full = list.length >= (g.slots || 1) && list.length >= 2, spinning = !!g.spinning;
    if (FX.gid !== g.id) FX = { gid: g.id, spin: 0, t0: 0, from: 0, to: 0 };
    if (g.spin && g.spin.id !== FX.spin) {                       // nouveau lancer : on part de la position actuelle
      var rest = FX.to % 360, center = (g.spin.i + g.spin.f) * a;
      FX = { gid: g.id, spin: g.spin.id, t0: Date.now(), from: rest, to: 360 * 6 + (360 - center) };
    }
    var elapsed = Date.now() - FX.t0, running = !!g.spin && elapsed < DUR;

    body.appendChild(div('p', 'wh-count', t.intro.replace('{n}', list.length).replace('{m}', g.slots || 1)));
    var stage = div('div', 'wh-stage' + (running ? ' run' : ''));
    var svg = el('svg', { viewBox: '-110 -110 220 220', class: 'wh-svg', role: 'img', 'aria-label': list.map(function (x) { return x.w; }).join(', ') });
    for (var i = 0; i < n; i++) {
      var it = list[i], col = COLORS[(i === n - 1 && n % COLORS.length === 1) ? 2 : i % COLORS.length];
      svg.appendChild(el('path', { d: 'M0 0L' + pt(100, i * a) + 'A100 100 0 ' + (a > 180 ? 1 : 0) + ' 1 ' + pt(100, (i + 1) * a) + 'Z', fill: it ? col : (i % 2 ? '#221f31' : '#2a2640'), stroke: '#100e1a', 'stroke-width': 1.6 }));
      var word = it ? it.w : '?', size = it ? Math.max(6.5, Math.min(12, 110 / Math.max(word.length, 6), a * .45)) : 13;
      var mid = (i + .5) * a;
      svg.appendChild(el('text', { x: 60, y: 0, transform: 'rotate(' + (mid - 90) + ')', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': size, class: it ? 'wh-word' : 'wh-empty' }, word));
    }
    var spinner = div('div', 'wh-spin'); spinner.appendChild(svg); stage.appendChild(spinner);
    stage.appendChild(div('i', 'wh-pin'));
    var hub = div('button', 'wh-hub'); hub.type = 'button'; hub.textContent = '▶';
    var may = !spinning && !running && list.length >= 2 && (host || full);
    hub.disabled = !may; hub.setAttribute('aria-label', t.spin);
    hub.addEventListener('click', function () { act({ a: 'spin' }); });
    stage.appendChild(hub);
    body.appendChild(stage);
    if (g.spin) {
      spinner.style.transform = 'rotate(' + FX.to + 'deg)';
      if (running && spinner.animate) spinner.animate([{ transform: 'rotate(' + FX.from + 'deg)' }, { transform: 'rotate(' + FX.to + 'deg)' }], { duration: DUR, easing: 'cubic-bezier(.12, .7, .12, 1)' }).currentTime = elapsed;
    } else FX.to = 0;

    if (g.spin && !running) {
      var res = div('div', 'wh-result'); res.setAttribute('role', 'status');
      res.appendChild(div('span', '', t.win)); res.appendChild(div('b', '', g.spin.w)); res.appendChild(div('small', '', t.by.replace('{n}', g.spin.name)));
      body.appendChild(res);
    } else body.appendChild(div('p', 'wh-hint', (running || spinning) ? t.spinning : full ? t.full : host ? t.hostNow : t.host));
    if (running) setTimeout(function () { if (window.wheelRefresh) window.wheelRefresh(); }, DUR - elapsed + 60);

    var mine = list.filter(function (x) { return x.me === me; })[0];
    var row = div('form', 'wh-form'), inp = div('input', 'wh-input');
    inp.type = 'text'; inp.maxLength = 16; inp.autocomplete = 'off'; inp.placeholder = mine ? mine.w : t.ph; inp.value = draft; inp.setAttribute('aria-label', t.ph);
    inp.addEventListener('input', function () { draft = inp.value; });
    inp.addEventListener('focus', function () { typing = true; });
    inp.addEventListener('blur', function () { if (inp.isConnected) typing = false; });
    var go = div('button', 'btn small', mine ? t.change : t.put); go.type = 'submit';
    inp.disabled = go.disabled = spinning || running;
    row.addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value.trim(); if (!v) return; draft = ''; typing = false; inp.value = ''; inp.blur(); act({ a: 'word', w: v }); });
    row.appendChild(inp); row.appendChild(go); body.appendChild(row);
    if (typing && !inp.disabled) inp.focus();                    // l'écran se redessine quand un ami ajoute un mot : on garde la saisie

    var actions = div('div', 'grow');
    var sp = div('button', 'btn small wh-go', t.spin); sp.type = 'button'; sp.disabled = !may; sp.addEventListener('click', function () { act({ a: 'spin' }); });
    actions.appendChild(sp);
    if (host && list.length) { var nw = div('button', 'btn small wh-alt', t.again); nw.type = 'button'; nw.disabled = spinning || running; nw.addEventListener('click', function () { draft = ''; act({ a: 'reset' }); }); actions.appendChild(nw); }
    body.appendChild(actions);
  };
})();
