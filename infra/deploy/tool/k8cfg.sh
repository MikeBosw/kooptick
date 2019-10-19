#!/usr/bin/env sh

set -eux

. $(git rev-parse --show-toplevel)/infra/env.sh

sh_import kooptick/common/ensure_var

usage() {
  echo "usage: $(dirname $0) ENV SERVICE"
}

ENV=${1:-}
SERVICE=${2:-}

ensure_var ENV "$(usage)" > /dev/null
ensure_var SERVICE "$(usage)" > /dev/null

envsubst < ${REPO}/infra/deploy/${SERVICE}/template.yaml 

set +eux

