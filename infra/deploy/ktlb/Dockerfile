FROM linuxserver/letsencrypt
ENV URL kooptick.com
ENV SUBDOMAINS www
ENV VALIDATION http
ENV EMAIL mb@kootick.com
ENV EXTRA_DOMAINS hoom.kooptick.com,graph.kooptick.com,api.kooptick.com,rest.kooptick.com,fick.kooptick.com

# it seems there's no point running a COPY when there's a volume mounted at the
# destination folder. it doesn't do anything. even if the volume is empty.  i
# think what's happening is that the first write wins when the volume is empty,
# and the volume wins when it's not empty. kept here just for reference:
# COPY config/nginx /config/nginx
