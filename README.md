# anything2gether

Regardez ensemble des vidéos (YouTube, Dailymotion, Twitch, Kick, Facebook) ou vos propres fichiers,
en synchronisation, entre plusieurs appareils (connexion pair à pair WebRTC via PeerJS).

## Fichiers principaux

- `index.html` : page de présentation
- `app.html` : l'application
- `room.html` : adresse de la salle ; copie générée par `stamp-versions.py`, à relancer après toute modification de `app.html`
- `profile.html` : profil du compte
- `spotify-callback.html` : retour de connexion Spotify
- `js/` : code de l'application ; `quiz-banks.js` charge les questions du quiz à la demande
- `sw-a2g.js` : service worker de lecture des fichiers reçus en P2P

## Lancer en local

Le site est statique : servir le dossier avec n'importe quel serveur HTTP, par exemple :

    python3 -m http.server 8000

puis ouvrir http://localhost:8000/app.html
