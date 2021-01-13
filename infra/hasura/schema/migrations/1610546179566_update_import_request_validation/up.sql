CREATE OR REPLACE FUNCTION validate_import_request_before_insert() RETURNS TRIGGER AS $import_request_insert$
    BEGIN
        IF EXISTS (
            SELECT id FROM import_request r 
                LEFT OUTER JOIN import_state s ON (
                        r.vendor = s.vendor AND r.vendor_key = s.vendor_key
                )
            WHERE r.kooptian_id = NEW.kooptian_id AND (
                (s.vendor_key IS NULL or r.succeeded_ever = true OR s.terminated = false)
            )
        ) THEN
            RAISE EXCEPTION 'import already succeeded or underway for Kooptian[id=%]', NEW.kooptian_id;
        END IF;
        RETURN NEW;
    END;
$import_request_insert$ LANGUAGE plpgsql;
