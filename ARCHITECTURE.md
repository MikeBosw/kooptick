# Kooptick

## Components

- Postgres: the database, also known as ktdb.
- Frontend: the React frontend, also known as fe.
- Auth0: our authentication vendor.
- Hasura: authorization-aware service connecting fe to ktdb.
- Jooptick: the runner of Hostfully data imports, aka integrations, aka data refreshes.
- Jooptick Ignite: the launcher of Jooptick instances, responsible for import scheduling.
- Fooptick: a legacy component for providing PDF downloads.

## Implicits

### The frontend knows nobody but Hasura

Hasura is the only component that should talk directly to the frontend. We need only ever scale this 
one component to match the load of our frontend requests. We need only ever implement authorization
in one place. If scaling this component becomes troublesome, we can pay Hasura to do it for us. 
Those are the benefits of requiring Hasura to be the one and only backend that the frontend knows.
The vast majority of Kooptian requests are database reads and writes, which is what Hasura does.

There are two exceptions to the Kooptian request pattern. One is data refreshes, which are more than
mere database reads and writes: they are long-running complex server-side tasks run by Jooptick. We
do not let Kooptians launch Jooptick directly. Instead, Jooptick Ignite does this for us. We do not
let Jooptick Ignite talk to the frontend directly. Instead, the frontend communicates each request 
by inserting it into a db table that Jooptick Ignite polls.

The other is PDF downloads, which are serviced indirectly and for free by an invoice generator site,
which we can't do straight from the browser due to CORS, which necessitated a reverse CORS proxy:
Fooptick. Fooptick is a legacy exception to the nobody-but-Hasura rule. It is visible to the whole 
internet. Fooptick will eventually be sucked into Jooptick Ignite or turned into a Jooptick-like 
serverless command managed by Jooptick Ignite or replaced with a paid reverse CORS proxy.

## Miscellaneous

See JooptickImportBot's top-level comment for some info on the GCR settings that Jooptick needs.
