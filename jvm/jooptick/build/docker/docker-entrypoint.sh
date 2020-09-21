#!/usr/bin/env sh

set -eux

if [ "${BUILD_CACHE:-false}" = "true" ]; then
  mvn dependency:go-offline
else
  while true; do
    sleep 10000000000000000
  done
fi

set +eux
