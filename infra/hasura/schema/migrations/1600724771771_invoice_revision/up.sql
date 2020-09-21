CREATE TABLE invoice_revision ( LIKE invoice, revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now() );

ALTER TABLE invoice_revision
    ADD CONSTRAINT "invoice_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_revision
    ADD CONSTRAINT invoice_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_revision() RETURNS TRIGGER AS $invoice_upsert$
    BEGIN
        INSERT INTO invoice_revision SELECT NEW.*;
        RETURN NEW;
    END;
$invoice_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_revision_trigger
AFTER INSERT OR UPDATE ON invoice
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_revision();
