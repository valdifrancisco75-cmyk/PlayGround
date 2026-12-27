#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
: "${RUNTIME_DIR:?RUNTIME_DIR must point to the worker runtime}"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory}"

case "$CAPTURE_URL" in
  http://*|https://*) ;;
  *) echo "CAPTURE_URL must be an absolute HTTP(S) URL." >&2; exit 1 ;;
esac
case "$(cd "$(dirname "$CAPTURE_DIR")" && pwd -P)/$(basename "$CAPTURE_DIR")/" in
  "$PROJECT_DIR/"|"$PROJECT_DIR"/*) echo "CAPTURE_DIR must be outside the source project." >&2; exit 1 ;;
esac

/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
# The runtime capture opens the supplied URL directly, waits for visible content,
# captures desktop and mobile, and closes the browser it launched. The game canvas
# is the readiness target; strict mode makes browser rendering errors fail the run.
/usr/bin/time -p env \
  CAPTURE_URL="$CAPTURE_URL" \
  CAPTURE_DIR="$CAPTURE_DIR" \
  CAPTURE_READY_SELECTOR="canvas" \
  CAPTURE_STRICT=1 \
  node "$RUNTIME_DIR/scripts/default-capture.mjs"

/usr/bin/time -p node -e '
const fs = require("node:fs");
const path = require("node:path");
const dir = process.env.CAPTURE_DIR;
for (const name of ["final-desktop.png", "final-mobile.png"]) {
  const file = path.join(dir, name);
  const data = fs.readFileSync(file);
  if (data.length < 10000 || data.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error(`Missing or invalid rendered screenshot: ${file}`);
  }
  const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
  if (!width || !height) throw new Error(`Invalid screenshot dimensions: ${file}`);
  console.log(`${name}: ${width}x${height}, ${data.length} bytes`);
}
'
