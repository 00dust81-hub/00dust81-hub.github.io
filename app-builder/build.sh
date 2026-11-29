#!/bin/bash
# Website-to-App Builder — manual lightweight build (NO Gradle, ever).
# Builds a real WebView APK + AAB from a website URL using only:
#   aapt2 + javac + d8 + zipalign + apksigner, and bundletool for the AAB.
# Fast by design: no downloads, no installs, no Gradle daemon.
#
# Inputs (environment variables):
#   SITE_URL       (required)  Website URL, e.g. https://example.com/
#   APP_NAME       (required)  App display name, e.g. "My App"
#   PACKAGE_NAME   (required)  e.g. com.example.myapp
#   ICON_BASE64    (optional)  App icon PNG as base64 (small PNG, ideally <= 512x512)
#   VERSION_CODE   (optional)  default 1
#   VERSION_NAME   (optional)  default 1.0
#   FILE_STEM      (optional)  Output file name without extension (default: from APP_NAME)
#   OUT_DIR        (optional)  default ./out
#   TEMPLATE_DIR   (optional)  default ./template (next to this script)
#   KEYSTORE_PASS  (optional)  default "android" (documented, fixed)
#   JAVA_HOME, ANDROID_SDK_ROOT / ANDROID_HOME, BUILD_TOOLS_VERSION,
#   PLATFORM_API, BUNDLETOOL_JAR — tool locations (auto-detected if unset)
#
# Outputs in OUT_DIR: <stem>.apk, <stem>.aab, app-release.keystore
# KEEP the keystore: updates must be signed with the same key.
set -euo pipefail

START_TS=$(date +%s)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

SITE_URL="${SITE_URL:-}"
APP_NAME="${APP_NAME:-}"
PACKAGE_NAME="${PACKAGE_NAME:-}"
ICON_BASE64="${ICON_BASE64:-}"
VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0}"
FILE_STEM="${FILE_STEM:-}"
OUT_DIR="${OUT_DIR:-./out}"
TEMPLATE_DIR="${TEMPLATE_DIR:-$SCRIPT_DIR/template}"
KEYSTORE_PASS="${KEYSTORE_PASS:-android}"
# Default launcher icon (teal square, gold W), embedded as base64:
# the template PNGs are binary and cannot be stored in this repo,
# so when they are missing this icon is written into every density.
DEFAULT_ICON_B64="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"

# ---------- validate inputs ----------
[ -n "$SITE_URL" ] || { echo "ERROR: SITE_URL is required" >&2; exit 1; }
case "$SITE_URL" in
  http://*|https://*) ;;
  *) echo "ERROR: SITE_URL must start with http:// or https://" >&2; exit 1 ;;
esac
[ -n "$APP_NAME" ] || { echo "ERROR: APP_NAME is required" >&2; exit 1; }
[ -n "$PACKAGE_NAME" ] || { echo "ERROR: PACKAGE_NAME is required" >&2; exit 1; }
if ! printf '%s' "$PACKAGE_NAME" | grep -Eq '^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$'; then
  echo "ERROR: PACKAGE_NAME must look like com.example.myapp (lowercase, at least one dot)" >&2
  exit 1
fi
if ! printf '%s' "$VERSION_CODE" | grep -Eq '^[0-9]+$'; then
  echo "ERROR: VERSION_CODE must be a number" >&2; exit 1
fi
[ -d "$TEMPLATE_DIR" ] || { echo "ERROR: template not found: $TEMPLATE_DIR" >&2; exit 1; }

# ---------- locate tools (auto-detect, no downloads) ----------
if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/java" ]; then
  JAVA_BIN="$JAVA_HOME/bin"
elif [ -x "$HOME/workspace/jdk17/bin/java" ]; then
  JAVA_BIN="$HOME/workspace/jdk17/bin"
elif command -v java >/dev/null 2>&1; then
  JAVA_BIN=""
else
  echo "ERROR: no Java found (set JAVA_HOME to a JDK 17)" >&2; exit 1
fi
[ -n "$JAVA_BIN" ] && export PATH="$JAVA_BIN:$PATH"

SDK=""
for cand in "${ANDROID_SDK_ROOT:-}" "${ANDROID_HOME:-}" "$HOME/workspace/android-sdk" "$HOME/Android/Sdk" "/usr/lib/android-sdk"; do
  if [ -n "$cand" ] && [ -d "$cand/build-tools" ]; then SDK="$cand"; break; fi
done
[ -n "$SDK" ] || { echo "ERROR: Android SDK not found (set ANDROID_SDK_ROOT)" >&2; exit 1; }

if [ -n "${BUILD_TOOLS_VERSION:-}" ]; then
  BT="$SDK/build-tools/$BUILD_TOOLS_VERSION"
