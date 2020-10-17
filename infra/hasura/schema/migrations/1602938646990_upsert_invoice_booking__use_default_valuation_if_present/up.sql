CREATE OR REPLACE FUNCTION upsert_invoice_booking_with_auto_revisions() RETURNS TRIGGER AS $invoice_booking_upsert$
    DECLARE
        booking_valuation_id uuid;
    BEGIN
        IF (NEW.booking_id IS NOT NULL AND NEW.booking_revision IS NULL) THEN
            SELECT MAX(revision) FROM booking_revision 
                WHERE id = NEW.booking_id
                INTO NEW.booking_revision;
        END IF;
        IF (NEW.invoice_id IS NOT NULL and NEW.starting_at_invoice_revision IS NULL) THEN
            IF (OLD IS NULL OR OLD.starting_at_invoice_revision IS NULL) THEN
                SELECT MAX(revision) FROM invoice_revision 
                    WHERE id = NEW.invoice_id
                    INTO NEW.starting_at_invoice_revision;
            ELSE
                NEW.starting_at_invoice_revision = OLD.starting_at_invoice_revision;
            END IF;
        END IF;
        IF (NEW.booking_valuation_id IS NULL AND OLD.booking_valuation_id IS NOT NULL) THEN
           NEW.booking_valuation_id = OLD.booking_valuation_id;     
        END IF;
        IF (NEW.invoice_id IS NOT NULL AND NEW.booking_valuation_id IS NULL AND OLD.booking_valuation_id IS NULL) THEN
            SELECT booking_valuation.id FROM booking_valuation 
                INNER JOIN client ON client.kooptian_id = booking_valuation.kooptian_id
                INNER JOIN invoice ON invoice.client_id = client.id
                WHERE booking_valuation.is_default = TRUE
                AND invoice.id = NEW.invoice_id
                INTO booking_valuation_id;
            IF (booking_valuation_id IS NOT NULL) THEN
                NEW.booking_valuation_id = booking_valuation_id;
            END IF;
        END IF;
        IF (NEW.booking_valuation_id IS NOT NULL AND NEW.booking_valuation_revision IS NULL) THEN
            SELECT MAX(revision) FROM booking_valuation_revision 
                WHERE id = NEW.booking_valuation_id
                INTO NEW.booking_valuation_revision;
        END IF;
        RETURN NEW;
    END;
$invoice_booking_upsert$ LANGUAGE plpgsql;
