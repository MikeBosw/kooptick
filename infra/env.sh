#!/usr/bin/env sh

set -eux

. $(git rev-parse --show-toplevel)/infra/lib/kooptick/common/sh_import

export ENV=${ENV:-production}

