CREATE TABLE hostfully_client_revision ( LIKE hostfully_client, revision serial NOT NULL);

ALTER TABLE hostfully_client_revision
    ADD CONSTRAINT "hostfully_client_revision_id_fkey"
        FOREIGN KEY ("kooptick_id") REFERENCES hostfully_client("kooptick_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY hostfully_client_revision
    ADD CONSTRAINT hostfully_client_revision_pkey PRIMARY KEY (kooptick_id, revision);

CREATE OR REPLACE FUNCTION insert_hostfully_client_revision() RETURNS TRIGGER AS $hostfully_client_upsert$
    BEGIN
        INSERT INTO hostfully_client_revision SELECT NEW.*;
        RETURN NEW;
    END;
$hostfully_client_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_client_revision_trigger
AFTER INSERT OR UPDATE ON hostfully_client
FOR EACH ROW EXECUTE PROCEDURE insert_hostfully_client_revision();
