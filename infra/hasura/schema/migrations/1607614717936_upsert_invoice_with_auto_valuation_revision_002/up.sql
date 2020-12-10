CREATE OR REPLACE FUNCTION upsert_invoice_with_auto_valuation_revision() RETURNS TRIGGER AS $invoice_upsert$
DECLARE
    id_of_kooptian uuid;
BEGIN
    IF (NEW.invoice_valuation_id IS NOT NULL AND NEW.invoice_valuation_revision IS NULL) THEN
        SELECT MAX(revision) FROM invoice_valuation_revision
        WHERE id = NEW.invoice_valuation_id
        INTO NEW.invoice_valuation_revision;
    END IF;
    IF (NEW.default_booking_valuation_id IS NULL) THEN
        SELECT client.kooptian_id FROM client
        INNER JOIN invoice ON invoice.client_id = client.id
        WHERE invoice.id = NEW.invoice_id
        INTO id_of_kooptian;

        SELECT id FROM booking_valuation
        WHERE is_default = true
        AND kooptian_id = id_of_kooptian
        INTO NEW.default_booking_valuation_id;
    END IF;
    RETURN NEW;
END;
$invoice_upsert$ LANGUAGE plpgsql;
