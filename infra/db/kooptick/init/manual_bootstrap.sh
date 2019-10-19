#!/usr/bin/env sh

set -eux

. $(git rev-parse --show-toplevel)/infra/env.sh

sh_import kooptick/db/db_pwd_for_user

SQL_FILE=$(dirname $0)/manual_bootstrap.sql.secret

set +x
export PGPASSWORD="$(db_pwd_for_user postgres)"
PG_PWD_KOOPTICK="$(db_pwd_for_user kooptick)"
echo "
CREATE DATABASE kooptick;
CREATE USER kooptick WITH PASSWORD '${PG_PWD_KOOPTICK}';
GRANT ALL PRIVILEGES ON DATABASE kooptick TO kooptick;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO kooptick;
" > ${SQL_FILE}
set -x


psql -d postgres -p 5432 -h localhost -U postgres \
    --set ON_ERROR_STOP=1 \
    -f ${SQL_FILE} || \
  (rm ${SQL_FILE} && false)

set +eux

