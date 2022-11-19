FROM openjdk:18-slim
RUN apt-get update
RUN apt-get install -y curl telnet postgresql postgresql-contrib
WORKDIR /usr/src/app
COPY jooptick.jar /usr/src/app
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT /usr/src/app/docker-entrypoint.sh
