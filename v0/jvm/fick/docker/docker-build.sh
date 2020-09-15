#!/usr/bin/env sh

set -eux

# get the absolute path to this directory
HERE="$(cd "$(dirname "$0")"; pwd)"

if [ "${1:-}" != "--nodeps" ] ; then
  docker build -f "${HERE}"/build/Dockerfile -t gcr.io/kooptick/fick-build "${HERE}"/..
fi

docker run -v "${HERE}"/../var/.m2:/root/.m2 \
  -v "${HERE}"/../target:/home/app/target \
  -v "${HERE}"/../src:/home/app/src \
  --name kooptick-fick-build \
  --rm gcr.io/kooptick/fick-build

docker build -f "${HERE}/run/Dockerfile" -t gcr.io/kooptick/fick "${HERE}/.."

set +eux
