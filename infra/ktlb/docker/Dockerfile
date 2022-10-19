FROM nginx:mainline-alpine
COPY config/nginx /etc/nginx/conf.d
COPY config/nginx/nginx.conf /etc/nginx.conf
RUN mkdir -p /etc/nginx/ssl-conf/
RUN curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf > /etc/nginx/ssl-conf/options-ssl-nginx.conf
RUN curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem > /etc/nginx/ssl-conf/ssl-dhparams.pem
