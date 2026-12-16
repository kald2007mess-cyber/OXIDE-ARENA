# Android update automation

Android background limits mean no Termux script can guarantee an immediate run on every phone. Recommended flow:

1. In Tasker or MacroDroid, use an application-updated trigger for `com.catsbit.oxidesurvivalisland`.
2. Wait briefly for Play Store installation to finish.
3. Export all APK splits with your authorized Shizuku-compatible exporter.
4. Run the helper with `--dry-run` first.
5. Only after reviewing the archive, enable a separate `--send` action if your redistribution permission explicitly covers sharing APK files.

Shizuku in non-root mode must be restarted after reboot through Wireless debugging. Android battery optimization may delay or stop background tasks.