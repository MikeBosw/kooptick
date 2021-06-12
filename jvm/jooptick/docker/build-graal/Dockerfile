FROM oraclelinux:8
WORKDIR /usr/src/app
RUN yum install -y wget
RUN wget 'https://github.com/graalvm/graalvm-ce-builds/releases/download/vm-21.1.0/graalvm-ce-java16-linux-amd64-21.1.0.tar.gz'
RUN yum install -y tar
RUN tar -xvf graalvm-ce-java16-linux-amd64-21.1.0.tar.gz
RUN mv graalvm-ce-java16-21.1.0 /graalvm
RUN ls -ltra /usr/src/app
RUN yum install -y glibc-devel zlib-devel gcc
RUN /graalvm/bin/gu install native-image
ENV JAVA_HOME=/graalvm
ENV PATH="${JAVA_HOME}/bin:${PATH}"
RUN yum install -y curl bash
ARG MAVEN_VERSION=3.6.3
RUN mkdir -p /usr/share/maven && \
  curl -fsSL http://apache.osuosl.org/maven/maven-3/$MAVEN_VERSION/binaries/apache-maven-$MAVEN_VERSION-bin.tar.gz | \
    tar -xzC /usr/share/maven --strip-components=1 && \
  ln -s /usr/share/maven/bin/mvn /usr/bin/mvn
ENV MAVEN_HOME /usr/share/maven
ENV MAVEN_CONFIG /root/.m2
# speeds up Maven JVM a bit
ENV MAVEN_OPTS="-XX:+TieredCompilation -XX:TieredStopAtLevel=1"
WORKDIR /usr/src/app
RUN ls -ltra /usr/src/app
COPY docker-entrypoint.sh /usr/src/app
RUN yum install -y microdnf
RUN microdnf --enablerepo ol8_codeready_builder install bzip2-devel ed gcc gcc-c++ gcc-gfortran \
  gzip file fontconfig less libcurl-devel make openssl openssl-devel readline-devel tar \
  glibc-langpack-en vi which xz-devel zlib-devel findutils glibc-static libstdc++ libstdc++-devel \
  libstdc++-static zlib-static
ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
