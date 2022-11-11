#!/usr/bin/env sh

set -eux

gcloud storage buckets update gs://kooptick-invoice-logos --cors-file="$(dirname $0)/cors.json"

set +eux
