#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"
: "${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must point to worker metadata}"

# This project is a dependency-free static HTML game; copying its entry point is its build.
/usr/bin/time -p mkdir -p "$DIST_DIR"
/usr/bin/time -p cp "$PROJECT_DIR/index.html" "$DIST_DIR/index.html"
/usr/bin/time -p node -e 'const fs=require("node:fs");const path=require("node:path");const project=process.cwd();const directory=path.join(project,"dist");fs.mkdirSync(process.env.OPENCODE_WEB_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.OPENCODE_WEB_DIR,"deployment-output.json"),JSON.stringify({project,directory}));'

# Keep the static server in the foreground so the controller can supervise it.
/usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"
