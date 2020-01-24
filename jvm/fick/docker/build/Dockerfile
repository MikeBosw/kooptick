FROM maven:3.6.1-jdk-12
COPY pom.xml /home/app/pom.xml
COPY third_party /home/app/third_party
COPY docker/build/docker-entrypoint.sh /home/app/docker-entrypoint.sh
ENTRYPOINT /home/app/docker-entrypoint.sh
