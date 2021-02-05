CREATE OR REPLACE FUNCTION public.auto_realty_revision_on_booking_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    /* Whenever a booking is modified by Jooptick, we bump the realty revision to the latest. */
    IF (NEW.realty_id IS NOT NULL) THEN
        SELECT MAX(revision)
        FROM realty_revision
        WHERE id = NEW.realty_id
        INTO NEW.realty_revision;
    END IF;
    RETURN NEW;
END;
$function$;