else
  BT="$SDK/build-tools/$(ls "$SDK/build-tools" | sort -V | tail -n 1)"
fi
[ -x "$BT/aapt2" ] || { echo "ERROR: aapt2 not found in $BT" >&2; exit 1; }

if [ -n "${PLATFORM_API:-}" ]; then
  TARGET_API="$PLATFORM_API"
else
  TARGET_API="$(ls -d "$SDK"/platforms/android-* 2>/dev/null | sed 's/.*android-//' | sort -n | tail -n 1)"
fi
ANDROID_JAR="$SDK/platforms/android-$TARGET_API/android.jar"
[ -f "$ANDROID_JAR" ] || { echo "ERROR: android.jar not found: $ANDROID_JAR" >&2; exit 1; }

BUNDLETOOL_JAR="${BUNDLETOOL_JAR:-$SCRIPT_DIR/tools/bundletool.jar}"
[ -f "$BUNDLETOOL_JAR" ] || BUNDLETOOL_JAR="$HOME/workspace/downloads/bundletool.jar"
if [ -f "$BUNDLETOOL_JAR" ]; then
  HAVE_BUNDLETOOL=1
else
  HAVE_BUNDLETOOL=0
  echo "WARNING: bundletool.jar not found — the AAB will be skipped, the APK will still be built" >&2
fi

AAPT2="$BT/aapt2"; D8="$BT/d8"; ZIPALIGN="$BT/zipalign"; APKSIGNER="$BT/apksigner"
MIN_SDK=24

echo "== tools =="
echo "java: $(java -version 2>&1 | head -n 1)"
echo "sdk: $SDK | build-tools: $(basename "$BT") | platform: android-$TARGET_API"
echo "bundletool: $BUNDLETOOL_JAR"
echo "site: $SITE_URL | app: $APP_NAME | package: $PACKAGE_NAME | version: $VERSION_NAME ($VERSION_CODE)"

# ---------- output file stem (ASCII only) ----------
# File names must be plain ASCII: Java/aapt2 fail on non-ASCII file paths
# under a non-UTF-8 locale. The app display name (Arabic or any language)
# stays untouched inside the app; only the .apk/.aab file names are ASCII.
if [ -z "$FILE_STEM" ]; then
  FILE_STEM="$(APP_NAME="$APP_NAME" PACKAGE_NAME="$PACKAGE_NAME" python3 -c '
import os, re
name = os.environ["APP_NAME"]
stem = re.sub(r"[^A-Za-z0-9_\- ]", "", name).strip()
stem = re.sub(r"\s+", "-", stem)
if not stem:
    stem = os.environ["PACKAGE_NAME"].rsplit(".", 1)[-1]
print(stem or "app")')"
fi
APK_OUT="$OUT_DIR/$FILE_STEM.apk"
AAB_OUT="$OUT_DIR/$FILE_STEM.aab"
KEYSTORE="$OUT_DIR/app-release.keystore"
mkdir -p "$OUT_DIR"

# ---------- keystore: reuse if present, else generate a new one ----------
if [ -f "$KEYSTORE" ]; then
  echo "== keystore: reusing existing $KEYSTORE (keep it — updates need the same key) =="
else
  echo "== keystore: generating new $KEYSTORE (password: $KEYSTORE_PASS) =="
  keytool -genkeypair -keystore "$KEYSTORE" -alias app -keyalg RSA -keysize 2048 \
    -validity 10000 -storepass "$KEYSTORE_PASS" -keypass "$KEYSTORE_PASS" \
    -dname "CN=Website to App Builder, O=Website to App Builder, C=PS" 2>&1 | tail -n 2
fi

# ---------- prepare sources from template ----------
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
SRC="$WORK/src"
cp -r "$TEMPLATE_DIR/app/src" "$SRC"
PKG_PATH="$(printf '%s' "$PACKAGE_NAME" | tr '.' '/')"
mkdir -p "$SRC/main/java/$PKG_PATH"
mv "$SRC/main/java/MainActivity.java" "$SRC/main/java/$PKG_PATH/MainActivity.java"

SITE_URL="$SITE_URL" PACKAGE_NAME="$PACKAGE_NAME" APP_NAME="$APP_NAME" python3 - "$SRC" << 'PY'
import html, os, sys
root = sys.argv[1]
site = os.environ["SITE_URL"].replace("\\", "\\\\").replace('"', '\\"')
pkg = os.environ["PACKAGE_NAME"]
name = html.escape(os.environ["APP_NAME"], quote=True)
subs = {"__SITE_URL__": site, "__PACKAGE_NAME__": pkg, "__APP_NAME__": name}
for dirpath, _dirs, files in os.walk(root):
    for f in files:
        p = os.path.join(dirpath, f)
        if f.endswith((".java", ".xml")):
            with open(p, encoding="utf-8") as fh:
                text = fh.read()
            for k, v in subs.items():
                text = text.replace(k, v)
            with open(p, "w", encoding="utf-8") as fh:
                fh.write(text)
