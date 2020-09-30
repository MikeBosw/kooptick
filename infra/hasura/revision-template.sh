#!/usr/bin/env sh

set -eu

SRC_TABLE="$1"
ID_FIELD="${2:-id}"

echo "${SRC_TABLE}" | grep -q -E -v "[^a-zA-Z_]" || (echo "table name can only have letters and underscores"; false)

echo "CREATE TABLE ${SRC_TABLE}_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE ${SRC_TABLE} );

ALTER TABLE ${SRC_TABLE}_revision
    ADD CONSTRAINT \"${SRC_TABLE}_revision_id_fkey\"
        FOREIGN KEY (\"${ID_FIELD}\") REFERENCES ${SRC_TABLE}(\"${ID_FIELD}\")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY ${SRC_TABLE}_revision
    ADD CONSTRAINT ${SRC_TABLE}_revision_pkey PRIMARY KEY (${ID_FIELD}, revision);

CREATE OR REPLACE FUNCTION insert_${SRC_TABLE}_revision() RETURNS TRIGGER AS \$${SRC_TABLE}_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO ${SRC_TABLE}_revision SELECT nextval(pg_get_serial_sequence('${SRC_TABLE}_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
\$${SRC_TABLE}_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER ${SRC_TABLE}_revision_trigger
AFTER INSERT OR UPDATE ON ${SRC_TABLE}
FOR EACH ROW EXECUTE PROCEDURE insert_${SRC_TABLE}_revision();
"

set +eu
