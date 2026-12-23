#!/bin/bash
# Bundles the game and packs a signed APK, without Gradle or the Android SDK.
# Key and password live in android/keys (never committed: keep a private copy).
# Needs: TOOLS/apk (aapt2, zipalign, libc++.so, apksigner.jar, smali.jar, android.jar), JAVA, KEYSTORE.
set -euo pipefail
cd "$(dirname "$0")"; HERE=$PWD; ROOT=$HERE/..
TOOLS=${VL_TOOLS:-/home/user/tools}; A=$TOOLS/apk; JAVA=${JAVA:-$TOOLS/v/lib/python3.11/site-packages/jdk4py/java-runtime/bin/java}
KEYSTORE=${KEYSTORE:-$HERE/keys/vilage.keystore}; [ -f "$HERE/keys/pass" ] || head -c 18 /dev/urandom | base64 | tr -d "/+=" > "$HERE/keys/pass"; PASS=${KEYPASS:-$(cat "$HERE/keys/pass")}
OUT=$ROOT/release/VilAge-1.0.3.apk; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
(cd "$ROOT/game" && NODE_PATH=${NODE_PATH:-$TOOLS/web/node_modules} PATH=$PATH:$TOOLS/web/node_modules/.bin npm run -s build)
mkdir -p "$W/assets/www" "$ROOT/release"; cp -rL "$ROOT"/game/www/. "$W/assets/www/"
[ -f "$KEYSTORE" ] || "$(dirname "$JAVA")/keytool" -genkeypair -keystore "$KEYSTORE" -storepass "$PASS" -keypass "$PASS" -alias vilage -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=Vil Age"
"$JAVA" -jar "$A/smali.jar" --api-level 24 -o "$W/classes.dex" smali
LD_LIBRARY_PATH=$A "$A/aapt2" compile --dir res -o "$W/res.zip"
LD_LIBRARY_PATH=$A "$A/aapt2" link -I "$A/android.jar" --manifest AndroidManifest.xml -A "$W/assets" -o "$W/a.apk" "$W/res.zip" --auto-add-overlay
(cd "$W" && python3 -c "import zipfile;z=zipfile.ZipFile('a.apk','a',zipfile.ZIP_DEFLATED);z.write('classes.dex')")
LD_LIBRARY_PATH=$A "$A/zipalign" -f -p 4 "$W/a.apk" "$W/b.apk"
"$JAVA" -jar "$A/apksigner.jar" sign --ks "$KEYSTORE" --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --min-sdk-version 24 --out "$OUT" "$W/b.apk"
rm -f "$OUT.idsig"
"$JAVA" -jar "$A/apksigner.jar" verify -v --min-sdk-version 24 "$OUT"; ls -l "$OUT"
