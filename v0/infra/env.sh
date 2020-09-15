#!/usr/bin/env sh

set -eux

REPO=$(git rev-parse --show-toplevel)

. ${REPO}/infra/lib/kooptick/common/sh_import

export ENV=${ENV:-production}
export REPO

