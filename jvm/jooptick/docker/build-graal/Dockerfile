FROM openjdk:16-jdk-alpine
WORKDIR /usr/src/app
COPY graalvm-ce-java16-linux-amd64-21.1.0.tar.gz /usr/src/app
RUN tar -xvf graalvm-ce-java16-linux-amd64-21.1.0.tar.gz
RUN rm graalvm-ce-java16-linux-amd64-21.1.0.tar.gz
RUN ln -s graalvm-ce-java16-21.1.0/ graalvm
RUN ls -ltra /usr/src/app
ENV JAVA_HOME=/usr/src/app/graalvm
ENV PATH="${JAVA_HOME}/bin:${PATH}"
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
