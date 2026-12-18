# Hide Me ! · AyBad · 0.5.0

[Android • APK de test](https://raw.githubusercontent.com/AyBad/hide-me/v0.5.0/downloads/HideMe-0.5.0.apk) · [Safari • accès privé](https://hide-me.tinklingsky128.chatgpt.site) · [Version 0.5.0](https://github.com/AyBad/hide-me/releases/tag/v0.5.0)

## Cache les animaux avant le festin de Gloups

Sur une grille de glace, glisse les blocs jusqu’à ce qu’ils recouvrent tous les animaux en même temps. Chaque bloc va tout droit et s’arrête devant un autre bloc, un rocher ou le bord. Tu peux aussi toucher un bloc puis une flèche. Au clavier, sélectionne un bloc avec Tab puis utilise les flèches.

Gloups suit tes mouvements. Lorsque tous les animaux sont cachés, même au dernier coup, il verse une larme. À court de coups, il avale les animaux à découvert.

<img src="docs/carte.png" width="240" alt="Carte de la Prairie sucrée"> <img src="docs/indice.png" width="240" alt="Un indice pour guider le premier mouvement">

## Le voyage

La Prairie sucrée, la Vallée framboise et les Sommets givrés comptent dix niveaux chacun. Termine les niveaux dans l’ordre pour progresser. Il faut entre 1 et 18 déplacements pour réussir chaque défi de façon optimale. La première zone accorde deux coups de marge, la deuxième un seul et la troisième exige un trajet optimal.

- **Indices** — Tu démarres avec 3 indices et tu ne peux jamais en garder plus de 3. Chaque première victoire en rapporte un si la réserve a de la place. Un indice indique le bloc, la direction et la destination pour deux mouvements au maximum. Suis la première flèche pour voir la suite. Si tu joues un autre coup, le guidage s’arrête. Si tu ne peux plus gagner, le jeu conserve ton indice.
- **Étoiles** — Une solution optimale sans aide vaut trois étoiles. Une solution plus longue ou un coup bonus en vaut deux. Utiliser un indice limite le résultat à une étoile. Tu peux rejouer pour améliorer ton record sur les 90 étoiles de la carte.
- **Vies** — Tu commences avec 5 vies. Une défaite ou un abandon après le premier mouvement en coûte une. Chaque déplacement est définitif. Une vie revient toutes les 20 minutes, même quand le jeu est fermé. Touche le cœur sur la carte pour voir la publicité maison de Lost & Rich. Regarde les 10 secondes jusqu’au bout pour regagner une vie. Cette promotion locale fonctionne hors connexion, sans régie publicitaire ni revenu.
- **Coffre** — Débloque les glaces émeraude, fraise et dorée aux niveaux 3, 15 et 25. Gloups peut porter les couleurs corail et menthe aux niveaux 8 et 20, puis une couronne au niveau 30. Touche un objet dans le coffre pour le mettre ou l’enlever. Termine le niveau 5 pour pouvoir ajouter un coup par partie et le niveau 10 pour passer à 6 vies.

La progression et la partie en cours sont enregistrées localement. Les étoiles des anciens défis sont transférées vers les niveaux correspondants. Les données restent propres à chaque appareil et navigateur. Le jeu fonctionne hors connexion sur Android, sans permission réseau ni caméra. Les polices Fredoka et Nunito sont accompagnées de leurs licences OFL.

<img src="docs/victoire.png" width="240" alt="Victoire, Gloups triste"> <img src="docs/defaite.png" width="240" alt="Défaite, Gloups rassasié">

## Lancer la version web

Depuis AyBad, exécuter `python3 -m http.server 3000 --directory web` puis ouvrir http://localhost:3000/. Pour servir aussi l'APK après compilation, utiliser `--directory dist`. Garder le reste du dossier privé.

## Produire l'APK de test

Sous Linux x86_64 avec Java 21, keytool, curl, zip, unzip, sha256sum et OpenSSL, exécuter `./prepare.sh` puis `./build.sh`. Le premier script récupère Android SDK Platform 35, Build Tools 35 et Eclipse ECJ. Les conditions de licence de ces outils s'appliquent. L'application Android requiert Android 8 ou plus et un WebView à jour.

Conserver en privé le dossier work/sign créé à la première compilation. La clé de test de la livraison est exclue des sources. Une nouvelle clé nécessite de désinstaller une version signée avec une autre clé, ce qui efface ses données. Pour les mises à jour, conserver le même identifiant et la même clé, augmenter versionCode et versionName dans android/AndroidManifest.xml et adapter le nom du fichier dans build.sh.

## Tests

Avec Python, Playwright, Chromium dans /usr/bin/chromium et les bibliothèques WebKit nécessaires, installer WebKit via `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/pw" python -m playwright install webkit`. Garder le serveur du jeu sur le port 3000.

- `python work/challenges.py` vérifie les 30 solutions optimales, les gestes, les récompenses et la sauvegarde. Le solveur utilise une recherche en largeur dans web/slide.js.
- `python work/reactions.py` vérifie le transfert des scores, les réactions animées, la protection des animaux cachés et la victoire au dernier coup.
- `python work/progress.py` vérifie le plafond des indices, le guidage sur deux coups, la reprise, les vies et la publicité.
- `python work/map.py` génère le paysage et les coordonnées des niveaux. `python work/draw.py` génère les décors de jeu et les pièces. `python work/icon.py` génère les icônes à partir du personnage vectoriel de web/index.html.
