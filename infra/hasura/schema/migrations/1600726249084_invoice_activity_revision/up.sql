CREATE TABLE invoice_activity_revision ( LIKE invoice_activity, revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now() );

ALTER TABLE invoice_activity_revision
    ADD CONSTRAINT "invoice_activity_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice_activity("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_activity_revision
    ADD CONSTRAINT invoice_activity_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_activity_revision() RETURNS TRIGGER AS $invoice_activity_upsert$
    BEGIN
        INSERT INTO invoice_activity_revision SELECT NEW.*;
        RETURN NEW;
    END;
$invoice_activity_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_activity_revision_trigger
AFTER INSERT OR UPDATE ON invoice_activity
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_activity_revision();
