#!/usr/bin/env sh

set -eux

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

sh_import common/run/run_svc

# start the database and Hasura
docker-compose -p kt-dev -f "${REPO}/infra/docker-compose.yml" --env-file="${REPO}/infra/dev.env" \
  up -d hasura

run_svc fe dev npm --prefix web run dev
run_svc gen_gql_types dev yarn --cwd web generate --watch
export "$(cat "${REPO}/infra/dev.env" | grep ADMIN)"
run_svc hasura_console dev "${REPO}/hasura" console
if [ ! -f "${REPO}/jvm/jooptick/target/jooptick.jar" ]; then
  cd "${REPO}/jvm/jooptick"
  mvn install -DskipTests=true
fi

if [ "${1:-}" != "NO_JT" ]; then
  run_svc jooptick dev \
    java --enable-preview -jar "${REPO}/jvm/jooptick/target/jooptick.jar" \
    --env=DEV \
    --hostfully_recording_dir="${REPO}"/jvm/jooptick/build/docker/app/cache/hostfully \
    --fall_back_to_real_http \
    --use_simulated_hostfully \
    --fake_time_zone_service_response=America/Chicago
fi

set +eux