print("placeholders replaced")
PY

# ---------- default icon fallback (template PNGs are not in the repo) ----------
# The template's mipmap PNGs are binary files and cannot be uploaded to
# this repo, so when they are missing we write the embedded default icon
# (teal square, gold W) into every density folder. A user-supplied
# ICON_BASE64 below still overrides it.
if [ ! -f "$SRC/main/res/mipmap-mdpi/ic_launcher.png" ]; then
  echo "== icon: template icons missing — writing embedded default icon =="
  printf '%s' "$DEFAULT_ICON_B64" | base64 -d > "$WORK/default-icon.png"
  for d in mipmap-mdpi mipmap-hdpi mipmap-xhdpi mipmap-xxhdpi mipmap-xxxhdpi; do
    mkdir -p "$SRC/main/res/$d"
    cp "$WORK/default-icon.png" "$SRC/main/res/$d/ic_launcher.png"
    cp "$WORK/default-icon.png" "$SRC/main/res/$d/ic_launcher_round.png"
  done
fi

# ---------- optional icon (base64 PNG) ----------
if [ -n "$ICON_BASE64" ]; then
  echo "== icon: decoding base64 PNG =="
  if ! printf '%s' "$ICON_BASE64" | base64 -d > "$WORK/icon.png" 2>/dev/null; then
    echo "ERROR: ICON_BASE64 is not valid base64" >&2; exit 1
  fi
  if ! head -c 8 "$WORK/icon.png" | grep -q $'\x89PNG'; then
    echo "ERROR: ICON_BASE64 must be a PNG image" >&2; exit 1
  fi
  if ICON_SRC="$WORK/icon.png" RES_DIR="$SRC/main/res" python3 - << 'PY'; then
import os
from PIL import Image, ImageDraw
src = os.environ["ICON_SRC"]
res = os.environ["RES_DIR"]
img = Image.open(src).convert("RGBA")
sizes = {"mipmap-mdpi": 48, "mipmap-hdpi": 72, "mipmap-xhdpi": 96,
         "mipmap-xxhdpi": 144, "mipmap-xxxhdpi": 192}
for folder, px in sizes.items():
    os.makedirs(os.path.join(res, folder), exist_ok=True)
    small = img.resize((px, px), Image.LANCZOS)
    small.save(os.path.join(res, folder, "ic_launcher.png"))
    circ = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    mask = Image.new("L", (px, px), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, px - 1, px - 1], fill=255)
    circ.paste(small, (0, 0), mask)
    circ.save(os.path.join(res, folder, "ic_launcher_round.png"))
print("icon resized to all densities")
PY
    echo "icon: resized with PIL"
  else
    echo "icon: PIL unavailable — using the PNG as-is for all densities"
    for d in mipmap-mdpi mipmap-hdpi mipmap-xhdpi mipmap-xxhdpi mipmap-xxxhdpi; do
      mkdir -p "$SRC/main/res/$d"
      cp "$WORK/icon.png" "$SRC/main/res/$d/ic_launcher.png"
      cp "$WORK/icon.png" "$SRC/main/res/$d/ic_launcher_round.png"
    done
  fi
fi

# ---------- APK: aapt2 + javac + d8 + zipalign + apksigner ----------
BUILD="$WORK/build"
mkdir -p "$BUILD/gen" "$BUILD/classes" "$BUILD/dex"

echo "== aapt2 compile =="
"$AAPT2" compile --dir "$SRC/main/res" -o "$BUILD/compiled.zip"

echo "== aapt2 link (APK) =="
"$AAPT2" link -o "$BUILD/unsigned.apk" -I "$ANDROID_JAR" \
  --manifest "$SRC/main/AndroidManifest.xml" \
  -R "$BUILD/compiled.zip" \
  --java "$BUILD/gen" \
  --auto-add-overlay \
  --min-sdk-version $MIN_SDK --target-sdk-version "$TARGET_API" \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME"

echo "== javac =="
find "$BUILD/gen" -name "*.java" > "$BUILD/sources.txt"
echo "$SRC/main/java/$PKG_PATH/MainActivity.java" >> "$BUILD/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -nowarn \
  -bootclasspath "$ANDROID_JAR" -cp "$ANDROID_JAR" \
  -d "$BUILD/classes" @"$BUILD/sources.txt" 2>&1 | grep -v -E "source value 8 is obsolete|^Note: " || true

echo "== d8 dex =="
"$D8" --release --output "$BUILD/dex" --lib "$ANDROID_JAR" --min-api $MIN_SDK \
  $(find "$BUILD/classes" -name "*.class")

