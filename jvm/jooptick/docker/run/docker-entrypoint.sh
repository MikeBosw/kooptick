#!/usr/bin/env sh

set -eux

if [ "${ENV:-}" = "dev" ] ; then
  java --enable-preview -jar /usr/src/app/jooptick.jar \
    --db_host="${DB_HOST}" \
    --db_pass="${DB_PASS}" \
    --env=DEV \
    --hostfully_recording_dir=/usr/src/app/cache/hostfully \
    --fall_back_to_real_http \
    --use_simulated_hostfully \
    --fake_time_zone_service_response=America/Chicago \
    "$@"
else
  java --enable-preview -jar /usr/src/app/jooptick.jar \
    --db_host="${DB_HOST}" \
    --db_pass="${DB_PASS}" \
    "$@"
fi

set +eux
