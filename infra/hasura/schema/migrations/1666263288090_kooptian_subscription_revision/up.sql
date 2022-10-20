CREATE TABLE kooptian_subscription_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE kooptian_subscription );

ALTER TABLE kooptian_subscription_revision
    ADD CONSTRAINT "kooptian_subscription_revision_id_fkey"
        FOREIGN KEY ("kooptian_id") REFERENCES kooptian_subscription("kooptian_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY kooptian_subscription_revision
    ADD CONSTRAINT kooptian_subscription_revision_pkey PRIMARY KEY (kooptian_id, revision);

CREATE OR REPLACE FUNCTION insert_kooptian_subscription_revision() RETURNS TRIGGER AS $kooptian_subscription_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO kooptian_subscription_revision SELECT nextval(pg_get_serial_sequence('kooptian_subscription_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
$kooptian_subscription_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER kooptian_subscription_revision_trigger
AFTER INSERT OR UPDATE ON kooptian_subscription
FOR EACH ROW EXECUTE PROCEDURE insert_kooptian_subscription_revision();
