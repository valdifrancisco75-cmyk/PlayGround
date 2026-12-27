#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
export PORT

# This project is plain static HTML/ES modules and has no package dependencies or build step.
# Keep the deployment manifest in worker metadata while serving the checked-in static directory.
DEPLOYMENT_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
/usr/bin/time -p mkdir -p "$DEPLOYMENT_DIR"
export OPENCODE_WEB_DIR="$DEPLOYMENT_DIR"
/usr/bin/time -p node --input-type=module -e 'import { writeFileSync } from "node:fs"; const project = process.cwd(); writeFileSync(`${process.env.OPENCODE_WEB_DIR}/deployment-output.json`, JSON.stringify({ project, directory: project }) + "\n");'

# The runtime server serves this static project and remains in the foreground for the controller.
/usr/bin/time -p node "${RUNTIME_DIR:?}/scripts/default-start.mjs"
