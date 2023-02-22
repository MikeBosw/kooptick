#!/usr/bin/env bash

# modifies the default entrypoint script so as not to run the Docker daemon, stripping out the line with 'exec "$@"'
cp /usr/local/bin/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh.bak
grep -v 'exec "$@"' /usr/local/bin/docker-entrypoint.sh >/tmp/docker-entrypoint.sh
cp /tmp/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
