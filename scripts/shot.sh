#!/usr/bin/env bash
# Headless-Chrome screenshot of a running page — used for visual QA (see the
# visual-qa skill). Usage:
#   scripts/shot.sh <url> <out.png> [width] [height] [virtual-ms]
# A tall height captures most of a page; virtual-ms lets animations/fetches settle.
set -euo pipefail
URL="$1"; OUT="$2"; W="${3:-1440}"; H="${4:-900}"; VT="${5:-6000}"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
case "$OUT" in /*) ABS="$OUT" ;; *) ABS="$PWD/$OUT" ;; esac
if command -v cygpath >/dev/null 2>&1; then ABS="$(cygpath -w "$ABS")"; fi
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size="$W,$H" --virtual-time-budget="$VT" --screenshot="$ABS" "$URL" >/dev/null 2>&1
echo "$OUT"
