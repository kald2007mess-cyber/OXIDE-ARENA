# Oxide Auto Publisher for Android

Phone-side automation for detecting a Google Play OXIDE update, exporting the installed APK split set, and privately sending one package to GAME PULSE for central R2 distribution.

## Architecture
The phone performs export and upload. GitHub stores source code only; GitHub Actions cannot access apps installed on your phone.

## Safety
- Shizuku is not root and does not grant unrestricted access to Android app data.
- Export using a Shizuku-compatible APK exporter that exports base.apk and every required split APK.
- This project does not bypass Play Store protections, modify or resign the game, or access private app data.
- Distribute APKs only if your written permission explicitly allows redistribution. Otherwise share the official beta Play link.
- The legacy direct Telegram Bot API upload mode is limited by Telegram's file-size rules; automatic GAME PULSE delivery uses authenticated HTTPS chunk uploads instead.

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

## GAME PULSE automatic delivery

The automatic update script now calls `oxide_ingest.py` after a verified export. The helper packages every APK split from the exported folder and sends it over HTTPS to the private GAME PULSE Worker. GAME PULSE stages the package once in private Cloudflare R2, uploads it once to the administrator's central Yoto storage, and publishes the same Yoto download link to all enabled registered channels. No per-user Yoto upload is used.

In `.env` (local phone only), set:

```sh
GAME_PULSE_URL=https://game-pulse.kald2007mess.workers.dev
OXIDE_INGEST_SECRET=the-same-secret-configured-in-Cloudflare
```

Do not commit `.env`. The Worker must already have its R2 bucket, Queue, D1 binding, and secrets configured. A verified export that has not reached GAME PULSE is retried on the next macro run; successful versions are marked locally to avoid duplicate submissions.

Optional: place release notes in `release_notes.txt` beside the scripts. If absent, GAME PULSE posts a generic update note. Google Play package export does not automatically provide a reliable changelog, so release notes are not inferred from APK files.
