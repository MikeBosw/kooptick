#!/usr/bin/env sh

set -eux

# shellcheck source=infra/env.sh
. "$(git rev-parse --show-toplevel)/infra/env.sh"

sh_import kooptick/db/db_pwd_for_user

SQL_FILE=$(dirname $0)/manual_bootstrap.sql.secret

set +x
PGPASSWORD="$(db_pwd_for_user postgres)"
export PGPASSWORD

echo "
CREATE DATABASE kooptick;
" > "${SQL_FILE}"
set -x


psql -d postgres -p 5432 -h localhost -U postgres \
    --set ON_ERROR_STOP=1 \
    -f "${SQL_FILE}" && \
  rm "${SQL_FILE}"

set +eux

