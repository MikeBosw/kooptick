#!/usr/bin/env sh

set -eux

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

ROOTLESS_CMD="$*" "${REPO}/sh/tool/machine/run_as_rootless.expect"

set +eux