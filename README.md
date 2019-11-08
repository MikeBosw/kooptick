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


