CREATE TABLE booking_valuation_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE booking_valuation );

ALTER TABLE booking_valuation_revision
    ADD CONSTRAINT "booking_valuation_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES booking_valuation("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY booking_valuation_revision
    ADD CONSTRAINT booking_valuation_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_booking_valuation_revision() RETURNS TRIGGER AS $booking_valuation_upsert$
    BEGIN
        INSERT INTO booking_valuation_revision SELECT nextval(pg_get_serial_sequence('booking_valuation_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$booking_valuation_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER booking_valuation_revision_trigger
AFTER INSERT OR UPDATE ON booking_valuation
FOR EACH ROW EXECUTE PROCEDURE insert_booking_valuation_revision();
