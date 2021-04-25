#!/usr/bin/env sh

set -eu

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

sh_import common/run/run_svc

# start the slow motherfucker first
run_svc fe dev 3000 npm --prefix web run dev || true

export DB_PROXY="${DB_PROXY:-dummy-proxy-value-to-silence-docker-compose-warning-about-env-var}"

# start the database and Hasura
docker-compose -p kt-dev -f "${REPO}/infra/docker-compose.yml" --env-file="${REPO}/infra/dev.env" \
  up -d ktdb hasura

# this is for hasura_console
export "$(cat "${REPO}/infra/dev.env" | grep ADMIN)"

# this is for jooptick
if [ "${1:-}" != "NO_JT" ]; then
  if [ ! -f "${REPO}/jvm/jooptick/target/jooptick.jar" ]; then
    cd "${REPO}/jvm/jooptick"
    mvn install -DskipTests=true
  fi
fi

run_svc gen_gql_types dev NO_PORT yarn --cwd web generate --watch || true
run_svc hasura_console dev 9695 "${REPO}/hasura" console || true
if [ "${1:-}" != "NO_JT" ]; then
  run_svc jooptick dev 8181 \
    java --enable-preview -jar "${REPO}/jvm/jooptick/target/jooptick.jar" \
    --env=DEV \
    --ignite \
    --hostfully_recording_dir="${REPO}"/jvm/jooptick/docker/build/app/cache/hostfully \
    --fall_back_to_real_http \
    --use_simulated_hostfully \
    --fake_time_zone_service_response=America/Chicago
fi

set +eu
