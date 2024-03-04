FROM openjdk:21-slim
RUN apt update
RUN apt install -y curl tar bash procps httpie
WORKDIR /usr/src/app
COPY jooptick.jar /usr/src/app
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT /usr/src/app/docker-entrypoint.sh
