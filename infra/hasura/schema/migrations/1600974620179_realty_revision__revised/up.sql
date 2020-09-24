DROP TRIGGER realty_revision_trigger ON realty;
DROP TABLE realty_revision;

CREATE TABLE realty_revision ( LIKE realty, revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now() );

ALTER TABLE realty_revision
    ADD CONSTRAINT "realty_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES realty("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY realty_revision
    ADD CONSTRAINT realty_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_realty_revision() RETURNS TRIGGER AS $realty_upsert$
    BEGIN
        INSERT INTO realty_revision SELECT NEW.*;
        RETURN NEW;
    END;
$realty_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER realty_revision_trigger
AFTER INSERT OR UPDATE ON realty
FOR EACH ROW EXECUTE PROCEDURE insert_realty_revision();
