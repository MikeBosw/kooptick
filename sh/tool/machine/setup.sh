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

install_psql() {
  sudo apt -y install vim bash-completion wget
  wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
  echo "deb http://apt.postgresql.org/pub/repos/apt/ `lsb_release -cs`-pgdg main" |sudo tee  /etc/apt/sources.list.d/pgdg.list
  sudo apt update
  sudo apt install postgresql-client-13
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
  install_if_missing make build-essential
  install_if_missing node nodejs
  (command -v "$1" >/dev/null && echo "$1 already installed; not installing") || \
    sudo npm install -g yarn
  sudo chsh -s "$(command -v zsh)" "$(whoami)"
  if [ -e ~/.oh-my-zsh ]; then
    echo "oh-my-zsh already installed; not installing"
  else
    mkdir -p bin
    curl -fsSL https://raw.github.com/ohmyzsh/ohmyzsh/master/tools/install.sh \
      -o ~/bin/install-oh-my-zsh.sh
    chmod +x ~/bin/install-oh-my-zsh.sh
    (cd ~ && ~/bin/install-oh-my-zsh.sh) ||
      echo "oh-my-zsh can only be installed manually; run ~/bin/install-oh-my-zsh.sh"
  fi
  if [ -e ~/.zshrc-footer ]; then
    HAS_ZSHRC_FOOTER=$(grep "trim()" ~/.zshrc || echo "")
    if [ -n "${HAS_ZSHRC_FOOTER}" ]; then
      echo ".zshrc footer installed already; not installing"
    else
      cat ~/.zshrc-footer >> ~/.zshrc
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
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
    sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
  # per https://docs.docker.com/engine/install/ubuntu/
  echo \
    "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] \
    https://download.docker.com/linux/ubuntu \
    $(lsb_release -cs) stable" \
    | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  # force a re-update
  sudo apt-get update
  # this gets us vanilla Docker
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose
}

prepare_docker_rootless() {
  ROOTLESS_NEEDED=$(sudo -u rootless echo "false" 2>/dev/null || echo "true")
  if [ "${ROOTLESS_NEEDED}" = "true" ]; then
    sudo adduser --disabled-password --gecos "" rootless
  else
    echo "inferring that rootless mode has been set up already because rootless user already exists"
    echo "run 'sudo deluser rootless' to (re-)install rootless mode"
    return
  fi
  install_if_missing newuidmap uidmap
  sudo systemctl stop docker
  # disable default docker launch
  sudo systemctl disable docker
  # make it possible to ssh in as this user; somehow, we cannot install rootless docker without
  # sshing as the rootless user, per https://unix.stackexchange.com/questions/587674/
  sudo -u rootless mkdir -p /home/rootless/.ssh
  sudo -u rootless chmod 700 /home/rootless/.ssh
  cat ~/.ssh/authorized_keys | sudo -u rootless tee /home/rootless/.ssh/authorized_keys
  sudo -u rootless chmod 700 /home/rootless/.ssh/authorized_keys
  cat "${REPO}/sh/tool/machine/setup_001_install_rootless_docker.sh" |
    sudo -u rootless tee /home/rootless/setup_001_install_rootless_docker.sh
  sudo -u rootless chmod +x /home/rootless/setup_001_install_rootless_docker.sh
  # it says we need this on https://docs.docker.com/engine/security/rootless/
  sudo loginctl enable-linger rootless
  # because I can't figure out how to interact with rootless docker non-interactively
  sudo apt-get install -y expect
  # to allow ports < 1024 (in particular, 443 and 80)
  sudo setcap cap_net_bind_service=ep "$(which rootlesskit)"
}


install_cron() {
  install_if_missing crontab cron
  cat "${REPO}/infra/cron/rootless.cron" | sudo -u rootless crontab
}

upgrade_everything() {
  sudo apt-get upgrade -y
}

install_cerbot() {
  sudo -u rootless mkdir -p /home/rootless/var/certbot/conf
  sudo snap install core; sudo snap refresh core
  sudo snap install --classic certbot
  sudo ln -s /snap/bin/certbot /usr/bin/certbot
  sudo mkdir -p /var/www/certbot
  sudo mkdir -p /etc/letsencrypt/archive /etc/letsencrypt/live
  sudo chmod -R g+rx /etc/letsencrypt
  sudo chown -R root:rootless /etc/letsencrypt/live /etc/letsencrypt/archive
  if [ "no" = "yes" ] ; then
    sudo certbot certonly -n \
          --standalone \
          -w /var/www/certbot \
          --staging \
          --email root@worthworth.com \
          -d api.scaffold.com \
          --rsa-key-size 4096 \
          --agree-tos \
          --force-renewal
  fi
}

install_hasura() {
  curl -L https://github.com/hasura/graphql-engine/raw/stable/cli/get.sh | sudo bash
}

install_dev_tools
install_docker
prepare_docker_rootless
install_cron
upgrade_everything
install_cerbot
install_hasura

set +eux
