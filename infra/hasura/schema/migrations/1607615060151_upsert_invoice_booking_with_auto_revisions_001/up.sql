CREATE OR REPLACE FUNCTION public.upsert_invoice_booking_with_auto_revisions()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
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
            SELECT default_booking_valuation_id FROM invoice
                WHERE invoice.id = NEW.invoice_id
                INTO NEW.booking_valuation_id;
        END IF;
        IF (NEW.booking_valuation_id IS NOT NULL AND NEW.booking_valuation_revision IS NULL) THEN
            SELECT MAX(revision) FROM booking_valuation_revision
                WHERE id = NEW.booking_valuation_id
                INTO NEW.booking_valuation_revision;
        END IF;
        RETURN NEW;
    END;
$function$;
