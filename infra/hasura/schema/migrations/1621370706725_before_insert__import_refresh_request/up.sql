CREATE OR REPLACE FUNCTION before_insert__import_refresh_request() RETURNS TRIGGER AS
$function$
BEGIN
    IF ((NEW.vendor IS NOT NULL AND NEW.kooptian_id IS NOT NULL AND NEW.vendor_key IS NULL)) THEN
        /* Whenever Jooptick inserts a realty's client, bump the client revision to the latest. */
        SELECT import_request.vendor_key
        FROM import_request
        WHERE import_request.kooptian_id = NEW.kooptian_id
        AND import_request.vendor = NEW.vendor
        INTO NEW.vendor_key;
        RAISE NOTICE 'set vendor key to %', NEW.vendor_key;
    ELSE
        RAISE NOTICE 'not auto-setting vendor key because it was specified: %s', NEW.vendor_key;
    END IF;
    RETURN NEW;
END;
$function$ LANGUAGE plpgsql;

CREATE TRIGGER import_refresh_request_insert_trigger
    BEFORE INSERT
    ON import_refresh_request
    FOR EACH ROW
EXECUTE PROCEDURE before_insert__import_refresh_request();
