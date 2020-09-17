The idea is that every machine has exactly the same setup: Docker is installed in rootless mode, 
some dev tools are installed for whoever is setting up the machine, and beyond that, everything runs
within a Docker container.

To define which processes start automatically when the box starts, right now, it's a matter of 
running `docker run --restart always <image-name>` as the `rootless` user, which is most easily done
by using the `run_as_rootless.sh` script on the machine itself. Here would be an example.

```
./sh/tool/machine/run_as_rootless.sh \
  docker run --restart always --name nginx -d -p 80:80 nginx
```

No thanks, Kubernetes.