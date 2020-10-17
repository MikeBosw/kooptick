CREATE OR REPLACE FUNCTION upsert_invoice_booking_with_auto_revisions() RETURNS TRIGGER AS $invoice_booking_upsert$
    DECLARE
        id_of_kooptian uuid;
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
            SELECT client.kooptian_id FROM client
                INNER JOIN invoice ON invoice.client_id = client.id
                WHERE invoice.id = NEW.invoice_id
                INTO id_of_kooptian;
            INSERT INTO booking_valuation 
                (field_names, net_income_formula, named_fee_formulas, kooptian_id, is_default) 
                SELECT '{"default"}', '{}'::jsonb, '{}'::jsonb, id, true FROM kooptian
                WHERE kooptian.id = id_of_kooptian ON CONFLICT DO NOTHING;
            SELECT id FROM booking_valuation 
                WHERE booking_valuation.is_default = TRUE 
                AND kooptian_id = id_of_kooptian
                INTO NEW.booking_valuation_id;
        END IF;
        IF (NEW.booking_valuation_id IS NOT NULL AND NEW.booking_valuation_revision IS NULL) THEN
            SELECT MAX(revision) FROM booking_valuation_revision 
                WHERE id = NEW.booking_valuation_id
                INTO NEW.booking_valuation_revision;
        END IF;
        RETURN NEW;
    END;
$invoice_booking_upsert$ LANGUAGE plpgsql;

