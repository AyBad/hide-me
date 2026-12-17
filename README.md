# Hide Me ! · AyBad · 0.4.0

[Android • APK de test](https://raw.githubusercontent.com/AyBad/hide-me/v0.4.0/downloads/HideMe-0.4.0.apk) · [Safari • accès privé](https://hide-me.tinklingsky128.chatgpt.site) · [Version 0.4.0](https://github.com/AyBad/hide-me/releases/tag/v0.4.0)

## Cache les animaux avant le festin de Gloups

Sur une grille de glace, glisse les blocs jusqu’à ce qu’ils recouvrent tous les animaux en même temps. Chaque bloc va tout droit et s’arrête devant un autre bloc, un rocher ou le bord. Tu peux aussi toucher un bloc puis une flèche. Au clavier, sélectionne un bloc avec Tab puis utilise les flèches.

Gloups suit tes mouvements. Lorsque tous les animaux sont cachés, même au dernier coup, il verse une larme. À court de coups, il avale les animaux à découvert. Tu peux alors annuler le déplacement ou recommencer.

<img src="docs/victoire.png" width="260" alt="Victoire, Gloups triste"> <img src="docs/defaite.png" width="260" alt="Défaite, Gloups rassasié">

## Défis

La grille en haut à gauche donne accès aux trois séries. Les défis 1, 6 et 11 sont ouverts dès le départ. Termine chaque défi pour débloquer le suivant de la série. La série Rusé accorde deux coups au-delà du minimum, Difficile en accorde un, Expert exige un trajet optimal. L’ampoule affiche les règles et permet de demander un indice par essai. Cet indice plafonne le score à une étoile. Sans indice, un parcours optimal rapporte trois étoiles et un parcours plus long en rapporte deux.

Les 15 défis offrent 45 étoiles. Les résultats restent sur l’appareil. Les scores des défis de la version 0.3.0 sont conservés. Le jeu fonctionne hors connexion sur Android, sans permission réseau ni caméra. Les polices Fredoka et Nunito sont accompagnées de leurs licences OFL.

## Lancer la version web

Depuis AyBad, exécuter `python3 -m http.server 3000 --directory web` puis ouvrir http://localhost:3000/. Pour servir aussi l'APK après compilation, utiliser `--directory dist`. Garder le reste du dossier privé.

## Produire l'APK de test

Sous Linux x86_64 avec Java 21, keytool, curl, zip, unzip, sha256sum et OpenSSL, exécuter `./prepare.sh` puis `./build.sh`. Le premier script récupère Android SDK Platform 35, Build Tools 35 et Eclipse ECJ. Les conditions de licence de ces outils s'appliquent. L'application Android requiert Android 8 ou plus et un WebView à jour.

Conserver en privé le dossier work/sign créé à la première compilation. La clé de test de la livraison est exclue des sources. Une nouvelle clé nécessite de désinstaller une version signée avec une autre clé, ce qui efface ses données. Pour les mises à jour, conserver le même identifiant et la même clé, augmenter versionCode et versionName dans android/AndroidManifest.xml et adapter le nom du fichier dans build.sh.

## Tests

Avec Python, Playwright, Chromium dans /usr/bin/chromium et les bibliothèques WebKit nécessaires, installer WebKit via `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/pw" python -m playwright install webkit`. Garder le serveur du jeu sur le port 3000.

- `python work/challenges.py` vérifie les 15 solutions optimales, les gestes, l’indice, l’annulation et les sauvegardes. Le solveur utilise une recherche en largeur dans web/slide.js.
- `python work/reactions.py` vérifie les réactions animées, la protection des animaux cachés, la victoire au dernier coup et le retour après annulation.
- `python work/draw.py` génère les décors et les pièces. `python work/icon.py` génère les icônes à partir du personnage vectoriel de web/index.html.
