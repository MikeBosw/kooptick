FROM openjdk:14-jdk-alpine
RUN apk add --no-cache curl tar bash
ARG MAVEN_VERSION=3.6.3
RUN mkdir -p /usr/share/maven && \
  curl -fsSL http://apache.osuosl.org/maven/maven-3/$MAVEN_VERSION/binaries/apache-maven-$MAVEN_VERSION-bin.tar.gz | \
    tar -xzC /usr/share/maven --strip-components=1 && \
  ln -s /usr/share/maven/bin/mvn /usr/bin/mvn
ENV MAVEN_HOME /usr/share/maven
ENV MAVEN_CONFIG /root/.m2
# speeds up Maven JVM a bit
ENV MAVEN_OPTS="-XX:+TieredCompilation -XX:TieredStopAtLevel=1"
WORKDIR /usr/src/app
COPY app/lib /usr/src/app/lib
COPY app/pom.xml /usr/src/app/pom.xml
RUN ls -ltra /usr/src/app
RUN mvn install:install-file \
       -Dfile=/usr/src/app/lib/flagz-2.2.0.jar \
       -DgroupId=org.flagz \
       -DartifactId=flagz \
       -Dversion=2.2.0 \
       -Dpackaging=jar \
       -Dsources=/usr/src/app/lib/flagz-2.2.0-sources.jar
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]

# docker-compose (or whoever) needs to have set up /usr/src/app as a volume containing source files,
# including the pom.xml file