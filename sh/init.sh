#!/usr/bin/env sh

REPO=$(git rev-parse --show-toplevel)

# shellcheck disable=SC1090
. "${REPO}/sh/lib/common/sh_import"

export ENV=${ENV:-prod}
export REPO

