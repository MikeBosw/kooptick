FROM nginx:mainline-alpine
COPY config/nginx /etc/nginx/conf.d
RUN mkdir -p /etc/nginx/ssl-conf/
RUN curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf > /etc/nginx/ssl-conf/options-ssl-nginx.conf
RUN curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem > /etc/nginx/ssl-conf/ssl-dhparams.pem
RUN echo "\n127.0.0.1 hasura\n127.0.0.1 fooptick\n" >> /etc/hosts
