# Hide Me ! · AyBad · 0.7.0

[Android • APK de test](https://raw.githubusercontent.com/AyBad/hide-me/v0.7.0/downloads/HideMe-0.7.0.apk) · [Safari • accès privé](https://hide-me.tinklingsky128.chatgpt.site) · [Version 0.7.0](https://github.com/AyBad/hide-me/releases/tag/v0.7.0)

## Cache les animaux avant le festin de Gloups

Sur une grille de glace, glisse les blocs jusqu’à ce qu’ils recouvrent tous les animaux en même temps. Chaque bloc va tout droit et s’arrête devant un autre bloc, un rocher ou le bord. Tu peux aussi toucher un bloc puis une flèche. Au clavier, sélectionne un bloc avec Tab puis utilise les flèches.

Gloups suit tes mouvements. Lorsque tous les animaux sont cachés, même au dernier coup, il verse une larme. À court de coups, il avale les animaux à découvert.

## 1 000 niveaux, 100 mondes

[Voir les transitions et le niveau 31 en vidéo](https://raw.githubusercontent.com/AyBad/hide-me/v0.7.0/docs/voyage.mp4)

Touche **Mondes** pour parcourir les étapes accessibles. Choisis un numéro pour jouer directement ou touche le paysage pour visiter la carte. Le bouton « Mon niveau » recentre la liste. Une porte mystérieuse annonce la suite. Les futurs mondes restent cachés jusqu’à leur ouverture.

Le chemin s’illumine quand tu progresses. Termine les dix niveaux d’un monde pour passer au suivant, puis gagne ses 30 étoiles pour l’insigne doré. Tu peux aussi balayer la carte verticalement entre les mondes accessibles. Les 100 mondes combinent six paysages illustrés, des variantes de couleur et de tracé et des guirlandes de saison. Les personnages apparaissent sur le plateau, où les animaux dansent à chaque victoire.

| Carte | Mondes ouverts | Cadeau du jour |
|---|---|---|
| ![Carte](docs/carte.png) | ![Mondes](docs/mondes.png) | ![Coffre](docs/coffre.png) |

## Quatre nouvelles mécaniques

| Dès le niveau | Découverte | Comment jouer |
|---|---|---|
| 31 | Caisse | Percute la caisse. Elle se brise et le glaçon s’arrête à sa place. |
| 41 | Miel | Le glaçon s’arrête sur la case collante. Tu peux le relancer dans une autre direction. |
| 51 | Clé et porte | Passe sur la clé pour ouvrir la porte jusqu’à la fin de la partie. |
| 61 | Portails | Glisse dans un portail pour rejoindre l’autre. Si la sortie est occupée, tu restes à l’entrée. |

Chaque découverte commence par un défi de deux coups. À partir du niveau 71, les puzzles peuvent associer deux mécaniques. La marge de coups diminue au fil des dix niveaux de chaque nouveau monde. Les anciens défis gardent leurs limites.

<img src="docs/caisse.png" width="240" alt="Caisse du niveau 31"> <img src="docs/indice.png" width="240" alt="Trajet montré par un indice">

## Vies, objets et progression

- **Indices** — Tu démarres avec 3 indices et tu ne peux jamais en garder plus de 3. Chaque première victoire en rapporte un si la réserve a de la place. Un indice indique le bloc, la direction et la destination pour deux mouvements au maximum. Suis la première flèche pour voir la suite. Si tu joues un autre coup, le guidage s’arrête. Si tu ne peux plus gagner, le jeu conserve ton indice.
- **Étoiles** — Une solution optimale sans aide vaut trois étoiles. Une solution plus longue ou un coup bonus en vaut deux. Utiliser un indice limite le résultat à une étoile. Tu peux rejouer pour améliorer ton record sur les 3 000 étoiles de la carte.
- **Vies** — Tu commences avec 5 vies. Une défaite ou un abandon après le premier mouvement en coûte une. Chaque déplacement est définitif. Une vie revient toutes les 20 minutes, même quand le jeu est fermé. Touche le cœur sur la carte pour voir la publicité maison de Lost & Rich. Regarde les 10 secondes jusqu’au bout pour regagner une vie. Cette promotion locale fonctionne hors connexion, sans régie publicitaire ni revenu.
- **Cadeaux** — Touche le coffre pour réclamer un coup bonus par jour, selon la date de l’appareil. La première victoire de chaque niveau finissant par 0 ou 5 en rapporte aussi un. Utiliser +1 retire un coup du stock. Tu peux le faire une fois par partie. Les anciens joueurs qui avaient déjà débloqué ce bouton commencent avec un coup en réserve.
- **Costumes** — Les couleurs restent disponibles dans le coffre. Gloups peut porter une couronne au niveau 30, un chapeau de pirate au 40, un chapeau de magicien au 60 et un bonnet au 100. Touche un objet pour le mettre ou l’enlever. La sixième vie reste débloquée après le niveau 10.

La progression et la partie en cours sont enregistrées localement. Les étoiles des anciens défis sont transférées vers les niveaux correspondants. Les données restent propres à chaque appareil et navigateur. Le jeu fonctionne hors connexion sur Android, sans permission réseau ni caméra. Les polices Fredoka et Nunito sont accompagnées de leurs licences OFL.

<img src="docs/victoire.png" width="240" alt="Victoire, Gloups triste"> <img src="docs/defaite.png" width="240" alt="Défaite, Gloups rassasié">

## Lancer la version web

Depuis AyBad, exécuter `python3 -m http.server 3000 --directory web` puis ouvrir http://localhost:3000/. Pour servir aussi l'APK après compilation, utiliser `--directory dist`. Garder le reste du dossier privé.

## Produire l'APK de test

Sous Linux x86_64 avec Java 21, keytool, curl, zip, unzip, sha256sum et OpenSSL, exécuter `./prepare.sh` puis `./build.sh`. Le premier script récupère Android SDK Platform 35, Build Tools 35 et Eclipse ECJ. Les conditions de licence de ces outils s'appliquent. L'application Android requiert Android 8 ou plus et un WebView à jour.

Conserver en privé le dossier work/sign créé à la première compilation. La clé de test de la livraison est exclue des sources. Une nouvelle clé nécessite de désinstaller une version signée avec une autre clé, ce qui efface ses données. Pour les mises à jour, conserver le même identifiant et la même clé, augmenter versionCode et versionName dans android/AndroidManifest.xml et adapter le nom du fichier dans build.sh.

## Tests

Avec Python, Playwright, Chromium dans /usr/bin/chromium et les bibliothèques WebKit nécessaires, installer WebKit via `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/pw" python -m playwright install webkit`. Garder le serveur du jeu sur le port 3000.

- `node work/campaign.cjs --check` vérifie les grilles, calcule la solution optimale et rejoue les 10 626 déplacements. Sans l’option, le script régénère les 970 nouveaux défis de `web/campaign.js` à partir d’une graine fixe.
- `python work/full_run.py chromium webkit` joue les 1 000 niveaux par les commandes clavier et vérifie la sauvegarde. Ce test accélère les délais des animations.
- `python work/challenges.py` vérifie les 30 premiers niveaux, les gestes et les récompenses.
- `python work/reactions.py` vérifie les anciennes étoiles, les réactions et la victoire au dernier coup.
- `python work/progress.py` vérifie les indices, la reprise, les vies et la publicité locale.
- `python work/map.py` vérifie les mondes masqués, les cadeaux, les costumes, les premiers défis de chaque mécanique et le niveau 1 000.
- Les paysages et le coffre sont des illustrations originales générées pour le jeu, enregistrées en WebP. Les outils `work/draw.py` et `work/icon.py` génèrent les pièces et les icônes.
