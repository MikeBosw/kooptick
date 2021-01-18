#!/usr/bin/env sh

# shellcheck disable=SC2164
REPO=$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)

# shellcheck disable=SC1090
. "${REPO}/sh/lib/common/sh_import"

export ENV=${ENV:-prod}
export REPO

