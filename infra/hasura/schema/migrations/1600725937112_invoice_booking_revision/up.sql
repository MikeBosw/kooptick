CREATE TABLE invoice_booking_revision ( LIKE invoice_booking, revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now() );

ALTER TABLE invoice_booking_revision
    ADD CONSTRAINT "invoice_booking_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice_booking("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_booking_revision
    ADD CONSTRAINT invoice_booking_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_booking_revision() RETURNS TRIGGER AS $invoice_booking_upsert$
    BEGIN
        INSERT INTO invoice_booking_revision SELECT NEW.*;
        RETURN NEW;
    END;
$invoice_booking_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_booking_revision_trigger
AFTER INSERT OR UPDATE ON invoice_booking
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_booking_revision();
