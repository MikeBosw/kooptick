#!/usr/bin/env sh

echo "creating kooptick DB if it doesn't exist"

set -eux

PSQL="psql -v --username $POSTGRES_USER --dbname $POSTGRES_DB"

STATUS=$(
  ${PSQL} -tc "SELECT 1 FROM pg_database WHERE datname = 'kooptick'" | grep -q 1 || echo "absent"
)

if [ "${STATUS}" = "absent" ]; then
   ${PSQL} -c "CREATE DATABASE kooptick"
fi

if [ -f "/var/db/init.sql" ] ; then
  echo "populating kooptick DB with example data"
  ${PSQL} -d kooptick < /var/db/init.sql
fi

set +eux
