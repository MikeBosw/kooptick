CREATE TABLE kooptian_revision ( LIKE kooptian, revision serial NOT NULL);

ALTER TABLE kooptian_revision
    ADD CONSTRAINT "kooptian_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES kooptian("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY kooptian_revision
    ADD CONSTRAINT kooptian_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_kooptian_revision() RETURNS TRIGGER AS $kooptian_upsert$
    BEGIN
        INSERT INTO kooptian_revision SELECT NEW.*;
        RETURN NEW;
    END;
$kooptian_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER kooptian_revision_trigger
AFTER INSERT OR UPDATE ON kooptian
FOR EACH ROW EXECUTE PROCEDURE insert_kooptian_revision();
