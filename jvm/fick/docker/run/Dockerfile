FROM openjdk:12
COPY target/Fick.jar /usr/local/lib/main.jar
EXPOSE 8181
ENTRYPOINT ["java", "-Djava.util.logging.SimpleFormatter.format=%4$s: [%1$tF %1$tT] %2$s | %5$s%6$s%n", "-jar", "/usr/local/lib/main.jar"]
