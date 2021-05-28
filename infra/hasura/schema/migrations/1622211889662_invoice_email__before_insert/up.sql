CREATE OR REPLACE FUNCTION invoice_email__before_insert() RETURNS TRIGGER AS
$function$
BEGIN
    IF (NEW.invoice_revision IS NULL) THEN
        SELECT max(revision)
        FROM invoice_revision
        WHERE id = NEW.invoice_id
        INTO NEW.invoice_revision;
    END IF;
    RETURN NEW;
END;
$function$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_email__before_insert_trigger
    BEFORE INSERT
    ON invoice_email
    FOR EACH ROW
EXECUTE PROCEDURE invoice_email__before_insert();