echo "== add classes.dex =="
python3 - "$BUILD/unsigned.apk" "$BUILD/dex/classes.dex" "$BUILD/with-dex.apk" << 'PY'
import shutil, sys, zipfile
src, dex, tmp = sys.argv[1], sys.argv[2], sys.argv[3]
shutil.copyfile(src, tmp)
with zipfile.ZipFile(tmp, "a", zipfile.ZIP_DEFLATED) as z:
    z.write(dex, "classes.dex")
print("dex added")
PY

echo "== zipalign + sign APK =="
"$ZIPALIGN" -f 4 "$BUILD/with-dex.apk" "$BUILD/aligned.apk"
"$APKSIGNER" sign --ks "$KEYSTORE" \
  --ks-pass "pass:$KEYSTORE_PASS" --key-pass "pass:$KEYSTORE_PASS" \
  --ks-key-alias app \
  --out "$APK_OUT" "$BUILD/aligned.apk"

echo "== verify APK =="
"$APKSIGNER" verify --verbose "$APK_OUT" > "$BUILD/verify-apk.log" 2>&1
grep -E "Verified using v2|Verified using v3" "$BUILD/verify-apk.log"
"$AAPT2" dump badging "$APK_OUT" | grep -E "package:|application-label:"

if [ "$HAVE_BUNDLETOOL" = 1 ]; then
# ---------- AAB: aapt2 proto + bundletool + jarsigner ----------
AABBUILD="$WORK/aab"
mkdir -p "$AABBUILD/module/manifest" "$AABBUILD/module/dex"

echo "== aapt2 link (proto format, AAB) =="
"$AAPT2" link --proto-format -o "$AABBUILD/base.apk" -I "$ANDROID_JAR" \
  --manifest "$SRC/main/AndroidManifest.xml" \
  -R "$BUILD/compiled.zip" \
  --auto-add-overlay \
  --min-sdk-version $MIN_SDK --target-sdk-version "$TARGET_API" \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME"

echo "== assemble base module =="
(cd "$AABBUILD" && unzip -q -o base.apk -d module-tmp)
mv "$AABBUILD/module-tmp/AndroidManifest.xml" "$AABBUILD/module/manifest/AndroidManifest.xml"
mv "$AABBUILD/module-tmp/resources.pb" "$AABBUILD/module/resources.pb"
mv "$AABBUILD/module-tmp/res" "$AABBUILD/module/res"
cp "$BUILD/dex/classes.dex" "$AABBUILD/module/dex/classes.dex"
python3 - "$AABBUILD/module" "$AABBUILD/base.zip" << 'PY'
import os, sys, zipfile
root, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for dirpath, _dirs, files in os.walk(root):
        for f in files:
            p = os.path.join(dirpath, f)
            z.write(p, os.path.relpath(p, root))
print("base.zip written")
PY
printf '%s' '{"optimizations": {"splitsConfig": {"splitDimension": []}}, "compression": {"uncompressedGlob": []}}' \
  > "$AABBUILD/BundleConfig.json"

echo "== bundletool build-bundle =="
java -jar "$BUNDLETOOL_JAR" build-bundle \
  --modules="$AABBUILD/base.zip" \
  --output="$AABBUILD/unsigned.aab" \
  --config="$AABBUILD/BundleConfig.json"

echo "== sign AAB =="
jarsigner -keystore "$KEYSTORE" \
  -storepass "$KEYSTORE_PASS" -keypass "$KEYSTORE_PASS" \
  -signedjar "$AAB_OUT" "$AABBUILD/unsigned.aab" app > "$BUILD/sign-aab.log" 2>&1
tail -n 2 "$BUILD/sign-aab.log"

echo "== validate AAB =="
java -jar "$BUNDLETOOL_JAR" validate --bundle="$AAB_OUT"
jarsigner -verify "$AAB_OUT" > "$BUILD/verify-aab.log" 2>&1
tail -n 2 "$BUILD/verify-aab.log"
else
  echo "== AAB skipped (bundletool.jar not available) =="
fi

# ---------- summary ----------
END_TS=$(date +%s)
echo ""
echo "== RESULT =="
echo "APK:      $APK_OUT ($(du -h "$APK_OUT" | cut -f1))"
if [ -f "$AAB_OUT" ]; then echo "AAB:      $AAB_OUT ($(du -h "$AAB_OUT" | cut -f1))"; else echo "AAB:      (skipped — bundletool.jar not available)"; fi
echo "KEYSTORE: $KEYSTORE (password: $KEYSTORE_PASS — keep it, updates need the same key)"
echo "TOTAL_BUILD_TIME: $((END_TS - START_TS))s"
echo "BUILD_OK"
