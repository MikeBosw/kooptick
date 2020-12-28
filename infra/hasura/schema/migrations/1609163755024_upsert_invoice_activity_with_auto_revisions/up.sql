CREATE OR REPLACE FUNCTION public.upsert_invoice_activity_with_auto_revisions()
    RETURNS trigger
    LANGUAGE plpgsql
AS $function$
BEGIN
    IF (NEW.activity_id IS NOT NULL) THEN
        SELECT MAX(revision) FROM activity_revision
        WHERE id = NEW.activity_id
        INTO NEW.activity_revision;
    END IF;
    IF (NEW.invoice_id IS NOT NULL) THEN
        IF (OLD IS NULL OR OLD.starting_at_invoice_revision IS NULL) THEN
            SELECT MAX(revision) FROM invoice_revision
            WHERE id = NEW.invoice_id
            INTO NEW.starting_at_invoice_revision;
        ELSE
            NEW.starting_at_invoice_revision = OLD.starting_at_invoice_revision;
        END IF;
    END IF;
    RETURN NEW;
END;
$function$;
