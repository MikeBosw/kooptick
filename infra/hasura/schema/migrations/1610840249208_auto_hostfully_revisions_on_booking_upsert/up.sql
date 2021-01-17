CREATE OR REPLACE FUNCTION public.auto_hostfully_revisions_on_booking_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    /* Whenever a booking is modified by Jooptick, we bump the hostfully revisions to the latest. */
    IF (NEW.hostfully_lead_id IS NOT NULL AND NEW.hostfully_lead_revision IS NULL) THEN
        SELECT MAX(revision)
        FROM hostfully_booking_lead_revision
        WHERE id = NEW.hostfully_lead_id
        INTO NEW.hostfully_lead_revision;
    END IF;
    IF (NEW.hostfully_order_id IS NOT NULL AND NEW.hostfully_order_revision IS NULL) THEN
        SELECT MAX(revision)
        FROM hostfully_booking_order_revision
        WHERE id = NEW.hostfully_order_id
        INTO NEW.hostfully_order_revision;
    END IF;
    RETURN NEW;
END;
$function$;

CREATE TRIGGER trigger_auto_hostfully_revisions_on_booking_upsert
    BEFORE INSERT OR UPDATE
    ON booking
    FOR EACH ROW
EXECUTE PROCEDURE auto_hostfully_revisions_on_booking_upsert();
