CREATE OR REPLACE FUNCTION validate_import_request_before_insert() RETURNS TRIGGER AS $import_request_insert$
    BEGIN
        IF EXISTS (
            SELECT id FROM import_request r LEFT OUTER JOIN import_state s ON r.id = s.import_request_id
            WHERE r.kooptian_id = NEW.kooptian_d AND (
                (s.import_request_id IS NULL or s.succeeded_ever = true OR s.terminated = false)
            )
        ) THEN
            RAISE EXCEPTION 'import already succeeded or underway for Kooptian[id=%]', NEW.kooptian_id;
        END IF;
        RETURN NEW;
    END;
$import_request_insert$ LANGUAGE plpgsql;

CREATE TRIGGER import_request_insert_trigger
BEFORE INSERT ON import_request
FOR EACH ROW EXECUTE PROCEDURE validate_import_request_before_insert();
