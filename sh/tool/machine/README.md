The idea is that every machine has exactly the same setup: Docker is installed in rootless mode, 
some dev tools are installed for whoever is setting up the machine, and beyond that, everything runs
within a Docker container.

To define which processes start automatically when the box starts, right now, it's a matter of 
running `docker run --restart always <image-name>` as the `rootless` user, either via `ssh` as the
`rootless` user or from within an interactive shell using `sudo su rootless`. There must be some way
to accomplish this non-interactively, if nothing else by using `expect`.

No thanks, Kubernetes.