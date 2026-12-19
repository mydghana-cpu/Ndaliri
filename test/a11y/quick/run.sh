#!/bin/bash
# Quick accessibility scan, no database. From the project folder: bash test/a11y/quick/run.sh
cd "$(dirname "$0")/../../../public" && python3 -m http.server 4200 >/dev/null 2>&1 &
SRV=$!; sleep 1; cd "$(dirname "$0")"
for f in scan_screens.py scan_keyboard.py scan_dialogs.py; do echo "== $f"; python3 $f; done
kill $SRV
