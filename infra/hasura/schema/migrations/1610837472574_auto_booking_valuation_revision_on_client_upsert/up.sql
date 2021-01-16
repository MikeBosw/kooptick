CREATE OR REPLACE FUNCTION public.auto_booking_valuation_revision_on_client_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    IF (NEW.default_booking_valuation_id IS NOT NULL AND
        NEW.default_booking_valuation_revision IS NULL) THEN
        /* Whenever the client's default booking valuation is updated, make sure it has a revision.
           For now the client's default booking valuation is unused; it *should* always be the same
           as the Kooptian's global default booking valuation revision, but I'm not updating the
           client's data if/when the Kooptian updates their default booking revision, so this is a
           bit half-baked. Again, we're not using it. */
        SELECT MAX(revision)
        FROM booking_valuation_revision
        WHERE id = NEW.default_booking_valuation_id
        INTO NEW.default_booking_valuation_revision;
    END IF;
    RETURN NEW;
END;
$function$;

CREATE TRIGGER trigger_auto_booking_valuation_revision_on_client_upsert
    BEFORE INSERT OR UPDATE
    ON client
    FOR EACH ROW
EXECUTE PROCEDURE auto_booking_valuation_revision_on_client_upsert();
