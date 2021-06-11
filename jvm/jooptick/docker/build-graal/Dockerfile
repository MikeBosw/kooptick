FROM openjdk:16-jdk-alpine
WORKDIR /usr/src/app
COPY graalvm-ce-java16-linux-amd64-21.1.0.tar.gz /usr/src/app
RUN tar -xvf graalvm-ce-java16-linux-amd64-21.1.0.tar.gz
RUN rm graalvm-ce-java16-linux-amd64-21.1.0.tar.gz
RUN ls -ltra /usr/src/app
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
