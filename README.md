# Kooptick

## Install Dependencies

- Docker
- docker-compose
- Node
- httpie
- Linux

## Development

Use `./sh/dev/start.sh` and `./sh/dev/stop.sh`.

## First-Time Setup

Install the following for front-end dev.

- Docker
- NodeJS
- Hasura (optional)

For full-stack, add the following.

- gcloud (CLI for Google Cloud)
- google-java-format

## Roadmap

### Missing Regression Test Assertions

* Updating a booking's dates in Hostfully results in changes on the Kooptick side.
* Updating a booking's dates in Hostfully results in NO changes to existing invoices.

### Summary of major missing pieces for launch

* Payment methods!
* Admin notifier (Jooptick)
* Kooptian notifier (Jooptick)
* How are new clients handled?
* Button for refreshing management fee on invoice page - but only when data has changed

### Fine-grained todos

* right now we are only displaying realties that have had bookings
* handle Hostfully throttling intelligently by counting the number of queries it takes to do a refresh, per key. or at
  least surface Hostfully blockage to the UI.
* landing page: "I like how at the end the line 'Include bookings for any date range.' phases in. But I waited a second
  thinking another line would pop up. It's kind of an abrupt ending. And then you have to scroll all the way back up to
  register."
* landing page: "there should be some hint that the page continues below"
* there should be an occasional reminder about properties whose owners are unspecified in Hostfully
* consider refreshing orders for cancelled bookings manually one time. right now they are skipped.
* during first-time setup, have the Kooptian define cleaning fee for each realty that lacks one
* port management rate stuff to the new valuation context approach
* Scour the filthy, filthy data. What is this booking? 78fed9d4-391f-4f1b-a3c3-12d3fae42fd2
* Rename BookingNamedFee to BookingNamedField (because of entities like "payout") and make appropriate related changes
* Scroll booking valuation editor as into view as possible upon expanding it
* There is almost pure duplication between useEnsureDefaultBookingValuation and useEnsureDefaultInvoiceValuation.
* Make sure the new isLoading stuff works with errors.
* We're starting to accumulate little preferences spread out around the code. Which booking valuation is the default?
  Which invoice valuation, for which clients? Etc.
* Create a way for deep child components to signal page unreadiness.
* SETUP screen
    - Ignore duplicate / unused clients
    - Ignore unused realties
    - Link any unlinked realties to clients
    - Define booking income formula
* Invoice creation screen
    - Booking valuation editor
    - When client has no realties, offer redirect to client<>realty linking page
* Make sure booking valuation formulas are normalized when in string form
* Once booking valuation is more fleshed out, merge the BVDefault and BVCustom types?
* Add invoice-level formulas to database for invoice customization (e.g., payout vs charge-back)
* Switch invoice STREAM_ALL from subscription to query for performance and to make caching work
* Handle case where user creates a client manually and then also creates it in Hostfully and there's thus a conflict
* Revise all the revision triggers to include `IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN`
* Manually test out a data refresh
* Implement admin notification
* Implement kooptian notification
* Search and filtering features for all tables
* Invoice PDF generation

## Takeaways for the next project

Do not reshape / transform objects retrieved from Hasura. Instead, work with the Hasura objects directly. The _ naming
convention can be fixed via scripting. Hasura offers an expose-as feature for renaming fields. Use that next time.

Ids for customers going forward should be their usernames, with display names a separate field.

Don't just use subscriptions for data. Use an init query and call its subscribeToMore handler. At least until Apollo
gets their subscriptions to work with caching.

## First-Time Deployment

1. Download a service key with the Project Editor role from Google to the following location.

   `infra/terraform/terraform-credentials.json.secret`

2. Run `cd infra/terraform; terraform apply -auto-approve` and set up an SSH alias to each IP address it eventually
   prints out.

3. For each machine created, run the following.

   `./sh/tool/machine/deploy.sh each-ssh-alias ~/.ssh/some_local_key_with_git_access`

4. For each machine, fill in the blanks in the prod.env file for docker-compose.

5. For each machine, sudo as rootless and clone kooptick into its home directory.

6. Make sure postgres has a kooptick database.

## Performance

### KTDB

If we have too many queries, places to revisit:

`com.kooptick.jooptick.ignite.endpoint.JooptickIgniteAwakenService.onNewStripeEvent`

## Assumptions / Know-How

- Invoices are *default-immutable*. Only when changes are made directly by the Kooptian should an invoice ever change,
  no matter what Hostfully has changed since the invoice was created.

- Wherever possible, we duplicate nothing from Hostfully and require the Kooptian to update data on the Hostfully side.
  This inconvenience prevents the much greater inconvenience of confusion about when and which data gets updated, how.

- Whenever creating a new table, generate and execute `_revision` SQL using

  `./infra/hasura/revision-template.sh table_name pk_column`

- Whenever altering the columns of a table, make exactly the same changes to its `_revision` table.

- To run tests containerized, use one of the following

  `./jvm/jooptick/build/build.sh mvn test`

  or

  `./jvm/jooptick/build/build.sh --reset mvn test`

- For debugging or testing purposes, the program args from IntelliJ for using
  `HostfullySingleImportRunner` are as follows

    ```
    --key=THE_HOSTFULLY_API_KEY \
    --env=DEV \
    --hostfully_recording_dir=$ProjectFileDir$/jvm/jooptick/docker/build/app/cache/hostfully \
    --fall_back_to_real_http \
    --use_simulated_hostfully \
    --fake_time_zone_service_response=America/Chicago
    ```

## Regular Deployments

To update the Google Cloud Run image of Jooptick:

```shell
./jvm/jooptick/docker/build.sh mvn -DskipTests=true install && cp jvm/jooptick/docker/build/app/target/jooptick.jar jvm/jooptick/docker/run/jooptick.jar && docker build jvm/jooptick/docker/run -t gcr.io/kooptick/jooptick && (cd jvm/jooptick/docker/run; gcloud builds submit --tag gcr.io/kooptick/jooptick)
```