#!/usr/bin/env zsh

set -eux

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

sh_import docker/docker_compose

docker_compose kill hasura
if [ "${1:-}" = "--reset" ]; then
  docker_compose kill ktdb
  docker_compose rm -f ktdb
fi
docker_compose up --build -d hasura

set +eux
