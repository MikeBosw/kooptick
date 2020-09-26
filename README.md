# Kooptick

## TODO

* Introduce data refreshes
    * Property details can update
    * Orders may arrive for leads without orders (?)
    * New properties can arrive
    * New leads and orders can arrive
    * Leads can change (cancellation) and assume orders too
    * Regression testing for at least some of this
* Add invoice-level formulas to database for invoice customization (e.g., payout vs charge-back)  
* Implement admin notification
* Implement kooptian notification
* Handle case where user creates a client manually and then also creates it in Hostfully and
  there's thus a conflict

## Deployment

1. Download a service key with the Project Editor role from Google to the following location.

   `infra/terraform/terraform-credentials.json.secret`

2. Run `terraform apply` and set up an SSH alias to each IP address it eventually prints out.

3. For each machine created, run the following.

   `./sh/tool/machine/deploy.sh each-ssh-alias ~/.ssh/some_local_key_with_git_access`
  
## Assumptions / Know-How

- Whenever creating a new table, generate and execute _revision SQL using

   `./infra/hasura/revision-template.sh table_name pk_column`

- Whenever altering the columns of a table, make exactly the same changes to its _revision table.

- To run tests containerized, use one of the following

    `./jvm/jooptick/build/build.sh mvn test`
    
    or
    
    `./jvm/jooptick/build/build.sh --reset mvn test`

- For debugging or testing purposes, the program args from IntelliJ for using
`HostfullySingleImportRunner` are as follows

    ```
    --key=THE_HOSTFULLY_API_KEY \
    --env=DEV \
    --hostfully_recording_dir=$ProjectFileDir$/jvm/jooptick/build/docker/app/cache/hostfully \
    --fall_back_to_real_http \
    --use_simulated_hostfully \
    --fake_time_zone_service_response=America/Chicago
    ```
