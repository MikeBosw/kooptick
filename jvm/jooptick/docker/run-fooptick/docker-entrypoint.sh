#!/usr/bin/env sh

set -eux

if [ "${ENV}" = "dev" ] ; then
  java \
    --enable-preview \
    -Dp6spy.config.appender=com.p6spy.engine.spy.appender.StdoutLogger \
    -jar /usr/src/app/fooptick.jar \
    --env=DEV \
    --db_user="${DB_USER:-webhook_stripe_rw}" \
    --db_host="${DB_HOST:-ktdb-rate-limited}"
else
  java --enable-preview \
    -Dp6spy.config.appender=com.p6spy.engine.spy.appender.StdoutLogger \
    -jar /usr/src/app/fooptick.jar \
    --db_user="${DB_USER:-webhook_stripe_rw}" \
    --db_host="${DB_HOST:-ktdb-rate-limited}"
fi

set +eux
