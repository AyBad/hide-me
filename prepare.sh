#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p work
cd work
curl -fLSs https://dl.google.com/android/repository/build-tools_r35_linux.zip -o b.zip
curl -fLSs https://dl.google.com/android/repository/platform-35_r02.zip -o p.zip
curl -fLSs https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar -o ecj.jar
sha256sum -c <<'HASH'
bd3a4966912eb8b30ed0d00b0cda6b6543b949d5ffe00bea54c04c81e1561d88  b.zip
0988cacad01b38a18a47bac14a0695f246bc76c1b06c0eeb8eb0dc825ab0c8e0  p.zip
97c566b120009c203a2fc8b291f4a9adbc171cf1ccb70f06f6b4e1828c00ce8e  ecj.jar
HASH
unzip -qo b.zip
unzip -qo p.zip '*/android.jar'
