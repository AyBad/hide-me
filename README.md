# AyBad • Hide Me ! 0.1.0

Prototype mobile en français, 10 niveaux. Les illustrations SVG et le jeu sont dans `web/`. Les polices Fredoka et Nunito sont accompagnées de leurs licences OFL. L'application Android contient les mêmes fichiers et s'exécute hors ligne sans permission réseau ni caméra.

[Android • APK de test](https://raw.githubusercontent.com/AyBad/hide-me/v0.1.0/downloads/HideMe-0.1.0.apk) · [Safari • accès privé](https://hide-me.tinklingsky128.chatgpt.site) · [Version 0.1.0](https://github.com/AyBad/hide-me/releases/tag/v0.1.0)

## Jouer

Déplace les cachettes sur les animaux. Une pression brève sur une bûche la tourne d'un quart de tour. Le chrono démarre au premier déplacement ou appui sur une cachette. Prends la photo ou attends le flash. Une photo réussie débloque la suite. La grille en haut à gauche donne accès aux niveaux et au mode sans chrono. Le son se règle en haut à droite. La progression reste dans le stockage local de chaque appareil et navigateur.

Pour trois étoiles, cache tous les animaux sans indice et respecte le nombre de gestes prévu. Une réussite avec plus de gestes rapporte deux étoiles. Utiliser une aide limite le score de cet essai à une étoile. Le meilleur score est conservé.

## Lancer la version web

Depuis AyBad, exécuter `python3 -m http.server 3000 --directory web` puis ouvrir http://localhost:3000/. Pour servir aussi l'APK après compilation, utiliser `--directory dist`. Garder le reste du dossier privé.

## Produire l'APK de test

Sous Linux x86_64 avec Java 21, keytool, curl, zip, unzip, sha256sum et OpenSSL, exécuter `./prepare.sh` puis `./build.sh`. Le premier script récupère Android SDK Platform 35, Build Tools 35 et Eclipse ECJ. Les conditions de licence de ces outils s'appliquent. L'application Android requiert Android 8 ou plus et un WebView à jour.

Conserver en privé le dossier work/sign créé à la première compilation. La clé de test de la livraison est exclue des sources. Une nouvelle clé nécessite de désinstaller une version signée avec une autre clé, ce qui efface ses données. Pour les mises à jour, conserver le même identifiant et la même clé, augmenter versionCode et versionName dans android/AndroidManifest.xml et adapter le nom du fichier dans build.sh.

## Tests

Avec Python, Playwright, Chromium dans /usr/bin/chromium et les bibliothèques WebKit nécessaires, installer WebKit via `PLAYWRIGHT_BROWSERS_PATH="$PWD/work/pw" python -m playwright install webkit`. Garder le serveur du jeu sur le port 3000, puis lancer `python work/play.py`. Le scénario teste les dix niveaux, la défaite, la persistance et le chrono. Le script `python work/inspectgame.py` vérifie les silhouettes et génère les captures de contrôle. Les SVG sont fournis, et leur générateur se trouve dans work/draw.py.
