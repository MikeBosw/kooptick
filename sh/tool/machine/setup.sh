#!/usr/bin/env sh

set -eux

# shellcheck disable=SC1090
. "$(cd "$(dirname "$0")"; git rev-parse --show-toplevel)/sh/init.sh"

APT_UPDATED=false
apt_update() {
  if [ "${APT_UPDATED}" = true ]; then
    return
  fi
  sudo apt-get update
  APT_UPDATED=true
}

install_if_missing() {
  (command -v "$1" >/dev/null && echo "$1 already installed; not installing") || \
    (apt_update && sudo apt-get install -y "$2")
}

install_dev_tools() {
  install_if_missing git git
  install_if_missing tmux tmux
  install_if_missing vi vim
  install_if_missing less less
  install_if_missing curl curl
  install_if_missing wget wget
  install_if_missing python python-is-python3
  install_if_missing http httpie
  install_if_missing jq jq
  install_if_missing zsh zsh
  sudo chsh -s "$(command -v zsh)" "$(whoami)"
  if [ -e ~/.oh-my-zsh ]; then
    echo "oh-my-zsh already installed; not installing"
  else
    curl -fsSL https://raw.github.com/ohmyzsh/ohmyzsh/master/tools/install.sh \
      -o ~/install-oh-my-zsh.sh
    chmod +x ~/install-oh-my-zsh.sh
    (cd ~ && ~/install-oh-my-zsh.sh) ||
      echo "oh-my-zsh installation may have failed; try running ~/install-oh-my-zsh.sh" >&2
  fi
  if [ -e ~/.zshrc-footer ]; then
    HAS_ZSHRC_FOOTER=$(grep "trim()" ~/.zshrc || echo "")
    if [ -n "${HAS_ZSHRC_FOOTER}" ]; then
      echo ".zshrc footer installed already; not installing"
    else
      cat ~/.zshrc-footer >> ~/.zshrc
      echo 'export XDG_RUNTIME_DIR=/home/rootless/.docker/run
export PATH=/home/rootless/bin:$PATH
export DOCKER_HOST=unix:///home/rootless/.docker/run/docker.sock
' >> ~/.zshrc
    fi
  fi
}

install_docker() {
  HAS_DOCKER=$(command -v docker || echo "")
  if [ -n "${HAS_DOCKER}" ]; then
    echo "Docker already installed, not installing"
    return
  fi
  apt_update
  sudo apt-get install -y \
    apt-transport-https \
    ca-certificates \
    curl \
    gnupg-agent \
    software-properties-common
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo apt-key add -
  sudo apt-key fingerprint 0EBFCD88 | grep "9DC8 5822 9FC7 DD38 854A  E2D8 8D81 803C 0EBF CD88"
  sudo add-apt-repository \
    "deb [arch=amd64] https://download.docker.com/linux/ubuntu \
    $(lsb_release -cs) \
    stable"
  # force a re-update
  sudo apt-get update
  # this gets us vanilla Docker
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io
}

install_docker_rootless() {
  ROOTLESS_NEEDED=$(sudo -u rootless echo "false" 2>/dev/null || echo "true")
  if [ "${ROOTLESS_NEEDED}" = "true" ]; then
    sudo adduser --disabled-password --gecos "" rootless
  else
    echo "inferring that rootless mode has been set up already because rootless user already exists"
    echo "run 'sudo deluser testusername' to (re-)install rootless mode"
    return
  fi
  install_if_missing newuidmap uidmap
  curl -fsSL https://get.docker.com/rootless | sudo -u rootless sh
  # not clear whether we need these variables to be in rootless's env, our env, or both...
  # so let's add them to both, I guess
  echo 'export XDG_RUNTIME_DIR=/home/rootless/.docker/run
export PATH=/home/rootless/bin:$PATH
export DOCKER_HOST=unix:///home/rootless/.docker/run/docker.sock' | \
    sudo -u rootless tee -a /home/rootless/.bashrc | \
    tee -a ~/.zshrc
}

install_cron() {
  install_if_missing crontab cron
  cat "${REPO}/infra/cron/rootless.cron" | sudo -u rootless crontab
}

install_dev_tools
install_docker
install_docker_rootless
install_cron

set +eux