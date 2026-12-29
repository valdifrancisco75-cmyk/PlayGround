#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
BUILD_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_FILE="/home/runner/work/_temp/omgithub-web/deployment-output.json"

run() {
  /usr/bin/time -p "$@"
}

if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    run npm ci --no-audit --no-fund
  else
    run npm install --no-audit --no-fund
  fi
  if run node -e 'process.exit(require("./package.json").scripts?.build ? 0 : 1)'; then
    run npm run build
    if [[ ! -f "$BUILD_DIR/index.html" ]]; then
      echo "Build completed, but $BUILD_DIR/index.html is missing." >&2
      exit 1
    fi
  else
    echo 'No package build script; assembling the static site.'
    run rm -rf "$BUILD_DIR"
    if [[ -f public/index.html ]]; then
      run cp -a public/. "$BUILD_DIR/"
    elif [[ -f index.html ]]; then
      run cp -a index.html "$BUILD_DIR/"
    else
      echo 'No public/index.html or index.html found.' >&2
      exit 1
    fi
  fi
else
  run rm -rf "$BUILD_DIR"
  if [[ -f public/index.html ]]; then
    run cp -a public/. "$BUILD_DIR/"
  elif [[ -f index.html ]]; then
    run cp -a index.html "$BUILD_DIR/"
  else
    echo 'No public/index.html or index.html found.' >&2
    exit 1
  fi
fi

run mkdir -p "${DEPLOYMENT_FILE%/*}"
run node -e 'const fs=require("node:fs"); const p=process.argv[1], d=process.argv[2]; fs.writeFileSync(p, JSON.stringify({project:d, directory:process.argv[3]}));' "$DEPLOYMENT_FILE" "$PROJECT_DIR" "$BUILD_DIR"
echo "Serving $BUILD_DIR on port $PORT."
run python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$BUILD_DIR"
