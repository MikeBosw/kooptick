FROM oraclelinux:8
WORKDIR /usr/src/app
RUN yum install -y wget
RUN wget 'https://github.com/graalvm/graalvm-ce-builds/releases/download/vm-21.1.0/graalvm-ce-java16-linux-amd64-21.1.0.tar.gz'
RUN yum install -y tar
RUN tar -xvf graalvm-ce-java16-linux-amd64-21.1.0.tar.gz
RUN mv graalvm-ce-java16-21.1.0 /graalvm
RUN ls -ltra /usr/src/app
RUN /graalvm/bin/gu install native-image
RUN yum install -y glibc-devel zlib-devel gcc
ENV JAVA_HOME=/graalvm
ENV PATH="${JAVA_HOME}/bin:${PATH}"
COPY docker-entrypoint.sh /usr/src/app
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
