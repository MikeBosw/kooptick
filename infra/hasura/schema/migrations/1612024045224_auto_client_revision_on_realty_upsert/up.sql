CREATE OR REPLACE FUNCTION public.auto_client_revision_on_realty_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    IF ((NEW.client_id IS NOT NULL AND NEW.client_revision IS NULL) OR
        (NEW.client_id <> OLD.client_id)) THEN
        /* Whenever Jooptick updates a realty's client, bump the client revision to the latest. */
        SELECT MAX(revision)
        FROM client_revision
        WHERE id = NEW.client_id
        INTO NEW.client_revision;
    END IF;
    RETURN NEW;
END;
$function$;
