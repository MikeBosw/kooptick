# Build stage
FROM maven:3.6.1-jdk-12 AS build
COPY src /home/app/src
COPY pom.xml /home/app/pom.xml
COPY third_party /home/app/third_party
RUN mvn install:install-file -Dfile=/home/app/third_party/flagz-2.2.0.jar -DgroupId=org.flagz -DartifactId=flagz -Dversion=2.2.0 -Dpackaging=jar -Dsources=/home/app/third_party/flagz-2.2.0-sources.jar
RUN mvn -DskipTests=true -f /home/app/pom.xml package

#
# Package stage
#
FROM openjdk:12
COPY --from=build /home/app/target/FooBar.jar /usr/local/lib/main.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","/usr/local/lib/main.jar"]
