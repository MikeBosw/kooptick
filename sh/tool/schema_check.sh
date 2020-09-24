#!/usr/bin/env sh

set -eu

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

sh_import common/trim

check_table() {
  TABLE="$1"
  echo "checking ${TABLE}"
  psql -d kooptick -p 5432 -h localhost -U postgres -c "\d ${TABLE}" \
    | grep -v '^  ' \
    | grep -v '^[A-Z\-]' \
    | grep -v '^$' \
    | trim \
    | cut -f 1-4 -d '|' \
    | tr -s ' ' \
    | sort \
    > "/tmp/${TABLE}.txt"

  psql -d kooptick -p 5432 -h localhost -U postgres -c "\d ${TABLE}_revision" \
    | grep -v '^  ' \
    | grep -v '^[A-Z\-]' \
    | grep -v '^$' \
    | trim \
    | cut -f 1-4 -d '|' \
    | tr -s ' ' \
    | sort \
    | grep -v '^revision ' \
    | grep -v '^revision_ts ' \
    > "/tmp/${TABLE}_revision.txt" || return 0

  diff "/tmp/${TABLE}.txt" "/tmp/${TABLE}_revision.txt"
}

list_tables() {
  psql -d kooptick -p 5432 -h localhost -U postgres -c '\d' | \
    grep -v '_revision ' | \
    grep -v revision_seq | \
    tail +4 | \
    grep table | \
    cut -f 2 -d '|' | \
    trim
}

for t in $(list_tables); do
  check_table "${t}"
done

set +eu
