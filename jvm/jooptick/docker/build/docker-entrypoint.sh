#!/usr/bin/env sh

set -eux

if [ "${BUILD_CACHE:-false}" = "true" ]; then
  echo "installing flagz manually"
  # for some reason, this doesn't stick if we do it in the Dockerfile, so do it here
  mvn install:install-file \
       -Dfile=/usr/src/app/lib/flagz-2.2.0.jar \
       -DgroupId=org.flagz \
       -DartifactId=flagz \
       -Dversion=2.2.0 \
       -Dpackaging=jar \
       -Dsources=/usr/src/app/lib/flagz-2.2.0-sources.jar
  mvn dependency:go-offline
else
  while true; do
    sleep 10000000000000000
  done
fi

set +eux
