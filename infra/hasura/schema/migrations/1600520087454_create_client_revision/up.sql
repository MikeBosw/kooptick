CREATE TABLE client_revision ( LIKE client, revision serial NOT NULL);

ALTER TABLE client_revision
    ADD CONSTRAINT "client_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES client("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY client_revision
    ADD CONSTRAINT client_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_client_revision() RETURNS TRIGGER AS $client_upsert$
    BEGIN
        INSERT INTO client_revision SELECT NEW.*;
        RETURN NEW;
    END;
$client_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER client_revision_trigger
AFTER INSERT OR UPDATE ON client
FOR EACH ROW EXECUTE PROCEDURE insert_client_revision();
