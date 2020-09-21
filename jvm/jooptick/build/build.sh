#!/usr/bin/env sh

set -eux

if [ "${1:-}" = "--reset" ]; then
  RESET=true
  shift
else
  RESET=false
fi

HERE=$(dirname "$0")
SRC="${HERE}/.."
DST="${HERE}/docker/app/"
DOCKER_FILE="${HERE}/docker/docker-compose.yml"
APP="jooptick-build"
rm -rf app/src app/lib app/pom.xml
cp -R "${HERE}/docker/docker-entrypoint.sh" "${SRC}/lib" "${SRC}/src" "${SRC}/pom.xml" "${DST}"
if [ "${RESET}" = "true" ]; then
  docker-compose -p "${APP}" -f "${DOCKER_FILE}" build "${APP}"
  docker-compose -p "${APP}" -f "${DOCKER_FILE}" down
  docker-compose -p "${APP}" -f "${DOCKER_FILE}" run -e BUILD_CACHE=true "${APP}"
  docker-compose -p "${APP}" -f "${DOCKER_FILE}" up -d "${APP}"
fi
docker-compose -p "${APP}" -f "${DOCKER_FILE}" exec "${APP}" "$@"

set +eux
