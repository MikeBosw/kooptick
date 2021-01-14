#!/usr/bin/env sh

set -eux

if [ "${ENV}" = "dev" ] ; then
  java --enable-preview -jar /usr/src/app/fooptick.jar --env=DEV
else
  java --enable-preview -jar /usr/src/app/fooptick.jar
fi

set +eux
