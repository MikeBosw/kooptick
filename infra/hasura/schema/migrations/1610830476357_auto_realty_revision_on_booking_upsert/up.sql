CREATE OR REPLACE FUNCTION public.auto_realty_revision_on_booking_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    IF (NEW.realty_id IS NOT NULL AND NEW.realty_revision IS NULL) THEN
        /* Whenever a booking is modified by Jooptick, we bump the realty revision to the latest. */
        SELECT MAX(revision)
        FROM realty_revision
        WHERE id = NEW.realty_id
        INTO NEW.realty_revision;
    END IF;
    RETURN NEW;
END;
$function$;

CREATE TRIGGER trigger_auto_realty_revision_on_booking_upsert
    BEFORE INSERT OR UPDATE
    ON booking
    FOR EACH ROW
EXECUTE PROCEDURE auto_realty_revision_on_booking_upsert();
