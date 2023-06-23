CREATE TABLE booking_invoice_schedule_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE booking_invoice_schedule );

ALTER TABLE booking_invoice_schedule_revision
    ADD CONSTRAINT "booking_invoice_schedule_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES booking_invoice_schedule("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY booking_invoice_schedule_revision
    ADD CONSTRAINT booking_invoice_schedule_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_booking_invoice_schedule_revision() RETURNS TRIGGER AS $booking_invoice_schedule_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO booking_invoice_schedule_revision SELECT nextval(pg_get_serial_sequence('booking_invoice_schedule_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
$booking_invoice_schedule_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER booking_invoice_schedule_revision_trigger
AFTER INSERT OR UPDATE ON booking_invoice_schedule
FOR EACH ROW EXECUTE PROCEDURE insert_booking_invoice_schedule_revision();
