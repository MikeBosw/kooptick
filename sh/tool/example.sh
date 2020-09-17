#!/usr/bin/env sh

set -eu

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

# your logic goes here
sh_import db/db_pass_for_user
db_pwd_for_user "kooptick"
# your logic went here

set +eu
