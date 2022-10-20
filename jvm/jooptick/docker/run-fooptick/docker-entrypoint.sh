#!/usr/bin/env sh

set -eux

if [ "${ENV}" = "dev" ] ; then
  java --enable-preview -jar /usr/src/app/fooptick.jar --env=DEV --db_user="${DB_USER:-postgres}"
else
  java --enable-preview -jar /usr/src/app/fooptick.jar --db_user="${DB_USER:-postgres}"
fi

set +eux
