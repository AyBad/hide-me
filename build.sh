#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
tools="$PWD/work/android-15"
android="$PWD/work/android-35/android.jar"
mkdir -p dist work/classes work/sign
chmod 700 work/sign
cp -r web/. dist/
java -jar work/ecj.jar -nowarn -1.8 -proc:none -bootclasspath "$android" -d work/classes android/Game.java
"$tools/d8" --min-api 26 --lib "$android" --output work work/classes/com/aybad/hideme/*.class
"$tools/aapt" package -f -M android/AndroidManifest.xml -I "$android" -S android/res -A web -F work/base.apk
(cd work && zip -q base.apk classes.dex)
"$tools/zipalign" -f 4 work/base.apk work/aligned.apk
key=work/sign/aybad.p12
if [ ! -f "$key" ]; then
 (umask 077; openssl rand -hex 32 > work/sign/pass)
 keytool -genkeypair -keystore "$key" -alias aybad -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=AyBad Test" -storepass:file work/sign/pass
fi
"$tools/apksigner" sign --ks "$key" --ks-pass file:work/sign/pass --out work/HideMe.apk work/aligned.apk
"$tools/apksigner" verify --verbose work/HideMe.apk
"$tools/zipalign" -c 4 work/HideMe.apk
"$tools/aapt" dump badging work/HideMe.apk | head -15
cp work/HideMe.apk dist/HideMe-0.10.0.apk
