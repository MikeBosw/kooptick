#!/usr/bin/env sh

set -eux

export ENV=test
# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

sh_import docker/docker_compose
sh_import docker/docker_ps

if [ "${1:-}" = "--reset" ]; then
  RESET=true
  START=false
  shift
elif [ "${1:-}" = "--start" ]; then
  RESET=false
  START=true
  shift
else
  RESET=false
  START=false
fi

HERE=$(dirname "$0")
SRC="${HERE}/.."
DST="${HERE}/build/app/"
APP="jooptick-build"

mkdir -p "${DST}"
rm -rf "${DST}/src" "${DST}/lib" "${DST}/pom.xml"
cp -R "${HERE}/build/docker-entrypoint.sh" "${SRC}/lib" "${SRC}/src" "${SRC}/pom.xml" "${DST}"
if [ "${START}" = "true" ] ; then
  docker_compose up -d jooptick-build
elif [ "${RESET}" = "true" ] ; then
  docker_compose build jooptick-build
  docker_compose kill jooptick-build
  docker_compose rm -f jooptick-build
  # this terminates
  docker_compose run -e BUILD_CACHE=true jooptick-build
  # this does not
  docker_compose up -d jooptick-build
fi


if [ -z "$(docker_ps jooptick-build)" ]; then
  docker_compose up -d jooptick-build
fi

docker_compose exec -T "${APP}" "$@"

if [ -f "${HERE}/build/app/target/jooptick.jar" ]; then
  cp "${HERE}/build/app/target/jooptick.jar" "${HERE}/run/" || echo ""
fi
if [ -f "${HERE}/build/app/target/fooptick.jar" ]; then
  cp "${HERE}/build/app/target/fooptick.jar" "${HERE}/run-fooptick/" || echo ""
fi

set +eux
