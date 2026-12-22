#!/data/data/com.termux/files/usr/bin/bash
exec >> "$HOME/oxide_auto_update.log" 2>&1
echo "---- AUTO RUN $(date) ----"
set -euo pipefail

LOCK="$HOME/.oxide_auto_update.lock"
LOCK_HELD=0

finish_script() {
  code=$?
  if [ "$LOCK_HELD" -eq 1 ]; then
    rmdir "$LOCK" 2>/dev/null || true
  fi
  if [ "$code" -ne 0 ]; then
    termux-notification --title "OXIDE BETA - ERROR" --content "Update export or GAME PULSE delivery failed. Check oxide_auto_update.log" 2>/dev/null || true
  fi
  exit "$code"
}
trap finish_script EXIT

if ! mkdir "$LOCK" 2>/dev/null; then
  echo "Another update process is running. Exiting."
  exit 0
fi
LOCK_HELD=1

PKG="com.catsbit.oxidesurvivalisland"
EXPORT="$HOME/storage/shared/OxideExports"
PROJECT="$HOME/OXIDE-ARENA/oxide-auto-publisher"

if [ -f "$PROJECT/.env" ]; then
  set -a
  . "$PROJECT/.env"
  set +a
fi

publish_to_game_pulse() {
  local marker="$EXPORT/.gamepulse_sent_$VERSION"
  [ -f "$marker" ] && { echo "GAME PULSE already received version $VERSION"; return 0; }
  if [ -z "${GAME_PULSE_URL:-}" ] || [ -z "${OXIDE_INGEST_SECRET:-}" ]; then
    echo "ERROR: Set GAME_PULSE_URL and OXIDE_INGEST_SECRET in $PROJECT/.env"
    return 1
  fi
  local version_name
  version_name=$(adb shell dumpsys package "$PKG" | grep -m1 'versionName=' | sed 's/.*versionName=//' | tr -d '\r')
  [ -n "$version_name" ] || version_name="$VERSION"
  local notes_args=()
  if [ -f "$PROJECT/release_notes.txt" ]; then
    notes_args=(--notes-file "$PROJECT/release_notes.txt")
  fi
  python "$PROJECT/oxide_ingest.py" "$DEST" --version "$version_name" "${notes_args[@]}"
  touch "$marker"
  echo "GAME PULSE accepted version $version_name"
}

echo "=== OXIDE AUTO UPDATE ==="

adb start-server
adb get-state

VERSION=$(adb shell dumpsys package "$PKG" |
  grep -m1 'versionCode=' |
  sed 's/.*versionCode=\([0-9]*\).*/\1/' |
  tr -d '\r')

if [ -z "$VERSION" ]; then
  echo "ERROR: Cannot detect version"
  exit 1
fi

DEST="$EXPORT/current_$VERSION"
TEMP="$EXPORT/.incoming_$VERSION"

echo "Detected version: $VERSION"

if [ -d "$DEST" ]; then
  if python "$PROJECT/oxide_publish.py" --package-dir "$DEST" --check; then
    echo "Version already exported and verified: $VERSION"
    publish_to_game_pulse
    printf '%s | version=%s | VERIFIED | existing archive\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$VERSION" >> "$EXPORT/oxide_versions.log"
    exit 0
  fi
  echo "WARNING: Existing folder is incomplete; preserving it."
  mv "$DEST" "${DEST}.incomplete_$(date +%Y%m%d_%H%M%S)"
fi

mkdir -p "$EXPORT"
rm -rf "$TEMP"
mkdir -p "$TEMP"

while IFS= read -r line; do
  REMOTE="${line#package:}"
  [ -n "$REMOTE" ] || continue
  adb pull "$REMOTE" "$TEMP/"
done < <(adb shell pm path "$PKG" | tr -d '\r')

python "$PROJECT/oxide_publish.py" \
  --package-dir "$TEMP" --check

mv "$TEMP" "$DEST"

echo "SUCCESS: Version $VERSION exported and checked."
echo "Folder: $DEST"
printf '%s | version=%s | VERIFIED | new archive\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$VERSION" >> "$EXPORT/oxide_versions.log"
publish_to_game_pulse
termux-notification --title "OXIDE BETA" --content "New version $VERSION exported and sent to GAME PULSE."
