#!/usr/bin/env sh

set -eux

if [ ! -f ~/.m2/repository/org/flagz/flagz/2.2.0/flagz-2.2.0.jar ]; then
  # we couldn't include this in the Dockerfile because flagz.jar wasn't there at image build time
  mvn install:install-file \
       -Dfile=/usr/src/app/lib/flagz-2.2.0.jar \
       -DgroupId=org.flagz \
       -DartifactId=flagz \
       -Dversion=2.2.0 \
       -Dpackaging=jar \
       -Dsources=/usr/src/app/lib/flagz-2.2.0-sources.jar
fi

"$@"

if [ -f /usr/src/app/target/jooptick.jar ]; then
  native-image \
    --no-fallback \
    --allow-incomplete-classpath \
    --static \
    -jar /usr/src/app/target/jooptick.jar \
    -H:Name=jooptick \
    -H:+ReportExceptionStackTraces
fi

set +eux
