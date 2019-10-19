#!/usr/bin/env sh

set -x

. $(git rev-parse --show-toplevel)/infra/env.sh

sh_import kooptick/common/ensure_var
sh_import kooptick/db/db_pwd_for_user

set +x

USER=${1:-}

ensure_var USER > /dev/null

db_pwd_for_user ${USER}

