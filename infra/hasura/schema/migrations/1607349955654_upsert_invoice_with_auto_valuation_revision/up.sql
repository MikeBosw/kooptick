CREATE OR REPLACE FUNCTION upsert_invoice_with_auto_valuation_revision() RETURNS TRIGGER AS $invoice_upsert$
BEGIN
    IF (NEW.invoice_valuation_id IS NOT NULL AND NEW.invoice_valuation_revision IS NULL) THEN
        SELECT MAX(revision) FROM invoice_valuation_revision
        WHERE id = NEW.invoice_valuation_id
        INTO NEW.invoice_valuation_revision;
    END IF;
    RETURN NEW;
END;
$invoice_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_upsert_with_auto_valuation_revision_trigger
BEFORE INSERT OR UPDATE ON invoice
FOR EACH ROW EXECUTE PROCEDURE upsert_invoice_with_auto_valuation_revision();
