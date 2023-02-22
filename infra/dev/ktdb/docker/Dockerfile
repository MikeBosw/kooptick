FROM postgres:13 as loader

COPY ./init.sql* /var/db/
COPY create-kooptick-database.sh /docker-entrypoint-initdb.d/
COPY postgresql.conf /etc/postgresql/postgresql.conf
COPY prune-entrypoint.sh prune-entrypoint.sh

RUN ["cat", "/usr/local/bin/docker-entrypoint.sh"]
# modify the default entrypoint script so as not to run the Docker daemon, stripping out one line
RUN ["./prune-entrypoint.sh"]
# now we can run the default entrypoint script without the build hanging on the daemon
ENV POSTGRES_HOST_AUTH_METHOD=trust
ENV PGDATA=/db
RUN ["/usr/local/bin/docker-entrypoint.sh", "postgres"]

FROM postgres:13
COPY --from=loader /db $PGDATA
