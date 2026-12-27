#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

PORT="${PORT:-3000}"
export PORT

run_timed() {
  local label="$1"
  shift
  echo "[timing] $label"
  /usr/bin/time -p "$@"
}

mkdir -p "$PROJECT_DIR/dist"
run_timed "build static project" bash -c '
  set -e
  for file in index.html server.js; do
    cp -f "$1/$file" "$1/dist/$file"
  done
' bash "$PROJECT_DIR"

WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
mkdir -p "$WEB_DIR"

python3 - "$WEB_DIR/deployment-output.json" "$PROJECT_DIR" "$PROJECT_DIR/dist" <<'PY'
import json
import sys

output, project, directory = sys.argv[1:]
with open(output, "w", encoding="utf-8") as handle:
    json.dump({"project": project, "directory": directory}, handle)
PY

run_timed "serve static project on port $PORT" node server.js
