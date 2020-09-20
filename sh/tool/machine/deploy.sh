#!/usr/bin/env sh

# This script is to be run locally from your dev machine.

set -eux

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

MACHINE="$1"
GITHUB_SSH_KEY="$2"

install_dot_files() {
  # shellcheck disable=SC2046
  scp $(find "${REPO}/infra/dev/dotfiles" -type f) "${MACHINE}":
}

setup_git_ssh() {
  scp "${GITHUB_SSH_KEY}" "${MACHINE}":.ssh/
  SSH_CFG_TMP=$(mktemp)
  echo "Host github.com
      IdentityFile ~/.ssh/$(basename "${GITHUB_SSH_KEY}")" > "${SSH_CFG_TMP}"
  scp "${SSH_CFG_TMP}" "${MACHINE}":"$(basename "${SSH_CFG_TMP}")"
  ssh "${MACHINE}" "cat '$(basename "${SSH_CFG_TMP}")' >> .ssh/config"
  ssh "${MACHINE}" "rm '$(basename "${SSH_CFG_TMP}")'"
  rm "${SSH_CFG_TMP}"
  ssh "${MACHINE}" "ssh-keyscan -H github.com >> ~/.ssh/known_hosts"
}

install_git_repo() {
  ssh "${MACHINE}" 'git config --global user.email $(whoami)@kooptick.com'
  ssh "${MACHINE}" 'git config --global user.name $(whoami)@kooptick.com'
  ssh "${MACHINE}" sudo apt-get install -y git
  ssh "${MACHINE}" 'git clone git@github.com:kooptick/kooptick.git'
}

install_dot_files
setup_git_ssh
install_git_repo
ssh "${MACHINE}" 'cd kooptick && ./sh/tool/machine/setup.sh'
ssh rootless@"${MACHINE}" './setup_001_install_rootless_docker.sh'
ssh "${MACHINE}" './install-oh-my-zsh.sh && cat ./.zshrc-footer >> ~/.zshrc'
ssh "${MACHINE}" 'chmod og-rx . && find . | xargs chmod og-wrx'
# to enable privileged ports for Docker
ssh "${MACHINE}" 'sudo setcap cap_net_bind_service=ep /home/rootless/bin/rootlesskit'
# to confirm everything worked
ssh "${MACHINE}" 'cd kooptick; ./sh/tool/machine/run_as_rootless.sh' docker run hello-world

set +eux
