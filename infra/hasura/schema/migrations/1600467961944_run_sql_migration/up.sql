CREATE TABLE koopter_revision ( LIKE koopter, revision serial NOT NULL);

ALTER TABLE koopter_revision
    ADD CONSTRAINT "koopter_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES koopter("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY koopter_revision
    ADD CONSTRAINT koopter_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_koopter_revision() RETURNS TRIGGER AS $koopter_upsert$
    BEGIN
        INSERT INTO koopter_revision SELECT NEW.*;
        RETURN NEW;
    END;
$koopter_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER koopter_revision_trigger
AFTER INSERT OR UPDATE ON koopter
FOR EACH ROW EXECUTE PROCEDURE insert_koopter_revision();
