CREATE TABLE booking_revision ( LIKE booking, revision serial NOT NULL);

ALTER TABLE booking_revision
    ADD CONSTRAINT "booking_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES booking("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY booking_revision
    ADD CONSTRAINT booking_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_booking_revision() RETURNS TRIGGER AS $booking_upsert$
    BEGIN
        INSERT INTO booking_revision SELECT NEW.*;
        RETURN NEW;
    END;
$booking_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER booking_revision_trigger
AFTER INSERT OR UPDATE ON booking
FOR EACH ROW EXECUTE PROCEDURE insert_booking_revision();
