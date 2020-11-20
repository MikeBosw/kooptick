CREATE TABLE invoice_valuation_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE invoice_valuation );

ALTER TABLE invoice_valuation_revision
    ADD CONSTRAINT "invoice_valuation_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice_valuation("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_valuation_revision
    ADD CONSTRAINT invoice_valuation_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_valuation_revision() RETURNS TRIGGER AS $invoice_valuation_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO invoice_valuation_revision SELECT nextval(pg_get_serial_sequence('invoice_valuation_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
$invoice_valuation_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_valuation_revision_trigger
AFTER INSERT OR UPDATE ON invoice_valuation
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_valuation_revision();
