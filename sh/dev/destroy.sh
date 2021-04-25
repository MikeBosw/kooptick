#!/usr/bin/env sh

set -eu

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

cd "${REPO}"

echo "killing live non-docker processes (if any)"
(cat var/log/dev/*.pid | xargs kill) 2>/dev/null || true

echo "killing docker processes and destroying their images"
export DB_PROXY="${DB_PROXY:-dummy-proxy-value-to-silence-docker-compose-warning-about-env-var}"
docker-compose -p kt-dev -f infra/docker-compose.yml --env-file=infra/dev.env down --rmi all

set +eu
