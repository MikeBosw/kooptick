CREATE TABLE chunked_booking_invoice_series_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE chunked_booking_invoice_series );

ALTER TABLE chunked_booking_invoice_series_revision
    ADD CONSTRAINT "chunked_booking_invoice_series_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES chunked_booking_invoice_series("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY chunked_booking_invoice_series_revision
    ADD CONSTRAINT chunked_booking_invoice_series_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_chunked_booking_invoice_series_revision() RETURNS TRIGGER AS $chunked_booking_invoice_series_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO chunked_booking_invoice_series_revision SELECT nextval(pg_get_serial_sequence('chunked_booking_invoice_series_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
$chunked_booking_invoice_series_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER chunked_booking_invoice_series_revision_trigger
AFTER INSERT OR UPDATE ON chunked_booking_invoice_series
FOR EACH ROW EXECUTE PROCEDURE insert_chunked_booking_invoice_series_revision();
