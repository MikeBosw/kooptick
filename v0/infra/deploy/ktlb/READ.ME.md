This load balancer wouldn't exist if I'd been able to get k8 ingresses to work with GKE.

The ingresses failed to find their backends - the backend healthcheck status was always `unknown`, not even unhealthy. Just unknown :(

It's bad cuz we're now using a regional IP as our frontend, not a global IP.

