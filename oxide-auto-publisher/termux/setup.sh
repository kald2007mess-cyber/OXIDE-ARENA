#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
pkg update -y
pkg install -y python
termux-setup-storage
mkdir -p "$HOME/storage/shared/OxideExports/current"
echo "Ready. Export complete APK split set to ~/storage/shared/OxideExports/current"