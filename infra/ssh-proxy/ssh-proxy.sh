#!/usr/bin/env sh

set -eux

rm -rf /home/src/app/.ssh /etc/ssh/ssh_config
mkdir -p /home/src/app/.ssh
cp -R /home/src/app/ssh/* /root/.ssh
chmod -R 600 /root/.ssh
if [ ! -f /root/.ssh/config ] ; then
  echo "no ssh config!"
fi
ln -s /root/.ssh/config /etc/ssh/ssh_config
ssh "${PROXY}" echo '"ssh succeeded as $(whoami)"' || ssh -vvv "${PROXY}" false
autossh \
  -o StrictHostKeyChecking=no \
  -o ConnectTimeout=6 \
  -C \
  -M 0 \
  -N "$PROXY" \
  -L "*:$LOCAL_PORT:$ENDPOINT_HOST:$ENDPOINT_PORT"

set +eux
