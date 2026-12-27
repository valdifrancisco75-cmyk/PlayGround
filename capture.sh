#!/usr/bin/env bash
set -uo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

: "${CAPTURE_URL:?Set CAPTURE_URL to the exact URL to capture}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the screenshot output directory}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
export CAPTURE_URL CAPTURE_DIR RUNTIME_DIR

mkdir -p "$CAPTURE_DIR"

if [[ ! -f "$RUNTIME_DIR/scripts/default-capture.mjs" ]]; then
  echo "Capture infrastructure missing: $RUNTIME_DIR/scripts/default-capture.mjs" >&2
  exit 1
fi

trap 'echo "[timing] browser closed by capture process"' EXIT

echo "[timing] browser capture"
/usr/bin/time -p env \
  CAPTURE_URL="$CAPTURE_URL" \
  CAPTURE_DIR="$CAPTURE_DIR" \
  node "$RUNTIME_DIR/scripts/default-capture.mjs"
status=$?

if [[ $status -ne 0 ]]; then
  # The official capturer uses 75 for temporary browser/navigation failures.
  if [[ $status -eq 75 ]]; then
    exit 75
  fi
  exit 1
fi

for image in final-desktop.png final-mobile.png; do
  if [[ ! -s "$CAPTURE_DIR/$image" ]]; then
    echo "Rendering defect: missing or empty $CAPTURE_DIR/$image" >&2
    exit 1
  fi
done

exit 0
