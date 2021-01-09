FROM openjdk:14-jdk-alpine
WORKDIR /usr/src/app
COPY jooptick.jar /usr/src/app
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT /usr/src/app/docker-entrypoint.sh
