This is the monorepo containing all kooptick code.

Deployment Instructions:

Install envsubst locally.

On OS X:

    brew install gettext
    brew link --force gettext

To deploy:

    ./infra/deploy/tool/k8cfg.sh production hoom | kubectl apply -f -

