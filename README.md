# Kooptick
## Deployment

1. Download a service key with the Project Editor role from Google to the following location.

   `infra/terraform/terraform-credentials.json.secret`

2. Run `terraform apply` and set up an SSH alias(es) to the IP address(es) it eventually prints out.

3. Run `./sh/tool/machine/deploy.sh each-ssh-alias ~/.ssh/some_local_key_with_git_access`
