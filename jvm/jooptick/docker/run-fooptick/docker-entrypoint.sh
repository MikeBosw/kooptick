#!/usr/bin/env sh

set -eux

java \
  -Dp6spy.config.appender=com.p6spy.engine.spy.appender.StdoutLogger \
  --enable-preview \
  -cp /usr/src/app/jooptick.jar \
  com.kooptick.jooptick.Fooptick \
  --db_user="${DB_USER:-webhook_stripe_rw}" \
  --db_host="${DB_HOST:-ktdb-rate-limited}" \
  --env="${ENV:-PROD}"

set +eux
