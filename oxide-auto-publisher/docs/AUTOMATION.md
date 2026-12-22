# Android update automation

Android background limits mean no Termux script can guarantee an immediate run on every phone. Recommended flow:

1. In Tasker or MacroDroid, use an application-updated trigger for `com.catsbit.oxidesurvivalisland`.
2. Wait briefly for Play Store installation to finish.
3. Export all APK splits with your authorized Shizuku-compatible exporter.
4. Run the helper with `--dry-run` first.
5. Only after reviewing the archive, enable a separate `--send` action if your redistribution permission explicitly covers sharing APK files.

Shizuku in non-root mode must be restarted after reboot through Wireless debugging. Android battery optimization may delay or stop background tasks.

## Automatic GAME PULSE delivery

The existing `oxide_auto_update.sh` keeps the current ADB export method unchanged. After it verifies the exported APK split set, it calls `oxide_ingest.py` to package and transfer the files to GAME PULSE. Configure `GAME_PULSE_URL` and `OXIDE_INGEST_SECRET` in the local `.env` file. The same secret must be configured on the Cloudflare Worker.

If a version was exported but upload did not complete, the next macro run retries delivery from the existing verified folder. After GAME PULSE accepts the upload, a local marker prevents duplicate submission. A `release_notes.txt` file is optional and can contain the release notes shown in the Telegram channel post.

This does not change the existing Wireless ADB setup or solve Android's background restrictions. It also does not automatically discover the release changelog from Google Play; APK extraction and version detection are separate from release-note retrieval.
