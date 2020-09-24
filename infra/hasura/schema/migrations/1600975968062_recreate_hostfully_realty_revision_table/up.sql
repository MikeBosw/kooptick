CREATE TABLE hostfully_realty_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE hostfully_realty );

ALTER TABLE hostfully_realty_revision
    ADD CONSTRAINT "hostfully_realty_revision_id_fkey"
        FOREIGN KEY ("kooptick_id") REFERENCES hostfully_realty("kooptick_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY hostfully_realty_revision
    ADD CONSTRAINT hostfully_realty_revision_pkey PRIMARY KEY (kooptick_id, revision);

CREATE OR REPLACE FUNCTION insert_hostfully_realty_revision() RETURNS TRIGGER AS $hostfully_realty_upsert$
    BEGIN
        INSERT INTO hostfully_realty_revision SELECT nextval(pg_get_serial_sequence('hostfully_realty_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$hostfully_realty_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_realty_revision_trigger
AFTER INSERT OR UPDATE ON hostfully_realty
FOR EACH ROW EXECUTE PROCEDURE insert_hostfully_realty_revision();
