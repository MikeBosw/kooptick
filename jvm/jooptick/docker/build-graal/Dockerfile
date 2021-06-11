FROM alpine:latest
WORKDIR /usr/src/app
RUN ls -ltra /usr/src/app
ENV JAVA_HOME=/graalvm
ENV PATH="${JAVA_HOME}/bin:${PATH}"
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
