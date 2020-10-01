#!/usr/bin/env sh

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

echo $(cat "${REPO}/infra/dev.env" | grep ADMIN)

