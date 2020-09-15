This is the monorepo containing all kooptick code.

Deployment Instructions:

Install envsubst locally.

On OS X:

    brew install gettext
    brew link --force gettext

To deploy:

    ./infra/deploy/tool/k8cfg.sh production hoom | kubectl apply -f -

JWT signing and verifying keys were generated as follows.

    openssl genrsa -out .secret/hoom-jwt.pem 4096
    openssl rsa -in .secret/hoom-jwt.pem -pubout > .secret/hoom-jwt.pub
    kubectl create secret generic hoom-jwt-keys-production \
      --from-literal signing=$(cat .secret/hoom-jwt.pem | base64) \
      --from-literal verifying=$(cat .secret/hoom-jwt.pub| base64) \
      --from-file verifying-hasura-json=<(
          echo "{\"type\": \"RS512\", \"key\": \"$(cat .secret/hoom-jwt.pub)\"}" | \
            awk -v ORS='\\n' '1' | \
            sed 's/..$//'
        )


Architecture was designed as follows.

BACKEND

Postgres: the source of truth

Hasura: streams data from Postgres to the front-end using GraphQL; read-only. I chose this because it's nice for the front-end to work with GraphQL, at least when querying

Hoom: Django service. Manages the schema versions, writes data to Postgres, and provides auth. I chose this because Hasura's auth story for writes wasn't great and it seemed easier than creating schemas by hand. I'm somewhat regretting it

ktlb: an image I had to create to manage the SSL cert and bloody load-balancing because k8 gateways (or something) simply weren't working on GCP

Fick: everything else. Imports the data from Hostfully. Schedules and runs repeated imports to keep data refresh.

Everything above *except* Postgres is managed by Kubernetes.

FRONTEND

Gatsby and Netlify

