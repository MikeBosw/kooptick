#!/usr/bin/env sh

set -eu

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

sh_import common/run/run_svc

# start Hasura
docker-compose -p kt-prod -f "${REPO}/infra/docker-compose.yml" --env-file="${REPO}/infra/prod.env" \
  up --build -d hasura

# start Jooptick
docker-compose -p kt-prod -f "${REPO}/infra/docker-compose.yml" --env-file="${REPO}/infra/prod.env" \
  up --build -d jooptick

# start Fooptick
docker-compose -p kt-prod -f "${REPO}/infra/docker-compose.yml" --env-file="${REPO}/infra/prod.env" \
  up --build -d fooptick
