set -eux

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

~/install-oh-my-zsh.sh
cat ~/.zshrc-footer >> ~/.zshrc

set +eux