#!/usr/bin/env python3
"""Met à jour automatiquement les numéros ?v=... des scripts (js/xxx.js?v=...) d'après le contenu du fichier.
Usage : python3 stamp-versions.py   (à lancer avant chaque mise en ligne, dans le dossier du site)
Un script modifié reçoit ainsi une nouvelle adresse : les navigateurs et le cache du site le rechargent tout de suite."""
import hashlib, re, pathlib
root = pathlib.Path(__file__).parent
pat = re.compile(r'((?:js/)?[\w.-]+\.js)\?v=[\w.-]+')
for page in ['app.html', 'login.html', 'index.html', 'profile.html', 'friends.html'] + [str(p.relative_to(root)) for p in (root / 'js').glob('*.js')]:
    f = root / page
    if not f.exists(): continue
    s = f.read_text(encoding='utf-8')
    def sub(m):
        name = m.group(1)
        t = root / (name if name.startswith('js/') else 'js/' + name)
        if not t.exists(): return m.group(0)
        return name + '?v=' + hashlib.md5(t.read_bytes()).hexdigest()[:8]
    n = pat.sub(sub, s)
    if n != s: f.write_text(n, encoding='utf-8'); print('mis à jour :', page)

# room.html (page de la salle) : copie générée de app.html — ne pas la modifier à la main
src = (root / 'app.html').read_text(encoding='utf-8')
room = src.replace('<head>', '<head>\n<!-- Fichier généré par stamp-versions.py à partir de app.html -->\n<meta name="robots" content="noindex">', 1)
out = root / 'room.html'
if not out.exists() or out.read_text(encoding='utf-8') != room:
    out.write_text(room, encoding='utf-8'); print('mis à jour : room.html')
