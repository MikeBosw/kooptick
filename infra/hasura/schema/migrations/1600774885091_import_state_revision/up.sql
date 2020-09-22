CREATE TABLE import_state_revision ( LIKE import_state, revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now() );

ALTER TABLE import_state_revision
    ADD CONSTRAINT "import_state_revision_id_fkey"
        FOREIGN KEY ("import_request_id") REFERENCES import_state("import_request_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY import_state_revision
    ADD CONSTRAINT import_state_revision_pkey PRIMARY KEY (import_request_id, revision);

CREATE OR REPLACE FUNCTION insert_import_state_revision() RETURNS TRIGGER AS $import_state_upsert$
    BEGIN
        INSERT INTO import_state_revision SELECT NEW.*;
        RETURN NEW;
    END;
$import_state_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER import_state_revision_trigger
AFTER INSERT OR UPDATE ON import_state
FOR EACH ROW EXECUTE PROCEDURE insert_import_state_revision();
