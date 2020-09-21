CREATE TABLE activity_revision ( LIKE activity, revision serial NOT NULL);

ALTER TABLE activity_revision
    ADD CONSTRAINT "activity_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES activity("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY activity_revision
    ADD CONSTRAINT activity_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_activity_revision() RETURNS TRIGGER AS $activity_upsert$
    BEGIN
        INSERT INTO activity_revision SELECT NEW.*;
        RETURN NEW;
    END;
$activity_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER activity_revision_trigger
AFTER INSERT OR UPDATE ON activity
FOR EACH ROW EXECUTE PROCEDURE insert_activity_revision();
