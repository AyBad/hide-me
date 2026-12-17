# AyBad • Hide Me ! 0.3.0

Prototype mobile en français, 15 défis et 20 niveaux classiques. Les illustrations SVG et le jeu sont dans `web/`. Les polices Fredoka et Nunito sont accompagnées de leurs licences OFL. L'application Android contient les mêmes fichiers et s'exécute hors ligne sans permission réseau ni caméra.

[Android • APK de test](https://raw.githubusercontent.com/AyBad/hide-me/v0.3.0/downloads/HideMe-0.3.0.apk) · [Safari • accès privé](https://hide-me.tinklingsky128.chatgpt.site) · [Version 0.3.0](https://github.com/AyBad/hide-me/releases/tag/v0.3.0)

## Défis de glace

Les 15 nouveaux défis s’ouvrent au premier lancement de cette version. Pour commencer directement en Expert, touche la grille en haut à gauche, puis le défi 11.

Chaque bloc glisse en ligne droite jusqu’au bord, à un rocher ou à un autre bloc. Cache tous les animaux en même temps avant d’épuiser tes coups. La photo se déclenche automatiquement.

| Série | Défis | Blocs | Coups supplémentaires autorisés |
| --- | --- | --- | --- |
| Rusé | 1 à 5 | 3 | 2 |
| Difficile | 6 à 10 | 4 | 1 |
| Expert | 11 à 15 | 5 | 0 |

Chaque série se débloque indépendamment. Le dernier défi demande 18 coups. Tu peux annuler un déplacement et récupérer son coût. L’ampoule affiche gratuitement les règles. Demander un indice limite le résultat à une étoile pour cet essai.

La grille donne également accès aux 20 niveaux classiques et à leur sauvegarde. Installe l’APK sur la version précédente pour conserver la progression. Sur Safari, utilise le même appareil et le même navigateur.

## Mode classique

Déplace les cachettes sur les animaux. Une pression brève sur une bûche la tourne d'un quart de tour. Le chrono démarre au premier déplacement ou appui sur une cachette. Prends la photo ou attends le flash. Une photo réussie débloque la suite. La grille en haut à gauche donne accès aux niveaux et au mode sans chrono. Le son se règle en haut à droite. La progression reste dans le stockage local de chaque appareil et navigateur.

Pour trois étoiles, cache tous les animaux sans indice et respecte le nombre de gestes prévu. Une réussite avec plus de gestes rapporte deux étoiles. Utiliser une aide limite le score de cet essai à une étoile. Le meilleur score est conservé.

## La Banquise

Les niveaux 11 à 20 ajoutent des manchots et des blocs de glace sur rails. À partir du niveau 14, garde la totalité de l’étoile dorée visible. Le bouton Photo devient vert dès que toutes les conditions sont remplies. Le compteur affiche le nombre de gestes effectués et la limite pour obtenir trois étoiles. Change de monde avec les deux onglets de la carte.

## Lancer la version web

Depuis AyBad, exécuter `python3 -m http.server 3000 --directory web` puis ouvrir http://localhost:3000/. Pour servir aussi l'APK après compilation, utiliser `--directory dist`. Garder le reste du dossier privé.

## Produire l'APK de test

Sous Linux x86_64 avec Java 21, keytool, curl, zip, unzip, sha256sum et OpenSSL, exécuter `./prepare.sh` puis `./build.sh`. Le premier script récupère Android SDK Platform 35, Build Tools 35 et Eclipse ECJ. Les conditions de licence de ces outils s'appliquent. L'application Android requiert Android 8 ou plus et un WebView à jour.

Conserver en privé le dossier work/sign créé à la première compilation. La clé de test de la livraison est exclue des sources. Une nouvelle clé nécessite de désinstaller une version signée avec une autre clé, ce qui efface ses données. Pour les mises à jour, conserver le même identifiant et la même clé, augmenter versionCode et versionName dans android/AndroidManifest.xml et adapter le nom du fichier dans build.sh.

## Tests

Avec Python, Playwright, Chromium dans /usr/bin/chromium et les bibliothèques WebKit nécessaires, installer WebKit via `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/pw" python -m playwright install webkit`. Garder le serveur du jeu sur le port 3000, puis lancer `python work/play.py`. Le scénario teste les vingt niveaux, la défaite, la persistance et le chrono. Le script `python work/inspectgame.py` vérifie les silhouettes et génère les captures de contrôle. Les SVG sont fournis, et leur générateur se trouve dans work/draw.py.

Lancer `python work/upgrade.py` pour contrôler la reprise des scores et des préférences, les rails, la pénalité des indices et la visibilité de l’étoile.

Lancer `python work/challenges.py` pour résoudre les 15 défis dans les deux moteurs, tester les gestes, l’indice, l’annulation, la défaite et le passage au mode classique. Le solveur dans `web/slide.js` utilise une recherche en largeur parmi les positions de blocs. Chaque mouvement coûte un coup. Le premier chemin trouvé est donc optimal. Les scores et les choix de mode sont stockés localement, séparément des étoiles classiques.
