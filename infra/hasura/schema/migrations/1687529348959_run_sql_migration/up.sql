CREATE TABLE realty_email_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE realty_email );

ALTER TABLE realty_email_revision
    ADD CONSTRAINT "realty_email_revision_id_fkey"
        FOREIGN KEY ("realty_id") REFERENCES realty_email("realty_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY realty_email_revision
    ADD CONSTRAINT realty_email_revision_pkey PRIMARY KEY (realty_id, revision);

CREATE OR REPLACE FUNCTION insert_realty_email_revision() RETURNS TRIGGER AS $realty_email_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO realty_email_revision SELECT nextval(pg_get_serial_sequence('realty_email_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
$realty_email_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER realty_email_revision_trigger
AFTER INSERT OR UPDATE ON realty_email
FOR EACH ROW EXECUTE PROCEDURE insert_realty_email_revision();
