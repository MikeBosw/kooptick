#!/bin/bash

echo "Installing third-party libraries"
mvn install:install-file -Dfile=/home/app/third_party/flagz-2.2.0.jar -DgroupId=org.flagz -DartifactId=flagz -Dversion=2.2.0 -Dpackaging=jar -Dsources=/home/app/third_party/flagz-2.2.0-sources.jar

echo "Building fick"
mvn -DskipTests=true -f /home/app/pom.xml package
