FROM openjdk:21-slim
RUN apt update
RUN apt install -y curl tar bash
ARG MAVEN_VERSION=3.9.6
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
COPY docker-entrypoint.sh /usr/src/app/docker-entrypoint.sh
RUN ls -ltra /usr/src/app
RUN cat /usr/src/app/docker-entrypoint.sh  # note: this gets overridden by what's in the app/ dir.
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]

# docker-compose (or whoever) needs to have set up /usr/src/app as a volume containing source files,
# including the pom.xml file
