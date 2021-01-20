#!/usr/bin/env sh

set -eu

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

hasura --project infra/hasura/schema "$@"

set +eu
