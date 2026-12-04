#!/usr/bin/env bash
# Generates the Android project in a temporary copy and checks the manifest,
# so the repository itself is left untouched.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cp -r "$root/app.json" "$root/package.json" "$root/assets" "$work/"
ln -s "$root/node_modules" "$work/node_modules"

(cd "$work" && CI=1 npx expo prebuild --platform android --no-install >/dev/null)

manifest="$work/android/app/src/main/AndroidManifest.xml"
if ! grep -q 'android:allowBackup="false"' "$manifest"; then
  echo "The generated manifest does not have allowBackup=false." >&2
  exit 1
fi
echo 'Generated manifest has android:allowBackup="false".'
