CREATE TABLE import_state_blob_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), import_request_id UUID NOT NULL, blob JSONB NOT NULL );

ALTER TABLE import_state_blob_revision
    ADD CONSTRAINT "import_state_blob_revision_id_fkey"
        FOREIGN KEY ("import_request_id") REFERENCES import_state("import_request_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY import_state_blob_revision
    ADD CONSTRAINT import_state_blob_revision_pkey PRIMARY KEY (import_request_id, revision);

CREATE OR REPLACE FUNCTION insert_import_state_blob_revision() RETURNS TRIGGER AS $import_state_update$
    BEGIN
        IF NEW.terminated = TRUE AND OLD.blob <> NEW.blob THEN
            INSERT INTO import_state_blob_revision SELECT nextval(pg_get_serial_sequence('import_state_blob_revision', 'revision')), now(), NEW.import_request_id, NEW.blob;
            RETURN NEW;
        END IF;
    END;
$import_state_update$ LANGUAGE plpgsql;

CREATE TRIGGER import_state_blob_revision_trigger
AFTER UPDATE ON import_state
FOR EACH ROW EXECUTE PROCEDURE insert_import_state_blob_revision();
