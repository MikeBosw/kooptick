# Kooptick
## Deployment

1. Download a service key with the Project Editor role from Google to the following location.

   `infra/terraform/terraform-credentials.json.secret`

2. Run `terraform apply` and set up an SSH alias to each IP address it eventually prints out.

3. For each machine created, run the following.

   `./sh/tool/machine/deploy.sh each-ssh-alias ~/.ssh/some_local_key_with_git_access`

# TODO

* Confirm that there is always a client in Hostfully for every property. Otherwise, we need a 
client creation screen.
* Implement admin notification
* Implement kooptian notification