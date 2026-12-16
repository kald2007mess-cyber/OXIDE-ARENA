# Oxide Auto Publisher for Android

Phone-side helper for checking and optionally uploading a complete, user-exported Oxide: Survival Island APK split set.

## Architecture
The phone performs export and upload. GitHub stores source code only; GitHub Actions cannot access apps installed on your phone.

## Safety
- Shizuku is not root and does not grant unrestricted access to Android app data.
- Export using a Shizuku-compatible APK exporter that exports base.apk and every required split APK.
- This project does not bypass Play Store protections, modify or resign the game, or access private app data.
- Distribute APKs only if your written permission explicitly allows redistribution. Otherwise share the official beta Play link.
- Telegram Bot API cloud document uploads have a 50 MB limit.

## Termux
```sh
pkg update && pkg install python
termux-setup-storage
mkdir -p ~/storage/shared/OxideExports/current
```
Export the complete APK set for `com.catsbit.oxidesurvivalisland` into that folder.

Copy `.env.example` to `.env` locally on your phone and fill in credentials. Never commit `.env`.

Dry run:
```sh
python oxide_publish.py --package-dir ~/storage/shared/OxideExports/current --dry-run
```
Explicit upload:
```sh
python oxide_publish.py --package-dir ~/storage/shared/OxideExports/current --send
```

See `docs/AUTOMATION.md` before configuring Tasker or MacroDroid.