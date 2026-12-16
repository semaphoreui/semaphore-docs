#!/usr/bin/env bash
# Builds every documentation language and stages the result for the deploy playbook.
# Semaphore: template "Build Documentation" (Bash, runner tag npm). Locally: ../run.sh.
#
# Semaphore gives each task template its own working copy, so the deploy template cannot
# read build/ from here. Both meet in STAGE_DIR; keep it equal to website_dist_path in
# roles/deploy/defaults/main.yml. It is not /tmp/dist: the website build on the same
# runner stages there.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGE_DIR="/tmp/docs-dist"

cd "$ROOT"

# The runner's disk is small, and a build that fills it fails in ways that do not name
# the disk (every page of a language fails to render). Webpack's persistent cache is the
# bulk of it, about 4 GB for all languages, so it stays off unless asked for, and one
# left by an earlier run is removed.
export SEMAPHORE_DOCS_WEBPACK_CACHE="${SEMAPHORE_DOCS_WEBPACK_CACHE:-false}"
if [[ "$SEMAPHORE_DOCS_WEBPACK_CACHE" == false ]]; then
  rm -rf "$ROOT/.docusaurus-build/webpack-cache"
fi

printf '\033[32mFree disk space:\033[0m\n'
df -h "$ROOT" "$(dirname "$STAGE_DIR")"

printf '\033[32mInstalling dependencies...\033[0m\n'

# npm ci, not npm install: the runner keeps this working copy between runs (git pull),
# and a rewritten package-lock.json would block the next pull.
npm ci --no-audit --no-fund

printf '\033[32mRunning build...\033[0m\n'

# One language at a time by default: two parallel Docusaurus builds were killed for
# running out of memory on the runner. Set JOBS to build more languages at once.
JOBS="${JOBS:-1}" bash scripts/build-parallel.sh

printf '\033[32mMoving build artifacts to %s...\033[0m\n' "$STAGE_DIR"

# build-parallel.sh replaces build/ only after every language succeeded, so a failed
# build never reaches this point and the previously staged site stays in place.
rm -rf "$STAGE_DIR"
mv "$ROOT/build" "$STAGE_DIR"
