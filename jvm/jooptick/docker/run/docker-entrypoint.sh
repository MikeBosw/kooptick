#!/usr/bin/env sh

set -eux

on_term() {
  echo "Caught SIGTERM!"
  kill -TERM "$child" 2>/dev/null
}

on_int() {
  echo "Caught SIGINT!"
  kill -TERM "$child" 2>/dev/null
}

# kill signal from Google Cloud Run
trap on_term TERM
# ctrl-c
trap on_int INT

export DB_PASS

if [ "${ENV:-}" = "dev" ] ; then
  if [ "${IGNITE:-false}" = "true" ]; then
    java \
      -Xmx1750m \
     --enable-preview \
      -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=8123 \
      -cp /usr/src/app/jooptick.jar \
      com.kooptick.jooptick.Jooptick \
      --db_host="${DB_HOST}" \
      --env=DEV \
      --ignite=true \
      --jooptick_url='ignored' \
      --disable_imps \
       "$@" &
     child=$!
  else
    java \
      -Xmx1750m \
      --enable-preview \
      -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=8123 \
      -cp /usr/src/app/jooptick.jar \
      com.kooptick.jooptick.Jooptick \
      --db_host="${DB_HOST}" \
      --env=DEV \
      --hostfully_recording_dir=/usr/src/app/cache/hostfully \
      --fall_back_to_real_http \
      --use_simulated_hostfully \
      --fake_time_zone_service_response=America/Chicago \
      --ignite="${IGNITE:-false}" \
      --jooptick_url='http://localhost:8181/api/v1/' \
      "$@" &
    child=$!
  fi
else
  if [ "${REMOTE_DEBUG_PORT:-}" = "" ] ; then
    DEBUG_OPTS="--show-version"
  else
    DEBUG_OPTS="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:${REMOTE_DEBUG_PORT}"
  fi
  java \
    -Xmx1750m \
    --enable-preview \
    -cp /usr/src/app/jooptick.jar \
    "${DEBUG_OPTS}" \
    com.kooptick.jooptick.Jooptick \
    --db_host="${DB_HOST}" \
    --ignite="${IGNITE:-false}" \
    --jooptick_url='https://jooptick-gcr-6ttnw25r3q-uc.a.run.app/api/v1/' \
    "$@" &
  child=$!
fi

echo "java PID is $child"

wait "$child"

set +eux
