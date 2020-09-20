CREATE TABLE hostfully_booking_order_revision ( LIKE hostfully_booking_order, revision serial NOT NULL);

ALTER TABLE hostfully_booking_order_revision
    ADD CONSTRAINT "hostfully_booking_order_revision_id_fkey"
        FOREIGN KEY ("kooptick_id") REFERENCES hostfully_booking_order("kooptick_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY hostfully_booking_order_revision
    ADD CONSTRAINT hostfully_booking_order_revision_pkey PRIMARY KEY (kooptick_id, revision);

CREATE OR REPLACE FUNCTION insert_hostfully_booking_order_revision() RETURNS TRIGGER AS $hostfully_booking_order_upsert$
    BEGIN
        INSERT INTO hostfully_booking_order_revision SELECT NEW.*;
        RETURN NEW;
    END;
$hostfully_booking_order_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_booking_order_revision_trigger
AFTER INSERT OR UPDATE ON hostfully_booking_order
FOR EACH ROW EXECUTE PROCEDURE insert_hostfully_booking_order_revision();
