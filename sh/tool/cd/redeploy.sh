#!/usr/bin/env sh

set -eux

date
date +%s

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

cd "${REPO}"

sh_import docker/docker_compose

DEPLOY_COMMIT_PATH="${REPO}/deploy-commit.secret"

if [ ! -f "${DEPLOY_COMMIT_PATH}" ]; then
  (cd "${REPO}"; git rev-parse HEAD) > "${DEPLOY_COMMIT_PATH}"
fi

OLD_COMMIT="$(cat "${DEPLOY_COMMIT_PATH}")"
(cd "${REPO}"; git pull) | (grep -v "Already up to date" || true)
NEW_COMMIT="$( (cd "${REPO}"; git rev-parse HEAD) )"

if [ "${OLD_COMMIT}" = "${NEW_COMMIT}" ]; then
  echo "no code changes"
  exit 0
fi

export "$(grep HASURA_GRAPHQL_ADMIN "${REPO}/infra/prod.env")"
NEED_MIGRATION=$(
  "${REPO}"/sh/tool/hasura.sh migrate status localhost:9695 | grep "Not Present" || echo ""
)
if [ -n "${NEED_MIGRATION}" ]; then
  "${REPO}"/sh/tool/hasura.sh migrate apply localhost:9695
  "${REPO}"/sh/tool/hasura.sh metadata apply localhost:9695
fi

JAVA_DIFFS=$(
  git diff --name-only "${OLD_COMMIT}".."${NEW_COMMIT}" \
    | grep -e '\.java$\|pom\.xml\|\.jar$' \
    || echo ""
)
if [ -z "${JAVA_DIFFS}" ]; then
  echo "code changes do not affect Jooptick"
  exit 0
fi

BUILD_DIFFS=$(
  git diff --name-only "${OLD_COMMIT}".."${NEW_COMMIT}" \
    | grep -e 'docker\/build\/$' \
    || echo ""
)
if [ -z "${BUILD_DIFFS}" ]; then
  echo "code changes affect the builder of Jooptick"
  RESET_BUILD="--reset"
else
  RESET_BUILD=""
fi

"${REPO}"/jvm/jooptick/docker/build.sh "${RESET_BUILD}" mvn --version

if [ "${FOOPTICK:-}" != "false" ]; then
  echo "rebuilding Fooptick"
  "${REPO}"/jvm/jooptick/docker/build.sh mvn -DskipTests=true -Dapp=Fooptick -DjarName=fooptick -DgitCommit="${NEW_COMMIT}" clean install
  echo "deploying Fooptick"
  docker_compose kill fooptick fooptick-isolated
  docker_compose rm -f fooptick fooptick-isolated
  docker_compose up --build -d fooptick fooptick-isolated
fi

echo "rebuilding Jooptick"
"${REPO}"/jvm/jooptick/docker/build.sh mvn -DskipTests=true -DgitCommit="${NEW_COMMIT}" clean install
echo "deploying Jooptick"
docker_compose kill jooptick
docker_compose rm -f jooptick
docker_compose up --build -d jooptick

echo "${NEW_COMMIT}" > "${DEPLOY_COMMIT_PATH}"

date
date +%s

set +eux
