FROM alpine:3.13
RUN apk add --update openssh-client autossh
RUN rm -rf /var/cache/apk
WORKDIR /home/src/app
RUN ln -s /scripts/ssh-proxy.sh /home/src/app/ssh-proxy.sh
EXPOSE 1-65535
CMD /home/src/app/ssh-proxy.sh
