#!/usr/bin/env sh

# Gets the timezone of a longitude latitude pair.
# The timestamp parameter is necessary because timezones change. Daylight savings and all that.

set -eu

LONGITUDE="${1:-29.939545}"
LATITUDE="${2:--90.082031}"
PARAMS="location=${LONGITUDE},${LATITUDE}&timestamp=$(date +%s)&key=${GOOGLE_API_KEY}"

http GET "https://maps.googleapis.com/maps/api/timezone/json?${PARAMS}"

set +eu