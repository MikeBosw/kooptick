CREATE OR REPLACE FUNCTION upsert_invoice_with_auto_valuation_revision() RETURNS TRIGGER AS $invoice_upsert$
BEGIN
    IF (NEW.invoice_valuation_id IS NOT NULL AND NEW.invoice_valuation_revision IS NULL) THEN
        SELECT MAX(revision) FROM invoice_valuation_revision
        WHERE id = NEW.invoice_valuation_id
        INTO NEW.invoice_valuation_revision;
    END IF;

    IF NEW.realty_id IS NOT NULL THEN
      IF (NEW.client_id NOT IN (SELECT(client_id) FROM realty WHERE id = NEW.realty_id)) THEN
        RAISE EXCEPTION 'Realty [id:%] client does not match invoice client [id:%]', NEW.realty_id, NEW.client_id;
      END IF;
    END IF;

    RETURN NEW;
END;
$invoice_upsert$ LANGUAGE plpgsql;
