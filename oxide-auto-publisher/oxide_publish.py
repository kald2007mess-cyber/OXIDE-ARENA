#!/usr/bin/env python3
"""Validate a complete exported APK set and optionally send it to Telegram."""
import argparse, os, sys, zipfile
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
EXPECTED_PACKAGE = "com.catsbit.oxidesurvivalisland"
MAX_BYTES = 50 * 1024 * 1024

def load_env(path):
    if path.exists():
        for raw in path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1); os.environ.setdefault(key.strip(), value.strip().strip("\"'"))

def main():
    p = argparse.ArgumentParser(description="Validate/export-upload Oxide APK set")
    p.add_argument("--package-dir", type=Path, default=Path.home()/"storage/shared/OxideExports/current")
    p.add_argument("--output", type=Path, default=None)
    p.add_argument("--dry-run", action="store_true"); p.add_argument("--send", action="store_true"); p.add_argument("--check", action="store_true")
    a = p.parse_args(); load_env(Path(__file__).with_name(".env"))
    if a.output is None:
        import subprocess
        result = subprocess.run(
            ["adb", "shell", "dumpsys", "package", EXPECTED_PACKAGE],
            capture_output=True, text=True, check=True
        )
        import re
        match = re.search(r"versionCode=(\d+)", result.stdout)
        if not match:
            sys.exit("Could not read game versionCode.")
        version_code = int(match.group(1))
        a.output = Path.home() / "storage/shared/OxideExports" / f"tg @oxidebeta_hub MOBILE {version_code}.zip"
    if os.environ.get("PACKAGE_NAME", EXPECTED_PACKAGE) != EXPECTED_PACKAGE: sys.exit("Unexpected package name; refusing.")
    if not a.package_dir.is_dir(): sys.exit(f"Export directory not found: {a.package_dir}")
    apks = sorted(x for x in a.package_dir.rglob("*.apk") if x.is_file())
    if not apks: sys.exit("No APKs found. Export base.apk and every required split APK first.")
    print(f"Target: {EXPECTED_PACKAGE}; APK files: {len(apks)}")
    for f in apks: print(f" - {f.name}: {f.stat().st_size} bytes")
    if a.check:
        print("Folder check passed; confirm this is the complete split set.")
        return 0

    version_file = Path.home() / "storage/shared/OxideExports/last_version.txt"
    if version_file.exists():
        try:
            last_version = int(version_file.read_text().strip())
        except ValueError:
            sys.exit("Invalid last_version.txt; refusing to continue.")
        if version_code <= last_version:
            sys.exit(f"No new version: current {version_code}, last exported {last_version}.")

    if a.dry_run:
        print(f"Dry run: would create {a.output}")
        print("No archive was created.")
        return 0

    if a.output.exists():
        sys.exit(f"Refusing to overwrite existing archive: {a.output}")

    a.output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(a.output, "x", zipfile.ZIP_DEFLATED) as z:
        for f in apks: z.write(f, f.name)
    print(f"Archive: {a.output} ({a.output.stat().st_size} bytes)")

    with zipfile.ZipFile(a.output, "r") as check_zip:
        bad_file = check_zip.testzip()
    if bad_file:
        a.output.unlink(missing_ok=True)
        sys.exit(f"Archive validation failed at: {bad_file}")

    version_file.write_text(str(version_code) + "\n", encoding="utf-8")
    print(f"Validated and saved version: {version_code}")

    if not a.send: print("Not uploaded. Review archive; use --send only when redistribution is authorized."); return 0
    token=os.environ.get("TELEGRAM_BOT_TOKEN","").strip(); chat=os.environ.get("TELEGRAM_CHAT_ID","").strip()
    if not token or not chat: sys.exit("Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in local .env")
    data=a.output.read_bytes()
    if len(data)>MAX_BYTES: sys.exit("Archive exceeds Telegram Bot API 50 MiB limit. Use an authorized file-host link.")
    boundary="----OxideUploadBoundary7MA4YWxk"; body=bytearray()
    def field(name,value): body.extend((f"--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\"\r\n\r\n{value}\r\n").encode())
    field("chat_id",chat); field("caption","Oxide Survival Island — exported beta APK set. Install all split APKs together.")
    body.extend((f"--{boundary}\r\nContent-Disposition: form-data; name=\"document\"; filename=\"{a.output.name}\"\r\nContent-Type: application/zip\r\n\r\n").encode()); body.extend(data); body.extend(f"\r\n--{boundary}--\r\n".encode())
    req=Request(f"https://api.telegram.org/bot{token}/sendDocument",data=bytes(body),headers={"Content-Type":f"multipart/form-data; boundary={boundary}"},method="POST")
    try:
        with urlopen(req,timeout=90) as response: result=response.read().decode("utf-8","replace")
    except (HTTPError,URLError) as e: sys.exit(f"Telegram upload failed: {e}")
    if '"ok":true' not in result.replace(" ",""): sys.exit(f"Telegram API error: {result[:600]}")
    print("Telegram upload successful."); return 0
if __name__ == "__main__": raise SystemExit(main())