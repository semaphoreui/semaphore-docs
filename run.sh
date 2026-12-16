# Builds all languages (deploy/build.sh stages them in /tmp/docs-dist) and uploads them.
JOBS="${JOBS:-5}" ./deploy/build.sh || exit 1

cd deploy
if [ -f ~/venv/bin/activate ]; then
    echo "Activating virtual environment"
    source ~/venv/bin/activate
fi

INVENTORY="${1:-aws}"

./run.sh "$INVENTORY" deploy
