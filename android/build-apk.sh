#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BUILD_TOOLS="${ANDROID_BUILD_TOOLS:-/opt/android-sdk/build-tools/37.0.0}"
SDK_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
if [ -n "${ANDROID_JAR:-}" ] && [ -f "$ANDROID_JAR" ]; then
  ANDROID_JAR="$ANDROID_JAR"
elif [ -f "$HOME/Android/Sdk/platforms/android-35/android.jar" ]; then
  ANDROID_JAR="$HOME/Android/Sdk/platforms/android-35/android.jar"
else
  ANDROID_JAR="$SDK_HOME/platforms/android-35/android.jar"
fi

AAPT2="$BUILD_TOOLS/aapt2"
D8="$BUILD_TOOLS/d8"
ZIPALIGN="$BUILD_TOOLS/zipalign"
APKSIGNER="$BUILD_TOOLS/apksigner"

for tool in "$AAPT2" "$D8" "$ZIPALIGN" "$APKSIGNER" javac keytool python3; do
  command -v "$tool" >/dev/null 2>&1 || test -x "$tool" || { echo "Missing tool: $tool" >&2; exit 1; }
done
test -f "$ANDROID_JAR" || { echo "Missing Android platform jar: $ANDROID_JAR" >&2; exit 1; }

BUILD_DIR="$SCRIPT_DIR/build"
GEN_DIR="$BUILD_DIR/gen"
CLASSES_DIR="$BUILD_DIR/classes"
ASSETS_DIR="$BUILD_DIR/assets"
WWW_DIR="$ASSETS_DIR/www"
DIST_DIR="$ROOT_DIR/dist"
UNSIGNED_APK="$BUILD_DIR/verdant-knight-unsigned.apk"
ALIGNED_APK="$BUILD_DIR/verdant-knight-aligned.apk"
FINAL_APK="$DIST_DIR/verdant-knight.apk"

rm -rf "$BUILD_DIR"
mkdir -p "$GEN_DIR" "$CLASSES_DIR" "$WWW_DIR" "$DIST_DIR"

echo "=== Staging offline web assets into assets/www/ ==="
cp "$ROOT_DIR/index.html" "$ROOT_DIR/styles.css" "$ROOT_DIR/game-logic.js" "$ROOT_DIR/rpg-lore.js" \
   "$ROOT_DIR/expedition-logic.js" "$ROOT_DIR/pixel-art.js" "$ROOT_DIR/pixel-world.js" \
   "$ROOT_DIR/audio-engine.js" "$ROOT_DIR/ui-map.js" "$ROOT_DIR/ui-lens.js" \
   "$ROOT_DIR/vision-prompts.js" "$ROOT_DIR/manifest.json" "$ROOT_DIR/sw.js" "$WWW_DIR/"
cp -r "$ROOT_DIR/icons" "$ROOT_DIR/fonts" "$ROOT_DIR/art" "$WWW_DIR/"

echo "=== Compiling Android resources with aapt2 ==="
"$AAPT2" compile --dir "$SCRIPT_DIR/res" -o "$BUILD_DIR/res.zip"
"$AAPT2" link \
  -o "$UNSIGNED_APK" \
  --manifest "$SCRIPT_DIR/AndroidManifest.xml" \
  -I "$ANDROID_JAR" \
  -A "$ASSETS_DIR" \
  --java "$GEN_DIR" \
  "$BUILD_DIR/res.zip"

echo "=== Compiling MainActivity with javac (--release 8) ==="
find "$SCRIPT_DIR/src" "$GEN_DIR" -name "*.java" > "$BUILD_DIR/sources.txt"
javac --release 8 -cp "$ANDROID_JAR" -d "$CLASSES_DIR" @"$BUILD_DIR/sources.txt"

echo "=== Dexing classes with d8 ==="
mapfile -t CLASS_FILES < <(find "$CLASSES_DIR" -name "*.class")
"$D8" --min-api 26 --lib "$ANDROID_JAR" --output "$BUILD_DIR" "${CLASS_FILES[@]}"

echo "=== Packaging classes.dex & aligning APK ==="
python3 - "$UNSIGNED_APK" "$BUILD_DIR/classes.dex" <<'PY'
import sys, zipfile
apk_path, dex_path = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(apk_path, "a", compression=zipfile.ZIP_DEFLATED) as zf:
    zf.write(dex_path, "classes.dex")
PY

"$ZIPALIGN" -f -p 4 "$UNSIGNED_APK" "$ALIGNED_APK"

KEYSTORE="${VK_KEYSTORE:-$HOME/.android/verdant-knight.keystore}"
ALIAS="${VK_KEY_ALIAS:-verdantknight}"
PASS="${VK_KEY_PASS:-verdantknight}"
if [ ! -f "$KEYSTORE" ]; then
  mkdir -p "$(dirname "$KEYSTORE")"
  keytool -genkeypair -v -keystore "$KEYSTORE" -storepass "$PASS" -keypass "$PASS" \
    -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=The Verdant Knight, OU=OpenSource, O=VerdantKnight, L=Grove, ST=Realm, C=US"
fi

echo "=== Signing APK with apksigner ==="
"$APKSIGNER" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$ALIAS" \
  --ks-pass "pass:$PASS" \
  --key-pass "pass:$PASS" \
  --out "$FINAL_APK" \
  "$ALIGNED_APK"

"$APKSIGNER" verify --verbose --print-certs "$FINAL_APK"
ls -lh "$FINAL_APK"
