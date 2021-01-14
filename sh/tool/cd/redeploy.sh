#!/usr/bin/env sh

set -eu

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

sh_import docker/docker_compose

cd "${REPO}"

OLD_COMMIT="$(git rev-parse HEAD)"
git pull
NEW_COMMIT="$(git rev-parse HEAD)"

if [ "${OLD_COMMIT}" = "${NEW_COMMIT}" ]; then
  exit 0
fi

echo "rebuilding Jooptick"
"${REPO}"/jvm/jooptick/docker/build.sh mvn -DskipTests=true install
echo "deploying Jooptick"
docker_compose kill jooptick
docker_compose rm jooptick
docker_compose up --build -d jooptick

set +eu
