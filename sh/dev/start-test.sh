#!/usr/bin/env sh

set -eu

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

sh_import common/run/run_svc

export DB_PROXY="${DB_PROXY:-dummy-proxy-value-to-silence-docker-compose-warning-about-env-var}"

# start the database and Hasura
docker-compose \
  -p kt-test \
  -f "${REPO}/infra/docker-compose.yml" \
  --env-file="${REPO}/infra/test.env" \
  up -d ktdb hasura

set +eu
