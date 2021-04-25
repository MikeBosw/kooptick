#!/usr/bin/env sh

set -eu

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

cd "${REPO}"

echo "killing docker processes"
export DB_PROXY="${DB_PROXY:-dummy-proxy-value-to-silence-docker-compose-warning-about-env-var}"
docker-compose -p kt-test -f infra/docker-compose.yml --env-file=infra/test.env down

set +eu
