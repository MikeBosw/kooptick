#!/usr/bin/env sh

set -eu

# SC1090 is "non-constant path to source file"
# shellcheck disable=SC1090
. "$(
  cd "$(dirname "$0")"
  git rev-parse --show-toplevel
)/sh/init.sh"

ENV="dev"
export ENV

sh_import docker/docker_compose

if [ "${1:-}" = "" ] || [ "${1:-}" = "all" ]; then
  FE=yes
  KTDB=yes
  KTG=yes
elif [ "${1:-}" = "ktg" ]; then
  FE=no
  KTDB=yes
  KTG=yes
elif [ "${1:-}" = "ktdb" ]; then
  FE=no
  KTDB=yes
  KTG=no
elif [ "${1:-}" = "fe" ]; then
  FE=yes
  KTDB=no
  KTG=no
else
  echo "invalid choice \"$1\" should instead be one of: [all, ktg, ktdb, fe] or unspecified"
  false
fi

sh_import common/run/run_svc

if [ "${FE}" = "yes" ]; then
  # start the slow motherfucker first
  if [ ! -f "${REPO}/web/.env.local" ]; then
    cp "${REPO}/web/.env.local.dev" "${REPO}/web/.env.local"
  fi
  run_svc fe dev 3000 npm --prefix web run dev || true
fi

export DB_PROXY="${DB_PROXY:-dummy-proxy-value-to-silence-docker-compose-warning-about-env-var}"

if [ "${KTDB}" = "yes" ]; then
  docker_compose up -d ktdb
fi

if [ "${KTG}" = "yes" ]; then
  docker_compose -f "${REPO}/infra/docker-compose-dev-extras.yml" up -d hasura
fi

if [ "${FE}" = "yes" ]; then
  export "$(cat "${REPO}/infra/dev.env" | grep ADMIN)"
  run_svc gen_gql_types dev NO_PORT yarn --cwd web generate --watch || true
fi

if [ "${KTG}" = "yes" ]; then
  for i in $(seq 15); do
    health=$(http localhost:8083/healthz 2>/dev/null || true)
    if [ "${health}" = "OK" ]; then
      echo "Hasura is online"
      break
    else
      if [ "${i}" = "1" ] || [ "${i}" = "5" ] || [ "${i}" = "10" ]; then
        echo "waiting for Hasura to come online (health=${health})"
      fi
      sleep 1
    fi
  done
  export "$(cat "${REPO}/infra/dev.env" | grep ADMIN)"
  run_svc hasura_console dev 9695 "${REPO}/hasura" console || true
fi

set +eu
