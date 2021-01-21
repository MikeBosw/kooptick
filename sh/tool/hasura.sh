#!/usr/bin/env sh

set -eu

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

/usr/local/bin/hasura --project "${REPO}/infra/hasura/schema" "$@"

set +eu
