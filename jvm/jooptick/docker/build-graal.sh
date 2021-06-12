#!/usr/bin/env sh

set -eux

export ENV=test
# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

sh_import docker/docker_compose
sh_import docker/docker_ps

if [ "${1:-}" = "--reset" ]; then
  RESET=true
  shift
else
  RESET=false
fi

HERE=$(dirname "$0")
SRC="${HERE}/.."
DST="${HERE}/build-graal/app"
SVC="graal-build"

mkdir -p "${DST}"
# remove any source files that got dropped
diff "${SRC}/src" "${DST}/src" \
  | grep -E "^Only in" \
  | tail -c +"$(echo "Only in ${DST}/src: " | tr -d "\n" | wc -c | tr -d " " | tr -d '\n')" \
  | xargs -I{} echo "${DST}/src/"{} \
  | xargs rm -v
# copy source files without altering timestamps
cp -p -R "${HERE}/build-graal/docker-entrypoint.sh" "${SRC}/lib" "${SRC}/src" "${SRC}/pom.xml" "${DST}"

if [ -z "$(docker_ps ${SVC})" ]; then
  docker_compose up -d ${SVC}
fi

docker_compose run -T "${SVC}" "$@"

if [ -f "${HERE}/build-graal/app/jooptick" ]; then
  cp "${HERE}/build-graal/app/jooptick" "${HERE}/run-graal/jooptick" || echo ""
fi
if [ -f "${HERE}/build-graal/app/fooptick" ]; then
  cp "${HERE}/build-graal/app/fooptick" "${HERE}/run-graal/fooptick" || echo ""
fi

set +eux
