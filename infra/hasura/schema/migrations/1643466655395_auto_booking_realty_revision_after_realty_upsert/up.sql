CREATE OR REPLACE FUNCTION public.auto_booking_realty_revision_after_realty_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    /* Whenever a realty is modified by Jooptick, we bump all current bookings' realty revisions to the latest. */
    UPDATE booking SET realty_id = realty_id WHERE realty_id = NEW.id;
    RETURN NEW;
END;
$function$;

CREATE TRIGGER trigger_auto_booking_realty_revision_after_realty_upsert
    AFTER INSERT OR UPDATE
    ON realty
    FOR EACH ROW
EXECUTE PROCEDURE auto_booking_realty_revision_after_realty_upsert();
