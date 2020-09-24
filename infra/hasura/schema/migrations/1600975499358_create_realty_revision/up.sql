CREATE TABLE realty_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE realty );

ALTER TABLE realty_revision
    ADD CONSTRAINT "realty_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES realty("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY realty_revision
    ADD CONSTRAINT realty_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_realty_revision() RETURNS TRIGGER AS $realty_upsert$
    BEGIN
        INSERT INTO realty_revision SELECT nextval(pg_get_serial_sequence('realty_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$realty_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER realty_revision_trigger
AFTER INSERT OR UPDATE ON realty
FOR EACH ROW EXECUTE PROCEDURE insert_realty_revision();
