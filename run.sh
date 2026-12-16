# Builds all languages (deploy/build.sh stages them in /tmp/docs-dist) and uploads them.
# A development machine has the disk for the webpack cache, which speeds up the next build.
JOBS="${JOBS:-5}" SEMAPHORE_DOCS_WEBPACK_CACHE="${SEMAPHORE_DOCS_WEBPACK_CACHE:-true}" ./deploy/build.sh || exit 1

cd deploy
if [ -f ~/venv/bin/activate ]; then
    echo "Activating virtual environment"
    source ~/venv/bin/activate
fi

INVENTORY="${1:-aws}"

./run.sh "$INVENTORY" deploy
