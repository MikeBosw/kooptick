CREATE OR REPLACE FUNCTION public.auto_client_revision_on_realty_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    IF (NEW.client_id IS NOT NULL AND NEW.client_revision IS NULL) THEN
        /* Whenever a booking is modified by Jooptick, we bump the client revision to the latest. */
        SELECT MAX(revision)
        FROM client_revision
        WHERE id = NEW.client_id
        INTO NEW.client_revision;
    END IF;
    RETURN NEW;
END;
$function$;

CREATE TRIGGER trigger_auto_client_revision_on_realty_upsert
    BEFORE INSERT OR UPDATE
    ON realty
    FOR EACH ROW
EXECUTE PROCEDURE auto_client_revision_on_realty_upsert();
