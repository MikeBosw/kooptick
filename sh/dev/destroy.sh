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

if [ "${1:-}" != "LEAVE_IMAGES" ]; then
  echo "killing docker processes and destroying their images"
  docker-compose -p kt-dev -f infra/docker-compose.yml --env-file=infra/dev.env down --rmi all
else
  echo "killing docker processes"
  docker-compose -p kt-dev -f infra/docker-compose.yml --env-file=infra/dev.env down all
fi

set +eu
