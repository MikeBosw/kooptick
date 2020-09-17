set -eux

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

curl -fsSL https://get.docker.com/rootless | sh

set +eux