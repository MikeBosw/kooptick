set -eux

if [ "$(whoami)" != "rootless" ]; then
  echo "this command must run as the rootless user" >&2 && false
fi

curl -fsSL https://get.docker.com/rootless | sh
echo "export PATH=/home/rootless/bin:\$PATH" >> ~/.bashrc
echo 'export DOCKER_HOST=unix:///run/user/1002/docker.sock' >> ~/.bashrc
# to enable privileged ports
sudo setcap cap_net_bind_service=ep /home/rootless/bin/rootlesskit
systemctl --user enable docker
systemctl --user start docker

set +eux